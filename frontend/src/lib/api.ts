import { cookies, headers } from "next/headers";
import { DUMMY_PHARMACY_CONTEXT } from "@/data/dummy-pharmacy";

const BACKEND_API = (process.env.BACKEND_URL || "http://127.0.0.1:4000") + "/api";

export interface PublicPharmacyPayload {
  pharmacy: {
    id: string;
    slug: string;
    name: string;
    nameHi: string | null;
    pharmacyType: "RETAIL" | "HOSPITAL";
    licenceHolderName: string;
    logoUrl: string | null;
    phone: string;
    email: string;
    openingHours: string;
    openingHoursHi: string | null;
    shopBuildingNo: string;
    street: string;
    locality: string;
    city: string;
    district: string;
    state: string;
    pinCode: string;
    fullAddress: string;
    fullAddressHi: string | null;
    googleMapsUrl: string | null;
    storePhotoUrl: string | null;
    counterDisplayConfirmed: boolean;
    lastStockPublishedAt: string | null;
    lastInventoryReviewedAt: string | null;
    nextRecommendedUpdateAt: string | null;
    freshness: {
      status: "CURRENT" | "DUE_SOON" | "OVERDUE" | "NEVER_PUBLISHED";
      daysSinceUpdate: number | null;
    };
  };
  settings: {
    defaultLanguage: "en" | "hi";
    primaryColor: string;
    secondaryColor: string;
    showPtrPtcPublicly: boolean;
    seoTitle: string | null;
    seoDescription: string | null;
    isPublished: boolean;
  } | null;
  licences: Array<{
    id: string;
    firmName: string;
    holderName: string;
    licenceNumber: string;
    formType: string;
    issuingAuthority: string;
    issueDate: string;
    validUntil: string | null;
    retentionFeeNote: string | null;
    premisesAddress: string;
    status: string;
    documentFileName: string | null;
  }>;
  pharmacists: Array<{
    id: string;
    fullName: string;
    fullNameHi: string | null;
    photoUrl: string | null;
    registrationNumber: string;
    registrationAuthority: string;
    qualification: string;
    designation: string;
    registrationValidUntil: string | null;
    workingHours: string;
    appointmentStatus: string;
    consentGranted: boolean;
  }>;
  qrCode: {
    targetUrl: string;
    stableCode: string;
  } | null;
  allPharmacies: Array<{
    id: string;
    slug: string;
    name: string;
    nameHi: string | null;
    pharmacyType: "RETAIL" | "HOSPITAL";
    city: string;
  }>;
}

export async function fetchPublicPharmacyContext(
  searchParamSlug?: string | null
): Promise<PublicPharmacyPayload> {
  const cookieStore = await cookies();
  const headerStore = await headers();
  const host = (headerStore.get("host") || "").split(":")[0].toLowerCase();
  const cookieSlug = cookieStore.get("active_pharmacy")?.value;

  const target =
    searchParamSlug ||
    cookieSlug ||
    (host && host !== "localhost" && host !== "127.0.0.1" ? host : "");

  const url = `${BACKEND_API}/public/pharmacy${
    target ? `?pharmacy=${encodeURIComponent(target)}` : ""
  }`;
  try {
    const res = await fetch(url, { cache: "no-store" });
    if (res.ok) {
      return res.json();
    }
  } catch {
    // Fall back to local dummy data when backend is unavailable for testing
  }
  return {
    ...DUMMY_PHARMACY_CONTEXT,
    allPharmacies: [
      {
        id: DUMMY_PHARMACY_CONTEXT.pharmacy.id,
        slug: DUMMY_PHARMACY_CONTEXT.pharmacy.slug,
        name: DUMMY_PHARMACY_CONTEXT.pharmacy.name,
        nameHi: DUMMY_PHARMACY_CONTEXT.pharmacy.nameHi,
        pharmacyType: DUMMY_PHARMACY_CONTEXT.pharmacy.pharmacyType,
        city: DUMMY_PHARMACY_CONTEXT.pharmacy.city,
      },
    ],
  };
}

export async function resolveServerLocale(
  defaultLang: "en" | "hi" = "en"
): Promise<"en" | "hi"> {
  const cookieStore = await cookies();
  const lang = cookieStore.get("upfsda_lang")?.value;
  if (lang === "hi" || lang === "en") return lang;
  return defaultLang;
}
