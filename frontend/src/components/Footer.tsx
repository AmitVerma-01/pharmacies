import Link from "next/link";
import { Clock, Mail, MapPin, Phone, ShieldPlus } from "lucide-react";
import type { PublicPharmacyPayload } from "@/lib/api";
import { getDict, type Locale } from "@/lib/i18n";
import { formatIST } from "@/lib/time";

interface FooterProps {
  locale: Locale;
  pharmacy?: PublicPharmacyPayload["pharmacy"];
  licences?: PublicPharmacyPayload["licences"];
}

export function Footer({ locale, pharmacy, licences }: FooterProps) {
  const t = getDict(locale);
  const displayName = pharmacy
    ? locale === "hi" && pharmacy.nameHi
      ? pharmacy.nameHi
      : pharmacy.name
    : "Licensed Pharmacy Portal";

  const displayAddress = pharmacy
    ? locale === "hi" && pharmacy.fullAddressHi
      ? pharmacy.fullAddressHi
      : pharmacy.fullAddress
    : "";

  const displayHours = pharmacy
    ? locale === "hi" && pharmacy.openingHoursHi
      ? pharmacy.openingHoursHi
      : pharmacy.openingHours
    : "";

  const primaryLicence = licences?.[0];
  const lastUpdated =
    pharmacy?.lastStockPublishedAt || pharmacy?.lastInventoryReviewedAt || null;

  return (
    <footer className="no-print bg-[#0f2340] text-[#c7d2e2]">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 pt-14 pb-8">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-12">
          {/* Col 1: Brand + About */}
          <div className="lg:col-span-4 space-y-4">
            <div className="flex items-center gap-3">
              {pharmacy?.logoUrl ? (
                <img
                  src={pharmacy.logoUrl}
                  alt={displayName}
                  className="h-10 w-10 rounded-[10px] bg-white object-cover p-0.5"
                />
              ) : (
                <span className="flex h-10 w-10 items-center justify-center rounded-[10px] bg-[#1769aa] text-white">
                  <ShieldPlus className="h-5 w-5" />
                </span>
              )}
              <span className="text-[18px] font-bold text-white">{displayName}</span>
            </div>
            <p className="text-[14px] leading-relaxed text-[#c7d2e2]">
              {locale === "hi"
                ? "लाइसेंस प्राप्त फार्मेसी परिसर, पंजीकृत फार्मासिस्ट विवरण और सार्वजनिक दवा उपलब्धता की पारदर्शी जानकारी।"
                : "Licensed pharmacy premises providing prescribed medicines and essential healthcare products under registered pharmacist supervision."}
            </p>
          </div>

          {/* Col 2: Quick Links */}
          <div className="lg:col-span-2">
            <h4 className="text-[13px] font-semibold uppercase tracking-wider text-white">
              {locale === "hi" ? "त्वरित लिंक" : "Quick Links"}
            </h4>
            <ul className="mt-4 space-y-2.5 text-[14px]">
              <li>
                <Link href="/" className="hover:text-white transition-colors">
                  {locale === "hi" ? "होम" : "Home"}
                </Link>
              </li>
              <li>
                <Link href="/drug-license" className="hover:text-white transition-colors">
                  {locale === "hi" ? "लाइसेंस विवरण" : "License Details"}
                </Link>
              </li>
              <li>
                <Link
                  href="/drug-license#pharmacists"
                  className="hover:text-white transition-colors"
                >
                  {locale === "hi" ? "पंजीकृत फार्मासिस्ट" : "Registered Pharmacists"}
                </Link>
              </li>
              <li>
                <Link href="/medicine-stock" className="hover:text-white transition-colors">
                  {locale === "hi" ? "दवाएं" : "Medicines"}
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-white transition-colors">
                  {locale === "hi" ? "संपर्क" : "Contact"}
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 3: License Information */}
          <div className="lg:col-span-3">
            <h4 className="text-[13px] font-semibold uppercase tracking-wider text-white">
              {locale === "hi" ? "लाइसेंस और नीतियां" : "License Information"}
            </h4>
            <ul className="mt-4 space-y-2.5 text-[14px]">
              {primaryLicence && (
                <li className="text-[#9db0c9]">
                  <span className="block text-[12px] uppercase tracking-wide text-[#7fb3e0]">
                    {primaryLicence.formType}
                  </span>
                  <span className="font-semibold text-white">
                    {primaryLicence.licenceNumber}
                  </span>
                </li>
              )}
              <li>
                <Link
                  href="/mandatory-disclosures"
                  className="hover:text-white transition-colors"
                >
                  {t.nav.disclosures}
                </Link>
              </li>
              <li>
                <Link href="/privacy-policy" className="hover:text-white transition-colors">
                  {locale === "hi" ? "गोपनीयता नीति" : "Privacy Policy"}
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 4: Contact */}
          <div className="lg:col-span-3">
            <h4 className="text-[13px] font-semibold uppercase tracking-wider text-white">
              {locale === "hi" ? "संपर्क विवरण" : "Contact"}
            </h4>
            {pharmacy && (
              <ul className="mt-4 space-y-3 text-[13.5px]">
                <li className="flex items-start gap-2.5">
                  <MapPin className="h-4 w-4 shrink-0 text-[#7fb3e0] mt-0.5" />
                  <span>{displayAddress}</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Phone className="h-4 w-4 shrink-0 text-[#7fb3e0]" />
                  <span>{pharmacy.phone}</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Mail className="h-4 w-4 shrink-0 text-[#7fb3e0]" />
                  <span>{pharmacy.email}</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Clock className="h-4 w-4 shrink-0 text-[#7fb3e0] mt-0.5" />
                  <span>{displayHours}</span>
                </li>
              </ul>
            )}
          </div>
        </div>

        {/* Translucent Disclaimer Box */}
        <div className="mt-10 rounded-xl border border-white/10 bg-white/[0.06] px-5 py-4 text-[13px] leading-relaxed text-[#c7d2e2]">
          {t.disclosures.declarationText}
        </div>

        {/* Bottom Copyright Row */}
        <div className="mt-6 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-center text-[13px] text-[#9db0c9] lg:flex-row lg:text-left">
          <p>
            © {new Date().getFullYear()} {displayName}.{" "}
            {locale === "hi" ? "सर्वाधिकार सुरक्षित।" : "All rights reserved."}
          </p>
          <p>
            <strong className="font-semibold text-white">{t.footer.developedBy}</strong> ·{" "}
            <a
              href="https://kodeeslabs.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#7fb3e0] hover:text-white underline underline-offset-4 transition-colors"
            >
              kodeeslabs.com
            </a>{" "}
            · +91 7390831340 · hello@kodeeslabs.com
          </p>
          <p>
            {locale === "hi" ? "अंतिम अपडेट: " : "Information last updated: "}
            <span className="text-white">
              {lastUpdated ? formatIST(lastUpdated, locale) : "Asia/Kolkata (IST)"}
            </span>
          </p>
        </div>
      </div>
    </footer>
  );
}
