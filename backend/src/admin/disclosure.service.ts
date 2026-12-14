import { Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { getStockFreshness } from "../common/time";

export type ChecklistStatus =
  | "COMPLETE"
  | "MISSING_INFORMATION"
  | "UPDATE_REQUIRED"
  | "NOT_APPLICABLE"
  | "VERIFICATION_REQUIRED";

export interface ChecklistItemResult {
  ruleCode: string;
  title: string;
  titleHi: string;
  description: string;
  appliesTo: string;
  isRequired: boolean;
  status: ChecklistStatus;
  detail: string;
}

@Injectable()
export class DisclosureService {
  constructor(private readonly prisma: PrismaService) {}

  async evaluateReadiness(pharmacyId: string) {
    const pharmacy = await this.prisma.pharmacy.findUnique({
      where: { id: pharmacyId },
      include: {
        licences: { where: { status: "ACTIVE" } },
        pharmacists: {
          where: { appointmentStatus: "ACTIVE" },
          include: { consent: true },
        },
        websiteSettings: true,
        qrCode: true,
      },
    });

    if (!pharmacy) {
      throw new NotFoundException("Pharmacy not found");
    }

    const [rules, snapshotCount, priceCount] = await Promise.all([
      this.prisma.regulatoryRule.findMany({
        where: { isActive: true },
        orderBy: { sortOrder: "asc" },
      }),
      this.prisma.inventorySnapshot.count({
        where: { pharmacyId, status: "PUBLISHED" },
      }),
      this.prisma.medicinePrice.count({
        where: { pharmacyId },
      }),
    ]);

    const freshness = getStockFreshness(pharmacy.lastStockPublishedAt);
    const isHospital = pharmacy.pharmacyType === "HOSPITAL";
    const items: ChecklistItemResult[] = [];

    for (const rule of rules) {
      let status: ChecklistStatus = "MISSING_INFORMATION";
      let detail = "";

      if (rule.appliesTo === "HOSPITAL" && !isHospital) {
        status = "NOT_APPLICABLE";
        detail = "Applies only to Hospital-Based Pharmacies unless enabled.";
      } else {
        switch (rule.code) {
          case "PHARMACY_NAME":
            status = pharmacy.name ? "COMPLETE" : "MISSING_INFORMATION";
            detail = pharmacy.name || "Registered pharmacy name is missing.";
            break;
          case "LICENCE_HOLDER":
            status = pharmacy.licenceHolderName ? "COMPLETE" : "MISSING_INFORMATION";
            detail = pharmacy.licenceHolderName || "Licence holder full name is missing.";
            break;
          case "DRUG_LICENCE_DETAILS":
            status = pharmacy.licences.length > 0 ? "COMPLETE" : "MISSING_INFORMATION";
            detail =
              pharmacy.licences.length > 0
                ? `${pharmacy.licences.length} active drug licence(s) recorded.`
                : "No active Form 20/21 drug licence found.";
            break;
          case "PREMISES_ADDRESS":
            status =
              pharmacy.fullAddress && pharmacy.pinCode
                ? "COMPLETE"
                : "MISSING_INFORMATION";
            detail = pharmacy.fullAddress
              ? `${pharmacy.city}, ${pharmacy.state} - ${pharmacy.pinCode}`
              : "Complete licensed premises address is required.";
            break;
          case "PHARMACIST_NAME":
            status = pharmacy.pharmacists.length > 0 ? "COMPLETE" : "MISSING_INFORMATION";
            detail =
              pharmacy.pharmacists.length > 0
                ? `${pharmacy.pharmacists.length} active registered pharmacist(s).`
                : "At least one appointed pharmacist is required.";
            break;
          case "PHARMACIST_PHOTO": {
            const withConsent = pharmacy.pharmacists.filter(
              (p) => p.photoUrl && p.consent?.consentPhotoGranted
            );
            if (pharmacy.pharmacists.length === 0) {
              status = "MISSING_INFORMATION";
              detail = "No pharmacist records found.";
            } else if (withConsent.length === pharmacy.pharmacists.length) {
              status = "COMPLETE";
              detail = "All appointed pharmacists have photo & publication consent.";
            } else {
              status = "VERIFICATION_REQUIRED";
              detail =
                "Some pharmacists are missing a photograph or recorded publication consent.";
            }
            break;
          }
          case "PHARMACIST_REG_NO": {
            const withReg = pharmacy.pharmacists.filter((p) =>
              Boolean(p.registrationNumber)
            );
            status =
              pharmacy.pharmacists.length > 0 &&
              withReg.length === pharmacy.pharmacists.length
                ? "COMPLETE"
                : "MISSING_INFORMATION";
            detail =
              status === "COMPLETE"
                ? "UP Pharmacy Council registration numbers present."
                : "Pharmacist council registration number missing.";
            break;
          }
          case "STOCK_PUBLISHED":
            status = snapshotCount > 0 ? "COMPLETE" : "MISSING_INFORMATION";
            detail =
              snapshotCount > 0
                ? `${snapshotCount} published stock snapshot(s).`
                : "No stock snapshot has been published yet.";
            break;
          case "WEEKLY_STOCK_CURRENT":
            if (freshness.status === "CURRENT") {
              status = "COMPLETE";
              detail = `Published ${freshness.daysSinceUpdate ?? 0} day(s) ago (IST).`;
            } else if (freshness.status === "DUE_SOON") {
              status = "UPDATE_REQUIRED";
              detail = `Published ${freshness.daysSinceUpdate} days ago — weekly update due soon.`;
            } else if (freshness.status === "OVERDUE") {
              status = "UPDATE_REQUIRED";
              detail = `Overdue (${freshness.daysSinceUpdate} days since last publication).`;
            } else {
              status = "MISSING_INFORMATION";
              detail = "Never published.";
            }
            break;
          case "PUBLIC_WEBSITE_ACTIVE":
            status = pharmacy.websiteSettings?.isPublished
              ? "COMPLETE"
              : "UPDATE_REQUIRED";
            detail = pharmacy.websiteSettings?.isPublished
              ? "Public website is live without login."
              : "Public website is currently unpublished.";
            break;
          case "QR_GENERATED":
            status = pharmacy.qrCode ? "COMPLETE" : "MISSING_INFORMATION";
            detail = pharmacy.qrCode
              ? "Counter QR code is active."
              : "QR code not generated yet.";
            break;
          case "COUNTER_DISPLAY_CONFIRMED":
            status = pharmacy.counterDisplayConfirmed
              ? "COMPLETE"
              : "VERIFICATION_REQUIRED";
            detail = pharmacy.counterDisplayConfirmed
              ? "Owner confirmed counter QR poster display."
              : "Owner must confirm physical counter poster placement.";
            break;
          case "HOSPITAL_PTR_PTC_PUBLISHED":
            if (priceCount > 0 && pharmacy.websiteSettings?.showPtrPtcPublicly) {
              status = "COMPLETE";
              detail = `${priceCount} hospital medicine price disclosure(s) published.`;
            } else {
              status = "MISSING_INFORMATION";
              detail =
                "PTR, PTC, and MRP price list must be published for hospital pharmacies.";
            }
            break;
          default:
            status = "VERIFICATION_REQUIRED";
            detail = "Manual verification required.";
        }
      }

      await this.prisma.disclosureChecklist.upsert({
        where: { pharmacyId_ruleCode: { pharmacyId, ruleCode: rule.code } },
        update: { status, evaluatedAt: new Date() },
        create: { pharmacyId, ruleCode: rule.code, status },
      });

      items.push({
        ruleCode: rule.code,
        title: rule.title,
        titleHi: rule.titleHi,
        description: rule.description,
        appliesTo: rule.appliesTo,
        isRequired: rule.isRequired,
        status,
        detail,
      });
    }

    const applicable = items.filter((i) => i.status !== "NOT_APPLICABLE");
    const completeCount = applicable.filter((i) => i.status === "COMPLETE").length;
    const readinessPercent =
      applicable.length > 0
        ? Math.round((completeCount / applicable.length) * 100)
        : 100;

    return {
      pharmacyId,
      pharmacyName: pharmacy.name,
      pharmacyType: pharmacy.pharmacyType,
      evaluatedAt: new Date().toISOString(),
      completeCount,
      applicableCount: applicable.length,
      readinessPercent,
      disclaimer:
        "Self-assessment readiness report only. This automated report is NOT a government certification or legally binding compliance certificate under UPFSDA or DPCO 2013.",
      disclaimerHi:
        "यह केवल स्व-मूल्यांकन तैयारी रिपोर्ट है। यह स्वचालित रिपोर्ट UPFSDA या DPCO 2013 के अंतर्गत सरकारी प्रमाणन या कानूनी रूप से बाध्यकारी अनुपालन प्रमाणपत्र नहीं है।",
      items,
    };
  }
}
