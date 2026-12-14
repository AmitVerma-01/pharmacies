import type { Metadata } from "next";
import Link from "next/link";
import { ExternalLink, FileCheck2, ShieldAlert } from "lucide-react";
import { fetchPublicPharmacyContext, resolveServerLocale } from "@/lib/api";
import { getDict } from "@/lib/i18n";
import { formatIST } from "@/lib/time";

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
    <div className="mx-auto max-w-[1160px] px-4 sm:px-8 py-10 sm:py-14 space-y-8">
      <div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 text-[#0b4f8a] px-3 py-1 text-xs font-semibold">
          <FileCheck2 className="h-3.5 w-3.5" />
          Public Statutory Information
        </span>
        <h1 className="mt-3 font-serif text-3xl sm:text-4xl text-[#0e1c33]">
          {t.disclosures.title}
        </h1>
        <p className="mt-2 text-sm sm:text-base text-[#475569]">
          {t.disclosures.subtitle}
        </p>
      </div>

      {/* Pharmacy & Premises Details */}
      <div className="rounded-2xl border border-[#dbe4ee] bg-white p-6 space-y-4">
        <h2 className="font-serif text-2xl text-[#0e1c33]">
          1. {locale === "hi" ? "पंजीकृत फार्मेसी एवं परिसर विवरण" : "Registered Pharmacy & Licensed Premises"}
        </h2>
        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
          <div>
            <dt className="text-xs text-[#475569]">Registered Firm Name</dt>
            <dd className="font-semibold text-[#0e1c33]">{pharmacy.name}</dd>
          </div>
          <div>
            <dt className="text-xs text-[#475569]">Licence Holder Name</dt>
            <dd className="font-semibold text-[#0e1c33]">{pharmacy.licenceHolderName}</dd>
          </div>
          <div className="sm:col-span-2">
            <dt className="text-xs text-[#475569]">Licensed Premises Address</dt>
            <dd className="font-medium text-[#0e1c33]">{pharmacy.fullAddress}</dd>
          </div>
          <div>
            <dt className="text-xs text-[#475569]">Contact & Hours</dt>
            <dd className="text-[#0e1c33]">
              {pharmacy.phone} · {pharmacy.openingHours}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-[#475569]">Pharmacy Type</dt>
            <dd className="font-semibold text-[#0f766e]">
              {pharmacy.pharmacyType === "HOSPITAL" ? t.hospitalBadge : t.retailBadge}
            </dd>
          </div>
        </dl>
      </div>

      {/* Drug Licences */}
      <div className="rounded-2xl border border-[#dbe4ee] bg-white p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-2xl text-[#0e1c33]">
            2. {locale === "hi" ? "ड्रग लाइसेंस विवरण" : "Drug Licence Details"}
          </h2>
          <Link href="/drug-license" className="text-xs font-semibold text-[#0b4f8a] hover:underline">
            Full details →
          </Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {licences.map((lic) => (
            <div key={lic.id} className="rounded-xl border border-[#dbe4ee] bg-[#f8fafc] p-4 text-sm">
              <p className="font-semibold text-[#0e1c33]">{lic.licenceNumber}</p>
              <p className="text-xs text-[#475569] mt-0.5">{lic.formType}</p>
              <p className="text-xs text-[#0f766e] mt-1 font-medium">
                {lic.issuingAuthority} · Valid until {lic.validUntil || "—"}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Appointed Pharmacists */}
      <div className="rounded-2xl border border-[#dbe4ee] bg-white p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-2xl text-[#0e1c33]">
            3. {locale === "hi" ? "नियुक्त पंजीकृत फार्मासिस्ट" : "Appointed Registered Pharmacists"}
          </h2>
          <Link href="/pharmacists" className="text-xs font-semibold text-[#0b4f8a] hover:underline">
            Full profiles →
          </Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {pharmacists.map((ph) => (
            <div key={ph.id} className="rounded-xl border border-[#dbe4ee] bg-[#f8fafc] p-4 flex items-center gap-4 text-sm">
              {ph.photoUrl && (
                <img
                  src={ph.photoUrl}
                  alt={ph.fullName}
                  className="h-14 w-14 rounded-xl object-cover border border-[#dbe4ee]"
                />
              )}
              <div>
                <p className="font-semibold text-[#0e1c33]">{ph.fullName}</p>
                <p className="text-xs text-[#475569]">
                  {ph.qualification} · {ph.workingHours}
                </p>
                <p className="text-xs font-mono font-semibold text-[#0b4f8a] mt-0.5">
                  Reg. No: {ph.registrationNumber}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Latest Stock & Price Transparency */}
      <div className="rounded-2xl border border-[#dbe4ee] bg-white p-6 space-y-4">
        <h2 className="font-serif text-2xl text-[#0e1c33]">
          4. {locale === "hi" ? "नवीनतम स्टॉक एवं मूल्य प्रकटीकरण" : "Latest Published Stock & Price Transparency"}
        </h2>
        <p className="text-sm text-[#475569]">
          Last Stock Publication (IST):{" "}
          <strong className="text-[#0e1c33]">
            {formatIST(pharmacy.lastStockPublishedAt, locale)}
          </strong>
        </p>
        <div className="flex flex-wrap gap-3">
          <Link
            href="/medicine-stock"
            className="rounded-xl bg-[#0f766e] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0d655e]"
          >
            {t.cta.viewStock}
          </Link>
          {(pharmacy.pharmacyType === "HOSPITAL" || settings?.showPtrPtcPublicly) && (
            <Link
              href="/price-list"
              className="rounded-xl bg-[#0b4f8a] px-4 py-2 text-sm font-semibold text-white hover:bg-[#093f6e]"
            >
              {t.cta.viewPriceList}
            </Link>
          )}
        </div>
      </div>

      {/* Verified Gov Reference Links */}
      <div className="rounded-2xl border border-[#dbe4ee] bg-[#f8fafc] p-6 space-y-3">
        <h2 className="font-serif text-xl text-[#0e1c33]">
          {t.disclosures.govLinksTitle}
        </h2>
        <ul className="space-y-2 text-sm">
          {govLinks.map((g) => (
            <li key={g.url}>
              <a
                href={g.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-[#0b4f8a] hover:underline font-medium"
              >
                {g.label}
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </li>
          ))}
        </ul>
      </div>

      {/* Pharmacy Self-Declaration (No Gov Logos / Certification Claims) */}
      <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-6 flex items-start gap-3 text-sm text-amber-950">
        <ShieldAlert className="h-5 w-5 shrink-0 mt-0.5 text-amber-700" />
        <div>
          <h3 className="font-semibold">{t.disclosures.declarationTitle}</h3>
          <p className="mt-1 text-xs sm:text-sm leading-relaxed">
            {t.disclosures.declarationText}
          </p>
        </div>
      </div>
    </div>
  );
}
