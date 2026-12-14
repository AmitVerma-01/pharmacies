import type { Metadata } from "next";
import { FileBadge2, Lock, ShieldCheck } from "lucide-react";
import { fetchPublicPharmacyContext, resolveServerLocale } from "@/lib/api";
import { getDict } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "Drug Licence Disclosure — UPFSDA Pharmacy",
};

export default async function DrugLicensePage() {
  const ctx = await fetchPublicPharmacyContext();
  const locale = await resolveServerLocale(ctx.settings?.defaultLanguage || "en");
  const t = getDict(locale);

  return (
    <div className="mx-auto max-w-[1160px] px-4 sm:px-8 py-10 sm:py-14 space-y-8">
      <div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#ecfdf5] text-[#0f766e] px-3 py-1 text-xs font-semibold">
          <FileBadge2 className="h-3.5 w-3.5" />
          UPFSDA Statutory Disclosure
        </span>
        <h1 className="mt-3 font-serif text-3xl sm:text-4xl text-[#0e1c33]">
          {t.licence.title}
        </h1>
        <p className="mt-2 text-sm sm:text-base text-[#475569]">
          {t.licence.subtitle}
        </p>
      </div>

      <div className="space-y-6">
        {ctx.licences.map((lic) => (
          <div
            key={lic.id}
            className="rounded-2xl border border-[#dbe4ee] bg-white overflow-hidden"
          >
            <div className="bg-[#f8fafc] px-6 py-4 border-b border-[#dbe4ee] flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-medium text-[#475569]">{lic.formType}</p>
                <h2 className="font-serif text-xl sm:text-2xl text-[#0e1c33]">
                  {lic.licenceNumber}
                </h2>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 text-[#0f766e] border border-emerald-200 px-3 py-1 text-xs font-semibold">
                <ShieldCheck className="h-3.5 w-3.5" />
                {lic.status}
              </span>
            </div>

            <dl className="divide-y divide-[#dbe4ee] text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 px-6 py-4">
                <dt className="font-medium text-[#475569]">{t.licence.firmName}</dt>
                <dd className="sm:col-span-2 font-semibold text-[#0e1c33]">
                  {lic.firmName}
                </dd>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 px-6 py-4">
                <dt className="font-medium text-[#475569]">{t.licence.holderName}</dt>
                <dd className="sm:col-span-2 font-medium text-[#0e1c33]">
                  {lic.holderName}
                </dd>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 px-6 py-4">
                <dt className="font-medium text-[#475569]">{t.licence.authority}</dt>
                <dd className="sm:col-span-2 text-[#0e1c33]">{lic.issuingAuthority}</dd>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 px-6 py-4">
                <dt className="font-medium text-[#475569]">{t.licence.issueDate}</dt>
                <dd className="sm:col-span-2 text-[#0e1c33]">{lic.issueDate}</dd>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 px-6 py-4">
                <dt className="font-medium text-[#475569]">{t.licence.validity}</dt>
                <dd className="sm:col-span-2 text-[#0e1c33]">
                  {lic.validUntil || "—"}
                  {lic.retentionFeeNote ? ` · ${lic.retentionFeeNote}` : ""}
                </dd>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 px-6 py-4">
                <dt className="font-medium text-[#475569]">{t.licence.premises}</dt>
                <dd className="sm:col-span-2 text-[#0e1c33]">{lic.premisesAddress}</dd>
              </div>
            </dl>
          </div>
        ))}
      </div>

      <div className="rounded-2xl border border-blue-200 bg-blue-50/60 p-5 flex items-start gap-3 text-xs sm:text-sm text-[#0b4f8a]">
        <Lock className="h-5 w-5 shrink-0 mt-0.5" />
        <p>{t.licence.privacyNote}</p>
      </div>
    </div>
  );
}
