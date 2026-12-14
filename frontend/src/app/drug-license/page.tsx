import type { Metadata } from "next";
import { BadgeCheck, FileBadge2, Lock, ShieldCheck, UserCheck } from "lucide-react";
import { fetchPublicPharmacyContext, resolveServerLocale } from "@/lib/api";
import { getDict } from "@/lib/i18n";
import { SubpageHero } from "@/components/SubpageHero";
import { Reveal } from "@/components/MotionProvider";
import { CopyBadge } from "@/components/CopyBadge";

export const metadata: Metadata = {
  title: "Drug Licence & Registered Pharmacists — UPFSDA Pharmacy",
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
        badge="UPFSDA & UPPC Statutory Disclosure"
        scriptSubtitle="licensing & qualified care"
        title={
          locale === "hi"
            ? "ड्रग लाइसेंस एवं पंजीकृत फार्मासिस्ट"
            : "Drug Licence & Registered Pharmacists"
        }
        description={`${displayName} · ${t.licence.subtitle}`}
      />

      <section className="py-10 sm:py-14 bg-white">
        <div className="mx-auto max-w-[1160px] px-5 sm:px-8 space-y-12">
          {/* Indian UX Quick Summary & Section Jump Strip */}
          <div className="rounded-3xl bg-[#f3f7fb] border border-[#dae3ee] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3 text-[13px]">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white border border-[#dae3ee] px-3.5 py-1.5 font-semibold text-[#0e1c33]">
                <FileBadge2 className="h-4 w-4 text-[#0b1f3f]" />
                {licences.length}{" "}
                {locale === "hi" ? "मान्य ड्रग लाइसेंस" : "Active Drug Licence(s)"}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white border border-[#dae3ee] px-3.5 py-1.5 font-semibold text-[#0e1c33]">
                <UserCheck className="h-4 w-4 text-[#e4682c]" />
                {pharmacists.length}{" "}
                {locale === "hi" ? "पंजीकृत फार्मासिस्ट" : "Registered Pharmacist(s)"}
              </span>
            </div>

            <div className="flex flex-wrap gap-2 text-[13px] font-medium">
              <a
                href="#licences"
                className="rounded-full bg-[#0b1f3f] text-white px-4 py-1.5 hover:bg-[#1d3661] transition-colors"
              >
                {locale === "hi" ? "1. ड्रग लाइसेंस" : "1. Drug Licences"}
              </a>
              <a
                href="#pharmacists"
                className="rounded-full bg-white border border-[#dae3ee] text-[#0e1c33] px-4 py-1.5 hover:bg-[#ddeffc] transition-colors"
              >
                {locale === "hi" ? "2. फार्मासिस्ट विवरण" : "2. Pharmacists"}
              </a>
              <a
                href="#privacy"
                className="rounded-full bg-white border border-[#dae3ee] text-[#0e1c33] px-4 py-1.5 hover:bg-[#ddeffc] transition-colors"
              >
                {locale === "hi" ? "गोपनीयता नीति" : "Privacy Policy"}
              </a>
            </div>
          </div>

          {/* Section 1: Drug Licences */}
          <div id="licences" className="scroll-mt-28 space-y-6">
            <div>
              <p className="font-script text-[26px] text-[#e4682c] leading-none">
                regulatory & licensing
              </p>
              <h2 className="mt-1 font-serif text-[32px] sm:text-[38px] text-[#0e1c33]">
                {t.licence.title}
              </h2>
            </div>

            {licences.map((lic) => (
              <Reveal
                key={lic.id}
                className="rounded-3xl border border-[#dae3ee] bg-white overflow-hidden"
              >
                <div className="bg-[#f3f7fb] px-6 sm:px-7 py-5 border-b border-[#dae3ee] flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-[13px] font-medium text-[#5a6a80]">{lic.formType}</p>
                    <div className="mt-1.5 flex flex-wrap items-center gap-2.5">
                      <h3 className="font-serif text-[26px] sm:text-[28px] leading-none text-[#0e1c33]">
                        {lic.licenceNumber}
                      </h3>
                      <CopyBadge value={lic.licenceNumber} />
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#e1f4eb] text-[#0e1c33] px-3.5 py-1 text-[12px] font-semibold">
                    <ShieldCheck className="h-3.5 w-3.5 text-[#0b1f3f]" />
                    {lic.status}
                  </span>
                </div>

                <dl className="divide-y divide-[#dae3ee]">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 px-6 sm:px-7 py-4">
                    <dt className="text-[14px] font-medium text-[#5a6a80]">
                      {t.licence.firmName}
                    </dt>
                    <dd className="sm:col-span-2 text-[15px] font-semibold text-[#0e1c33]">
                      {lic.firmName}
                    </dd>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 px-6 sm:px-7 py-4">
                    <dt className="text-[14px] font-medium text-[#5a6a80]">
                      {t.licence.holderName}
                    </dt>
                    <dd className="sm:col-span-2 text-[15px] font-medium text-[#0e1c33]">
                      {lic.holderName}
                    </dd>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 px-6 sm:px-7 py-4">
                    <dt className="text-[14px] font-medium text-[#5a6a80]">
                      {t.licence.authority}
                    </dt>
                    <dd className="sm:col-span-2 text-[15px] text-[#0e1c33]">
                      {lic.issuingAuthority}
                    </dd>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 px-6 sm:px-7 py-4">
                    <dt className="text-[14px] font-medium text-[#5a6a80]">
                      {t.licence.issueDate}
                    </dt>
                    <dd className="sm:col-span-2 text-[15px] text-[#0e1c33]">
                      {lic.issueDate}
                    </dd>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 px-6 sm:px-7 py-4">
                    <dt className="text-[14px] font-medium text-[#5a6a80]">
                      {t.licence.validity}
                    </dt>
                    <dd className="sm:col-span-2 text-[15px] text-[#0e1c33]">
                      {lic.validUntil || "—"}
                      {lic.retentionFeeNote ? ` · ${lic.retentionFeeNote}` : ""}
                    </dd>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 px-6 sm:px-7 py-4">
                    <dt className="text-[14px] font-medium text-[#5a6a80]">
                      {t.licence.premises}
                    </dt>
                    <dd className="sm:col-span-2 text-[15px] text-[#0e1c33]">
                      {lic.premisesAddress}
                    </dd>
                  </div>
                </dl>
              </Reveal>
            ))}
          </div>

          {/* Section 2: Registered Pharmacists */}
          <div id="pharmacists" className="scroll-mt-28 space-y-6 pt-4 border-t border-[#dae3ee]">
            <div>
              <p className="font-script text-[26px] text-[#e4682c] leading-none">
                qualified professionals
              </p>
              <h2 className="mt-1 font-serif text-[32px] sm:text-[38px] text-[#0e1c33]">
                {t.pharmacist.title}
              </h2>
              <p className="mt-1 text-[15px] text-[#5a6a80]">{t.pharmacist.subtitle}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {pharmacists.map((ph) => (
                <Reveal
                  key={ph.id}
                  className="rounded-3xl border border-[#dae3ee] bg-white p-7 flex flex-col gap-5"
                >
                  <div className="flex items-center gap-4">
                    {ph.photoUrl ? (
                      <img
                        src={ph.photoUrl}
                        alt={ph.fullName}
                        className="h-20 w-20 rounded-2xl object-cover border border-[#dae3ee]"
                      />
                    ) : (
                      <div className="h-20 w-20 rounded-2xl bg-[#ddeffc] text-[#0b1f3f] flex items-center justify-center font-serif text-3xl">
                        {ph.fullName.charAt(0)}
                      </div>
                    )}

                    <div className="space-y-1.5">
                      <h3 className="font-serif text-[26px] leading-tight text-[#0e1c33]">
                        {locale === "hi" && ph.fullNameHi ? ph.fullNameHi : ph.fullName}
                      </h3>
                      <p className="text-[13px] font-medium text-[#e4682c]">
                        {ph.designation}
                      </p>
                      <CopyBadge value={ph.registrationNumber} label="Reg." />
                    </div>
                  </div>

                  <dl className="divide-y divide-[#dae3ee] border-t border-[#dae3ee] text-[14px]">
                    <div className="py-3 flex justify-between gap-4">
                      <dt className="text-[#5a6a80]">{t.pharmacist.authority}</dt>
                      <dd className="font-medium text-right text-[#0e1c33]">
                        {ph.registrationAuthority}
                      </dd>
                    </div>
                    <div className="py-3 flex justify-between gap-4">
                      <dt className="text-[#5a6a80]">{t.pharmacist.qualification}</dt>
                      <dd className="font-medium text-right text-[#0e1c33]">
                        {ph.qualification}
                      </dd>
                    </div>
                    <div className="py-3 flex justify-between gap-4">
                      <dt className="text-[#5a6a80]">{t.pharmacist.workingHours}</dt>
                      <dd className="font-medium text-right text-[#0e1c33]">
                        {ph.workingHours}
                      </dd>
                    </div>
                    <div className="py-3 flex justify-between gap-4">
                      <dt className="text-[#5a6a80]">{t.pharmacist.validity}</dt>
                      <dd className="font-medium text-right text-[#0e1c33]">
                        {ph.registrationValidUntil || "—"}
                      </dd>
                    </div>
                    <div className="py-3 flex justify-between gap-4">
                      <dt className="text-[#5a6a80]">{t.pharmacist.status}</dt>
                      <dd className="font-semibold text-[#0b1f3f]">
                        {ph.appointmentStatus}
                      </dd>
                    </div>
                  </dl>

                  {ph.consentGranted && (
                    <div className="flex items-center gap-2 text-[13px] font-medium text-[#0e1c33] bg-[#e1f4eb] rounded-2xl px-4 py-2.5">
                      <BadgeCheck className="h-4 w-4 shrink-0 text-[#0b1f3f]" />
                      {t.pharmacist.consentVerified}
                    </div>
                  )}
                </Reveal>
              ))}
            </div>
          </div>

          {/* Section 3: Privacy & Document Policy */}
          <div id="privacy" className="scroll-mt-28 space-y-4">
            <Reveal className="rounded-3xl bg-[#ddeffc] p-7 sm:p-9 space-y-4">
              <div className="flex items-start gap-4">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#0b1f3f] text-white">
                  <Lock className="h-4 w-4" />
                </span>
                <div className="space-y-2 text-[14px] sm:text-[15px] leading-[1.6] text-[#0e1c33]">
                  <p>{t.licence.privacyNote}</p>
                  <p className="text-[#5a6a80]">{t.pharmacist.privacyNote}</p>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>
    </>
  );
}
