import Link from "next/link";
import { Plus } from "lucide-react";
import type { PublicPharmacyPayload } from "@/lib/api";
import { getDict, type Locale } from "@/lib/i18n";

interface FooterProps {
  locale: Locale;
  pharmacy?: PublicPharmacyPayload["pharmacy"];
}

export function Footer({ locale, pharmacy }: FooterProps) {
  const t = getDict(locale);

  return (
    <footer className="no-print border-t border-[#dae3ee] bg-[#f3f7fb] text-[#0e1c33]">
      <div className="mx-auto max-w-[1380px] px-5 sm:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
          <div className="md:col-span-5 space-y-4">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#0b1f3f] text-white">
                <Plus className="h-4 w-4 stroke-[2.2]" />
              </span>
              <span className="font-serif text-[24px] leading-none text-[#0e1c33]">
                {pharmacy
                  ? locale === "hi" && pharmacy.nameHi
                    ? pharmacy.nameHi
                    : pharmacy.name
                  : "UPFSDA Pharmacy Disclosure"}
              </span>
            </div>
            {pharmacy && (
              <p className="text-[14px] leading-[1.6] text-[#5a6a80] max-w-md">
                {locale === "hi" && pharmacy.fullAddressHi
                  ? pharmacy.fullAddressHi
                  : pharmacy.fullAddress}
              </p>
            )}
            {pharmacy && (
              <p className="text-[13px] font-medium text-[#0e1c33]">
                {pharmacy.phone} · {pharmacy.email}
              </p>
            )}
          </div>

          <div className="md:col-span-3">
            <h4 className="text-[12px] font-semibold uppercase tracking-wider text-[#5a6a80]">
              {locale === "hi" ? "सार्वजनिक प्रकटीकरण" : "Public Disclosures"}
            </h4>
            <ul className="mt-4 space-y-2.5 text-[14px]">
              <li>
                <Link href="/drug-license" className="hover:text-[#e4682c] transition-colors">
                  {t.nav.drugLicence}
                </Link>
              </li>
              <li>
                <Link href="/medicine-stock" className="hover:text-[#e4682c] transition-colors">
                  {t.nav.medicineStock}
                </Link>
              </li>
              <li>
                <Link
                  href="/mandatory-disclosures"
                  className="hover:text-[#e4682c] transition-colors"
                >
                  {t.nav.disclosures}
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-[#e4682c] transition-colors">
                  {t.nav.contact}
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4 space-y-3">
            <h4 className="text-[12px] font-semibold uppercase tracking-wider text-[#5a6a80]">
              {locale === "hi" ? "स्व-घोषणा" : "Disclosure Notice"}
            </h4>
            <p className="text-[13px] leading-[1.6] text-[#5a6a80]">
              {t.disclosures.declarationText}
            </p>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-[#dae3ee] flex flex-col sm:flex-row items-center justify-between gap-3 text-[13px] text-[#5a6a80]">
          <p>
            <strong className="font-medium text-[#0e1c33]">
              {t.footer.developedBy}
            </strong>{" "}
            ·{" "}
            <a
              href="https://kodeeslabs.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#0b1f3f] hover:text-[#e4682c] underline underline-offset-4"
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
