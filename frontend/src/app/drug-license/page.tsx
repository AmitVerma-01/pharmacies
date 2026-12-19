import type { Metadata } from "next";
import { BadgeCheck, FileBadge2, Lock, ShieldCheck, UserCheck } from "lucide-react";
import { fetchPublicPharmacyContext, resolveServerLocale } from "@/lib/api";
import { getDict } from "@/lib/i18n";
import { SubpageHero } from "@/components/SubpageHero";
import { CopyBadge } from "@/components/CopyBadge";

export const metadata: Metadata = {
  title: "License Details & Registered Pharmacists",
};

export default async function DrugLicenseAndPharmacistsPage() {
  const ctx = await fetchPublicPharmacyContext();
  const locale = await resolveServerLocale(ctx.settings?.defaultLanguage || "en");
  const t = getDict(locale);
  const { pharmacy, licences, pharmacists } = ctx;

  const displayName =
    locale === "hi" && pharmacy.nameHi ? pharmacy.nameHi : pharmacy.name;

  return (
    <>
      <SubpageHero
        badge={locale === "hi" ? "वैधानिक प्रकटीकरण" : "Official Regulatory Disclosure"}
        title={
          locale === "hi"
            ? "ड्रग लाइसेंस एवं पंजीकृत फार्मासिस्ट"
            : "License Details & Registered Pharmacists"
        }
        description={`${displayName} · ${t.licence.subtitle}`}
      />

      <section className="py-10 sm:py-14 bg-white">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 space-y-12">
          {/* Summary & Quick Jump Strip */}
          <div className="rounded-[16px] border border-[#e1e7ef] bg-[#f5f8fc] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3 text-[13px]">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#e1e7ef] bg-white px-3.5 py-1.5 font-semibold text-[#172b4d]">
                <FileBadge2 className="h-4 w-4 text-[#1769aa]" aria-hidden="true" />
                {licences.length}{" "}
                {locale === "hi" ? "मान्य ड्रग लाइसेंस" : "Active Drug Licence(s)"}
              </span>
              <span className="inline-flex items-center gap-2 rounded-full border border-[#e1e7ef] bg-white px-3.5 py-1.5 font-semibold text-[#172b4d]">
                <UserCheck className="h-4 w-4 text-[#16865b]" aria-hidden="true" />
                {pharmacists.length}{" "}
                {locale === "hi" ? "पंजीकृत फार्मासिस्ट" : "Registered Pharmacist(s)"}
              </span>
            </div>

            <div className="flex flex-wrap gap-2 text-[13px] font-semibold">
              <a
                href="#licences"
                className="rounded-[10px] bg-[#1769aa] text-white px-4 py-2 hover:bg-[#105283] transition-colors"
              >
                {locale === "hi" ? "1. ड्रग लाइसेंस" : "1. Drug Licences"}
              </a>
              <a
                href="#pharmacists"
                className="rounded-[10px] border border-[#e1e7ef] bg-white text-[#172b4d] px-4 py-2 hover:bg-[#e8f1fa] hover:text-[#1769aa] transition-colors"
              >
                {locale === "hi" ? "2. फार्मासिस्ट विवरण" : "2. Pharmacists"}
              </a>
              <a
                href="#privacy"
                className="rounded-[10px] border border-[#e1e7ef] bg-white text-[#172b4d] px-4 py-2 hover:bg-[#e8f1fa] hover:text-[#1769aa] transition-colors"
              >
                {locale === "hi" ? "गोपनीयता नीति" : "Verification Note"}
              </a>
            </div>
          </div>

          {/* Section 1: Drug Licences */}
          <div id="licences" className="scroll-mt-24 space-y-6">
            <div>
              <h2 className="text-[clamp(1.4rem,2.8vw,1.9rem)] font-bold text-[#172b4d]">
                {t.licence.title}
              </h2>
              <p className="mt-1 text-[14.5px] text-[#5e6c84]">
                {locale === "hi"
                  ? "फार्मेसी परिसर के सभी वैध लाइसेंस रिकॉर्ड।"
                  : "All official drug licence records held by the licensed premises."}
              </p>
            </div>

            <div className="space-y-6">
              {licences.map((lic, index) => (
                <div
                  key={lic.id}
                  className="overflow-hidden rounded-[16px] border border-[#e1e7ef] bg-white card-elevated"
                >
                  <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#e1e7ef] px-6 py-5">
                    <div className="flex items-center gap-3.5">
                      <span className="flex h-[46px] w-[46px] shrink-0 items-center justify-center rounded-[12px] bg-[#e8f1fa] text-[#1769aa]">
                        <ShieldCheck className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <div>
                        <p className="text-[12.5px] font-medium text-[#5e6c84]">
                          {index === 0 ? "Primary Pharmacy License" : "Pharmacy License"} ·{" "}
                          {lic.formType}
                        </p>
                        <div className="mt-0.5 flex flex-wrap items-center gap-2.5">
                          <h3 className="text-[18px] font-bold text-[#172b4d] tabular-nums">
                            {lic.licenceNumber}
                          </h3>
                          <CopyBadge value={lic.licenceNumber} />
                        </div>
                      </div>
                    </div>

                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#e6f4ee] px-3.5 py-1.5 text-[12.5px] font-semibold text-[#16865b]">
                      <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                      {lic.validUntil ? `Valid until ${lic.validUntil}` : lic.status}
                    </span>
                  </div>

                  <dl className="grid grid-cols-1 md:grid-cols-2 gap-x-10 px-6 py-3 text-[14px]">
                    <div className="flex flex-col sm:flex-row sm:justify-between gap-1 border-b border-dashed border-[#e1e7ef] py-3.5">
                      <dt className="font-medium text-[#5e6c84]">{t.licence.firmName}</dt>
                      <dd className="font-semibold text-[#172b4d] sm:text-right">
                        {lic.firmName}
                      </dd>
                    </div>
                    <div className="flex flex-col sm:flex-row sm:justify-between gap-1 border-b border-dashed border-[#e1e7ef] py-3.5">
                      <dt className="font-medium text-[#5e6c84]">{t.licence.holderName}</dt>
                      <dd className="font-semibold text-[#172b4d] sm:text-right">
                        {lic.holderName}
                      </dd>
                    </div>
                    <div className="flex flex-col sm:flex-row sm:justify-between gap-1 border-b border-dashed border-[#e1e7ef] py-3.5">
                      <dt className="font-medium text-[#5e6c84]">{t.licence.authority}</dt>
                      <dd className="font-medium text-[#172b4d] sm:text-right">
                        {lic.issuingAuthority}
                      </dd>
                    </div>
                    <div className="flex flex-col sm:flex-row sm:justify-between gap-1 border-b border-dashed border-[#e1e7ef] py-3.5">
                      <dt className="font-medium text-[#5e6c84]">{t.licence.issueDate}</dt>
                      <dd className="font-medium text-[#172b4d] sm:text-right">
                        {lic.issueDate}
                      </dd>
                    </div>
                    <div className="flex flex-col sm:flex-row sm:justify-between gap-1 border-b border-dashed border-[#e1e7ef] py-3.5 md:border-b-0">
                      <dt className="font-medium text-[#5e6c84]">{t.licence.validity}</dt>
                      <dd className="font-semibold text-[#16865b] sm:text-right">
                        {lic.validUntil || "—"}
                        {lic.retentionFeeNote ? ` · ${lic.retentionFeeNote}` : ""}
                      </dd>
                    </div>
                    <div className="flex flex-col sm:flex-row sm:justify-between gap-1 py-3.5">
                      <dt className="font-medium text-[#5e6c84]">{t.licence.premises}</dt>
                      <dd className="font-medium text-[#172b4d] sm:text-right max-w-md">
                        {lic.premisesAddress}
                      </dd>
                    </div>
                  </dl>
                </div>
              ))}
            </div>
          </div>

          {/* Section 2: Registered Pharmacists */}
          <div id="pharmacists" className="scroll-mt-24 space-y-6 pt-6 border-t border-[#e1e7ef]">
            <div>
              <h2 className="text-[clamp(1.4rem,2.8vw,1.9rem)] font-bold text-[#172b4d]">
                {t.pharmacist.title}
              </h2>
              <p className="mt-1 text-[14.5px] text-[#5e6c84]">{t.pharmacist.subtitle}</p>
            </div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {pharmacists.map((ph) => {
                const phName =
                  locale === "hi" && ph.fullNameHi ? ph.fullNameHi : ph.fullName;
                return (
                  <article
                    key={ph.id}
                    className="overflow-hidden rounded-[16px] border border-[#e1e7ef] bg-white card-elevated flex flex-col"
                  >
                    <div className="flex justify-center bg-gradient-to-br from-[#e8f1fa] to-[#e6f4ee] pt-7 pb-5">
                      {ph.photoUrl ? (
                        <img
                          src={ph.photoUrl}
                          alt={phName}
                          className="h-[120px] w-[120px] rounded-full border-4 border-white object-cover shadow-sm"
                        />
                      ) : (
                        <div className="flex h-[120px] w-[120px] items-center justify-center rounded-full border-4 border-white bg-white text-[#1769aa] text-[34px] font-bold shadow-sm">
                          {ph.fullName.charAt(0)}
                        </div>
                      )}
                    </div>

                    <div className="p-6 flex-1 flex flex-col">
                      <div className="text-center">
                        <h3 className="text-[18px] font-bold text-[#172b4d]">{phName}</h3>
                        <p className="mt-1 text-[13.5px] font-medium text-[#5e6c84]">
                          {ph.qualification} · {ph.designation}
                        </p>
                        <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
                          <span className="inline-flex items-center rounded-full bg-[#e6f4ee] px-3 py-1 text-[12px] font-semibold text-[#16865b]">
                            {ph.appointmentStatus}
                          </span>
                          <CopyBadge value={ph.registrationNumber} label="Reg." />
                        </div>
                      </div>

                      <dl className="mt-5 text-[13.5px] flex-1">
                        <div className="flex justify-between gap-3 border-b border-dashed border-[#e1e7ef] py-2.5">
                          <dt className="text-[#5e6c84]">{t.pharmacist.authority}</dt>
                          <dd className="font-medium text-right text-[#172b4d]">
                            {ph.registrationAuthority}
                          </dd>
                        </div>
                        <div className="flex justify-between gap-3 border-b border-dashed border-[#e1e7ef] py-2.5">
                          <dt className="text-[#5e6c84]">{t.pharmacist.workingHours}</dt>
                          <dd className="font-medium text-right text-[#172b4d]">
                            {ph.workingHours}
                          </dd>
                        </div>
                        <div className="flex justify-between gap-3 pt-2.5">
                          <dt className="text-[#5e6c84]">{t.pharmacist.validity}</dt>
                          <dd className="font-medium text-right text-[#172b4d]">
                            {ph.registrationValidUntil || "—"}
                          </dd>
                        </div>
                      </dl>

                      {ph.consentGranted && (
                        <div className="mt-4 flex items-center gap-2 rounded-[10px] bg-[#e6f4ee] px-3.5 py-2.5 text-[12.5px] font-medium text-[#16865b]">
                          <BadgeCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
                          <span>{t.pharmacist.consentVerified}</span>
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </div>

          {/* Section 3: Verification & Privacy Note */}
          <div id="privacy" className="scroll-mt-24">
            <div className="rounded-[16px] border border-[#e1e7ef] bg-[#e8f1fa] p-6 sm:p-8">
              <div className="flex items-start gap-4">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-[#1769aa] text-white">
                  <Lock className="h-4 w-4" aria-hidden="true" />
                </span>
                <div className="space-y-2 text-[14px] sm:text-[15px] leading-relaxed text-[#172b4d]">
                  <p>{t.licence.privacyNote}</p>
                  <p className="text-[#5e6c84]">{t.pharmacist.privacyNote}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
