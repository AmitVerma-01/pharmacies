import type { Metadata } from "next";
import Link from "next/link";
import { ExternalLink, ShieldAlert } from "lucide-react";
import { fetchPublicPharmacyContext, resolveServerLocale } from "@/lib/api";
import { getDict } from "@/lib/i18n";
import { formatIST } from "@/lib/time";
import { SubpageHero } from "@/components/SubpageHero";
import { PillButton } from "@/components/PillButton";
import { Reveal } from "@/components/MotionProvider";

export const metadata: Metadata = {
  title: "Mandatory Disclosures — अनिवार्य सार्वजनिक जानकारी",
};

export default async function MandatoryDisclosuresPage() {
  const ctx = await fetchPublicPharmacyContext();
  const locale = await resolveServerLocale(ctx.settings?.defaultLanguage || "en");
  const t = getDict(locale);
  const { pharmacy, licences, pharmacists, settings } = ctx;

  const govLinks = [
    {
      label: "Food Safety and Drug Administration, Uttar Pradesh (UPFSDA)",
      url: "https://fsdaup.gov.in/",
    },
    {
      label: "Central Drugs Standard Control Organization (CDSCO)",
      url: "https://cdsco.gov.in/",
    },
    {
      label: "National Pharmaceutical Pricing Authority (NPPA — DPCO 2013)",
      url: "https://www.nppaindia.nic.in/",
    },
  ];

  return (
    <>
      <SubpageHero
        badge="Public Statutory Information"
        scriptSubtitle="transparency & compliance"
        title={t.disclosures.title}
        description={t.disclosures.subtitle}
      />

      <section className="py-12 sm:py-16 bg-white">
        <div className="mx-auto max-w-[1160px] px-5 sm:px-8 space-y-8">
          <Reveal className="rounded-3xl border border-[#dae3ee] bg-white p-7 sm:p-9 space-y-5">
            <h2 className="font-serif text-[28px] text-[#0e1c33]">
              1.{" "}
              {locale === "hi"
                ? "पंजीकृत फार्मेसी एवं परिसर विवरण"
                : "Registered Pharmacy & Licensed Premises"}
            </h2>
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-5 text-[14px]">
              <div>
                <dt className="text-[#5a6a80]">Registered Firm Name</dt>
                <dd className="mt-1 font-semibold text-[#0e1c33]">{pharmacy.name}</dd>
              </div>
              <div>
                <dt className="text-[#5a6a80]">Licence Holder Name</dt>
                <dd className="mt-1 font-semibold text-[#0e1c33]">
                  {pharmacy.licenceHolderName}
                </dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-[#5a6a80]">Licensed Premises Address</dt>
                <dd className="mt-1 font-medium text-[#0e1c33]">{pharmacy.fullAddress}</dd>
              </div>
              <div>
                <dt className="text-[#5a6a80]">Contact & Hours</dt>
                <dd className="mt-1 text-[#0e1c33]">
                  {pharmacy.phone} · {pharmacy.openingHours}
                </dd>
              </div>
              <div>
                <dt className="text-[#5a6a80]">Pharmacy Type</dt>
                <dd className="mt-1 font-semibold text-[#0b1f3f]">
                  {pharmacy.pharmacyType === "HOSPITAL" ? t.hospitalBadge : t.retailBadge}
                </dd>
              </div>
            </dl>
          </Reveal>

          <Reveal className="rounded-3xl border border-[#dae3ee] bg-white p-7 sm:p-9 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-[28px] text-[#0e1c33]">
                2. {locale === "hi" ? "ड्रग लाइसेंस विवरण" : "Drug Licence Details"}
              </h2>
              <Link
                href="/drug-license"
                className="text-[13px] font-semibold text-[#0b1f3f] hover:text-[#e4682c]"
              >
                Full details →
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {licences.map((lic) => (
                <div
                  key={lic.id}
                  className="rounded-2xl border border-[#dae3ee] bg-[#f3f7fb] p-5 text-[14px]"
                >
                  <p className="font-semibold text-[#0e1c33]">{lic.licenceNumber}</p>
                  <p className="text-[13px] text-[#5a6a80] mt-0.5">{lic.formType}</p>
                  <p className="text-[12px] text-[#0b1f3f] mt-1.5 font-medium">
                    {lic.issuingAuthority} · Valid until {lic.validUntil || "—"}
                  </p>
                </div>
              ))}
            </div>
          </Reveal>

          <Reveal className="rounded-3xl border border-[#dae3ee] bg-white p-7 sm:p-9 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-[28px] text-[#0e1c33]">
                3.{" "}
                {locale === "hi"
                  ? "नियुक्त पंजीकृत फार्मासिस्ट"
                  : "Appointed Registered Pharmacists"}
              </h2>
              <Link
                href="/drug-license#pharmacists"
                className="text-[13px] font-semibold text-[#0b1f3f] hover:text-[#e4682c]"
              >
                Full profiles →
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {pharmacists.map((ph) => (
                <div
                  key={ph.id}
                  className="rounded-2xl border border-[#dae3ee] bg-[#f3f7fb] p-5 flex items-center gap-4 text-[14px]"
                >
                  {ph.photoUrl && (
                    <img
                      src={ph.photoUrl}
                      alt={ph.fullName}
                      className="h-14 w-14 rounded-2xl object-cover border border-[#dae3ee]"
                    />
                  )}
                  <div>
                    <p className="font-semibold text-[#0e1c33]">{ph.fullName}</p>
                    <p className="text-[12px] text-[#5a6a80]">
                      {ph.qualification} · {ph.workingHours}
                    </p>
                    <p className="text-[12px] font-mono font-semibold text-[#0b1f3f] mt-0.5">
                      Reg. No: {ph.registrationNumber}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </Reveal>

          <Reveal className="rounded-3xl border border-[#dae3ee] bg-white p-7 sm:p-9 space-y-4">
            <h2 className="font-serif text-[28px] text-[#0e1c33]">
              4.{" "}
              {locale === "hi"
                ? "नवीनतम स्टॉक एवं मूल्य प्रकटीकरण"
                : "Latest Published Stock & Price Transparency"}
            </h2>
            <p className="text-[15px] text-[#5a6a80]">
              Last Stock Publication (IST):{" "}
              <strong className="text-[#0e1c33]">
                {formatIST(pharmacy.lastStockPublishedAt, locale)}
              </strong>
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <PillButton href="/medicine-stock" variant="navy">
                {t.cta.viewStock}
              </PillButton>
              {(pharmacy.pharmacyType === "HOSPITAL" || settings?.showPtrPtcPublicly) && (
                <PillButton href="/price-list" variant="outline">
                  {t.cta.viewPriceList}
                </PillButton>
              )}
            </div>
          </Reveal>

          <Reveal className="rounded-3xl bg-[#f3f7fb] border border-[#dae3ee] p-7 sm:p-9 space-y-3">
            <h2 className="font-serif text-[24px] text-[#0e1c33]">
              {t.disclosures.govLinksTitle}
            </h2>
            <ul className="space-y-2 text-[14px]">
              {govLinks.map((g) => (
                <li key={g.url}>
                  <a
                    href={g.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-[#0b1f3f] hover:text-[#e4682c] font-medium"
                  >
                    {g.label}
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal className="rounded-3xl bg-[#ddeffc] p-7 sm:p-9 flex items-start gap-4 text-[14px] text-[#0e1c33]">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#0b1f3f] text-white">
              <ShieldAlert className="h-4 w-4" />
            </span>
            <div>
              <h3 className="font-semibold text-[16px]">{t.disclosures.declarationTitle}</h3>
              <p className="mt-1 leading-[1.6] text-[#5a6a80]">
                {t.disclosures.declarationText}
              </p>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
