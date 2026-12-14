import Link from "next/link";
import type { PublicPharmacyPayload } from "@/lib/api";
import { getDict, type Locale } from "@/lib/i18n";

interface FooterProps {
  locale: Locale;
  pharmacy?: PublicPharmacyPayload["pharmacy"];
}

export function Footer({ locale, pharmacy }: FooterProps) {
  const t = getDict(locale);

  return (
    <footer className="no-print border-t border-[#dbe4ee] bg-[#f8fafc] text-[#0e1c33]">
      <div className="mx-auto max-w-[1360px] px-4 sm:px-8 py-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <h3 className="font-serif text-lg font-medium text-[#0e1c33]">
              {pharmacy
                ? locale === "hi" && pharmacy.nameHi
                  ? pharmacy.nameHi
                  : pharmacy.name
                : "UPFSDA Pharmacy Disclosure Platform"}
            </h3>
            {pharmacy && (
              <p className="mt-2 text-xs leading-relaxed text-[#475569]">
                {locale === "hi" && pharmacy.fullAddressHi
                  ? pharmacy.fullAddressHi
                  : pharmacy.fullAddress}
              </p>
            )}
            {pharmacy && (
              <p className="mt-2 text-xs text-[#475569]">
                {pharmacy.phone} · {pharmacy.email}
              </p>
            )}
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[#475569]">
              {locale === "hi" ? "सार्वजनिक प्रकटीकरण" : "Public Disclosures"}
            </h4>
            <ul className="mt-3 space-y-2 text-xs">
              <li>
                <Link href="/drug-license" className="hover:text-[#0f766e]">
                  {t.nav.drugLicence}
                </Link>
              </li>
              <li>
                <Link href="/pharmacists" className="hover:text-[#0f766e]">
                  {t.nav.pharmacists}
                </Link>
              </li>
              <li>
                <Link href="/medicine-stock" className="hover:text-[#0f766e]">
                  {t.nav.medicineStock}
                </Link>
              </li>
              <li>
                <Link href="/mandatory-disclosures" className="hover:text-[#0f766e]">
                  {t.nav.disclosures}
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[#475569]">
              {locale === "hi" ? "प्रबंधन एवं घोषणा" : "Administration & Notice"}
            </h4>
            <p className="mt-3 text-xs leading-relaxed text-[#475569]">
              {t.disclosures.declarationText}
            </p>
            <div className="mt-3 flex gap-4 text-xs font-medium">
              <Link href="/admin" className="text-[#0f766e] hover:underline">
                {t.nav.adminPortal}
              </Link>
              <Link href="/super-admin" className="text-[#0b4f8a] hover:underline">
                {t.nav.superAdmin}
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-[#dbe4ee] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#475569]">
          <p>
            <strong className="font-medium text-[#0e1c33]">{t.footer.developedBy}</strong>{" "}
            ·{" "}
            <a
              href="https://kodeeslabs.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#0b4f8a] hover:underline"
            >
              kodeeslabs.com
            </a>{" "}
            · +91 7390831340 · hello@kodeeslabs.com
          </p>
          <p>Uttar Pradesh, India · Asia/Kolkata (IST)</p>
        </div>
      </div>
    </footer>
  );
}
