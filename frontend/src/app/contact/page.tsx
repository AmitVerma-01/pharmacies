import type { Metadata } from "next";
import { Building2, Clock, Mail, MapPin, Navigation, Phone } from "lucide-react";
import { fetchPublicPharmacyContext, resolveServerLocale } from "@/lib/api";
import { getDict } from "@/lib/i18n";
import { SubpageHero } from "@/components/SubpageHero";

export const metadata: Metadata = {
  title: "Contact Information — Licensed Pharmacy",
};

export default async function ContactPage() {
  const ctx = await fetchPublicPharmacyContext();
  const locale = await resolveServerLocale(ctx.settings?.defaultLanguage || "en");
  const t = getDict(locale);
  const { pharmacy } = ctx;

  const displayName =
    locale === "hi" && pharmacy.nameHi ? pharmacy.nameHi : pharmacy.name;
  const displayAddress =
    locale === "hi" && pharmacy.fullAddressHi
      ? pharmacy.fullAddressHi
      : pharmacy.fullAddress;
  const displayHours =
    locale === "hi" && pharmacy.openingHoursHi
      ? pharmacy.openingHoursHi
      : pharmacy.openingHours;

  return (
    <>
      <SubpageHero
        badge={locale === "hi" ? "लाइसेंस प्राप्त परिसर" : "Licensed Premises"}
        title={t.contact.title}
        description={t.contact.subtitle}
      />

      <section className="py-12 sm:py-16 bg-white">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {/* Left Card: Pharmacy & Premises Breakdown */}
            <div className="overflow-hidden rounded-[16px] border border-[#e1e7ef] bg-white card-elevated">
              <div className="flex items-center gap-3.5 border-b border-[#e1e7ef] bg-[#f5f8fc] px-6 py-5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] bg-[#e8f1fa] text-[#1769aa]">
                  <Building2 className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-[12px] font-medium text-[#5e6c84]">Pharmacy</p>
                  <h2 className="text-[18px] font-bold text-[#172b4d]">{displayName}</h2>
                </div>
              </div>

              <dl className="px-6 py-2 text-[14px]">
                <div className="flex flex-col sm:flex-row sm:justify-between gap-1 border-b border-dashed border-[#e1e7ef] py-3.5">
                  <dt className="font-medium text-[#5e6c84]">{t.contact.shopNo}</dt>
                  <dd className="font-semibold text-[#172b4d] sm:text-right">
                    {pharmacy.shopBuildingNo}
                  </dd>
                </div>
                <div className="flex flex-col sm:flex-row sm:justify-between gap-1 border-b border-dashed border-[#e1e7ef] py-3.5">
                  <dt className="font-medium text-[#5e6c84]">{t.contact.street}</dt>
                  <dd className="font-medium text-[#172b4d] sm:text-right">
                    {pharmacy.street}
                  </dd>
                </div>
                <div className="flex flex-col sm:flex-row sm:justify-between gap-1 border-b border-dashed border-[#e1e7ef] py-3.5">
                  <dt className="font-medium text-[#5e6c84]">{t.contact.locality}</dt>
                  <dd className="font-medium text-[#172b4d] sm:text-right">
                    {pharmacy.locality}
                  </dd>
                </div>
                <div className="flex flex-col sm:flex-row sm:justify-between gap-1 border-b border-dashed border-[#e1e7ef] py-3.5">
                  <dt className="font-medium text-[#5e6c84]">{t.contact.cityDistrict}</dt>
                  <dd className="font-medium text-[#172b4d] sm:text-right">
                    {pharmacy.city}, {pharmacy.district}
                  </dd>
                </div>
                <div className="flex flex-col sm:flex-row sm:justify-between gap-1 py-3.5">
                  <dt className="font-medium text-[#5e6c84]">{t.contact.statePin}</dt>
                  <dd className="font-semibold text-[#172b4d] sm:text-right">
                    {pharmacy.state} — {pharmacy.pinCode}
                  </dd>
                </div>
              </dl>
            </div>

            {/* Right Card: Business Hours, Phone, Email, Complete Address */}
            <div className="flex flex-col justify-between rounded-[16px] border border-[#e1e7ef] bg-white p-6 sm:p-7 card-elevated space-y-5">
              <div className="space-y-5">
                <div className="flex items-start gap-3.5">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] bg-[#e6f4ee] text-[#16865b]">
                    <Clock className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-[12.5px] font-medium text-[#5e6c84]">{t.contact.hours}</p>
                    <p className="mt-0.5 text-[16px] font-bold text-[#172b4d]">
                      {displayHours}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5 border-t border-dashed border-[#e1e7ef] pt-4">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] bg-[#e8f1fa] text-[#1769aa]">
                    <Phone className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-[12.5px] font-medium text-[#5e6c84]">{t.contact.phone}</p>
                    <p className="mt-0.5 text-[15px] font-bold text-[#172b4d] tabular-nums">
                      {pharmacy.phone}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5 border-t border-dashed border-[#e1e7ef] pt-4">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] bg-[#e8f1fa] text-[#1769aa]">
                    <Mail className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-[12.5px] font-medium text-[#5e6c84]">{t.contact.email}</p>
                    <p className="mt-0.5 text-[15px] font-medium text-[#172b4d]">
                      {pharmacy.email}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5 border-t border-dashed border-[#e1e7ef] pt-4">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] bg-[#e8f1fa] text-[#1769aa]">
                    <MapPin className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-[12.5px] font-medium text-[#5e6c84]">
                      Licensed Premises Address
                    </p>
                    <p className="mt-0.5 text-[14px] leading-relaxed text-[#172b4d]">
                      {displayAddress}
                    </p>
                  </div>
                </div>
              </div>

              {pharmacy.googleMapsUrl && (
                <a
                  href={pharmacy.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-[10px] bg-[#1769aa] px-5 py-3 text-[14.5px] font-semibold text-white transition-colors hover:bg-[#105283]"
                >
                  <Navigation className="h-4 w-4" aria-hidden="true" />
                  <span>{t.cta.getDirections}</span>
                </a>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
