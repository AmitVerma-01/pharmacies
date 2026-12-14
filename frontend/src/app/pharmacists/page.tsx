import type { Metadata } from "next";
import { BadgeCheck, Lock, UserCheck } from "lucide-react";
import { fetchPublicPharmacyContext, resolveServerLocale } from "@/lib/api";
import { getDict } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "Registered Pharmacist Details — UPFSDA Pharmacy",
};

export default async function PharmacistsPage() {
  const ctx = await fetchPublicPharmacyContext();
  const locale = await resolveServerLocale(ctx.settings?.defaultLanguage || "en");
  const t = getDict(locale);

  return (
    <div className="mx-auto max-w-[1160px] px-4 sm:px-8 py-10 sm:py-14 space-y-8">
      <div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#ecfdf5] text-[#0f766e] px-3 py-1 text-xs font-semibold">
          <UserCheck className="h-3.5 w-3.5" />
          Uttar Pradesh Pharmacy Council
        </span>
        <h1 className="mt-3 font-serif text-3xl sm:text-4xl text-[#0e1c33]">
          {t.pharmacist.title}
        </h1>
        <p className="mt-2 text-sm sm:text-base text-[#475569]">
          {t.pharmacist.subtitle}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {ctx.pharmacists.map((ph) => (
          <div
            key={ph.id}
            className="rounded-2xl border border-[#dbe4ee] bg-white p-6 flex flex-col gap-5"
          >
            <div className="flex items-center gap-4">
              {ph.photoUrl ? (
                <img
                  src={ph.photoUrl}
                  alt={ph.fullName}
                  className="h-20 w-20 rounded-2xl object-cover border border-[#dbe4ee]"
                />
              ) : (
                <div className="h-20 w-20 rounded-2xl bg-[#ecfdf5] text-[#0f766e] flex items-center justify-center font-serif text-2xl font-semibold border border-emerald-200">
                  {ph.fullName.charAt(0)}
                </div>
              )}

              <div>
                <h2 className="font-serif text-2xl text-[#0e1c33]">
                  {locale === "hi" && ph.fullNameHi ? ph.fullNameHi : ph.fullName}
                </h2>
                <p className="text-sm font-medium text-[#0f766e]">{ph.designation}</p>
                <p className="mt-1 inline-flex items-center gap-1 rounded-md bg-blue-50 text-[#0b4f8a] px-2.5 py-0.5 text-xs font-mono font-semibold">
                  {ph.registrationNumber}
                </p>
              </div>
            </div>

            <dl className="divide-y divide-[#dbe4ee] border-t border-[#dbe4ee] text-sm">
              <div className="py-2.5 flex justify-between gap-4">
                <dt className="text-[#475569]">{t.pharmacist.authority}</dt>
                <dd className="font-medium text-right text-[#0e1c33]">
                  {ph.registrationAuthority}
                </dd>
              </div>
              <div className="py-2.5 flex justify-between gap-4">
                <dt className="text-[#475569]">{t.pharmacist.qualification}</dt>
                <dd className="font-medium text-right text-[#0e1c33]">
                  {ph.qualification}
                </dd>
              </div>
              <div className="py-2.5 flex justify-between gap-4">
                <dt className="text-[#475569]">{t.pharmacist.workingHours}</dt>
                <dd className="font-medium text-right text-[#0e1c33]">
                  {ph.workingHours}
                </dd>
              </div>
              <div className="py-2.5 flex justify-between gap-4">
                <dt className="text-[#475569]">{t.pharmacist.validity}</dt>
                <dd className="font-medium text-right text-[#0e1c33]">
                  {ph.registrationValidUntil || "—"}
                </dd>
              </div>
              <div className="py-2.5 flex justify-between gap-4">
                <dt className="text-[#475569]">{t.pharmacist.status}</dt>
                <dd className="font-semibold text-[#0f766e]">{ph.appointmentStatus}</dd>
              </div>
            </dl>

            {ph.consentGranted && (
              <div className="flex items-center gap-2 text-xs font-medium text-[#0f766e] bg-[#ecfdf5] rounded-xl px-3 py-2">
                <BadgeCheck className="h-4 w-4 shrink-0" />
                {t.pharmacist.consentVerified}
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="rounded-2xl border border-blue-200 bg-blue-50/60 p-5 flex items-start gap-3 text-xs sm:text-sm text-[#0b4f8a]">
        <Lock className="h-5 w-5 shrink-0 mt-0.5" />
        <p>{t.pharmacist.privacyNote}</p>
      </div>
    </div>
  );
}
