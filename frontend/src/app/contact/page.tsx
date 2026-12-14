import type { Metadata } from "next";
import { Clock, Mail, MapPin, Navigation, Phone } from "lucide-react";
import { fetchPublicPharmacyContext, resolveServerLocale } from "@/lib/api";
import { getDict } from "@/lib/i18n";
import { SubpageHero } from "@/components/SubpageHero";
import { Reveal } from "@/components/MotionProvider";

export const metadata: Metadata = {
  title: "Licensed Premises & Contact — UPFSDA Pharmacy",
};

export default async function ContactPage() {
  const ctx = await fetchPublicPharmacyContext();
  const locale = await resolveServerLocale(ctx.settings?.defaultLanguage || "en");
  const t = getDict(locale);
  const { pharmacy } = ctx;

  return (
    <>
      <SubpageHero
        badge="Licensed Premises"
        scriptSubtitle="visit or contact us"
        title={t.contact.title}
        description={t.contact.subtitle}
      />

      <section className="py-12 sm:py-16 bg-white">
        <div className="mx-auto max-w-[1160px] px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <Reveal className="lg:col-span-7 rounded-3xl border border-[#dae3ee] bg-white overflow-hidden">
              <div className="bg-[#f3f7fb] px-7 py-5 border-b border-[#dae3ee]">
                <h2 className="font-serif text-[28px] text-[#0e1c33]">
                  {locale === "hi" && pharmacy.nameHi ? pharmacy.nameHi : pharmacy.name}
                </h2>
              </div>
              <dl className="divide-y divide-[#dae3ee] text-[15px]">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 px-7 py-5">
                  <dt className="font-medium text-[#5a6a80]">{t.contact.shopNo}</dt>
                  <dd className="sm:col-span-2 font-medium text-[#0e1c33]">
                    {pharmacy.shopBuildingNo}
                  </dd>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 px-7 py-5">
                  <dt className="font-medium text-[#5a6a80]">{t.contact.street}</dt>
                  <dd className="sm:col-span-2 text-[#0e1c33]">{pharmacy.street}</dd>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 px-7 py-5">
                  <dt className="font-medium text-[#5a6a80]">{t.contact.locality}</dt>
                  <dd className="sm:col-span-2 text-[#0e1c33]">{pharmacy.locality}</dd>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 px-7 py-5">
                  <dt className="font-medium text-[#5a6a80]">{t.contact.cityDistrict}</dt>
                  <dd className="sm:col-span-2 text-[#0e1c33]">
                    {pharmacy.city}, {pharmacy.district}
                  </dd>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 px-7 py-5">
                  <dt className="font-medium text-[#5a6a80]">{t.contact.statePin}</dt>
                  <dd className="sm:col-span-2 font-semibold text-[#0e1c33]">
                    {pharmacy.state} — {pharmacy.pinCode}
                  </dd>
                </div>
              </dl>
            </Reveal>

            <Reveal delay={0.08} className="lg:col-span-5 space-y-6">
              <div className="rounded-3xl bg-[#ddeffc] p-7 space-y-5 text-[14px]">
                <div className="flex items-start gap-3">
                  <Phone className="h-4 w-4 text-[#0b1f3f] mt-1 shrink-0" />
                  <div>
                    <p className="text-[12px] text-[#5a6a80]">{t.contact.phone}</p>
                    <p className="font-semibold text-[#0e1c33]">{pharmacy.phone}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Mail className="h-4 w-4 text-[#0b1f3f] mt-1 shrink-0" />
                  <div>
                    <p className="text-[12px] text-[#5a6a80]">{t.contact.email}</p>
                    <p className="font-medium text-[#0e1c33]">{pharmacy.email}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Clock className="h-4 w-4 text-[#0b1f3f] mt-1 shrink-0" />
                  <div>
                    <p className="text-[12px] text-[#5a6a80]">{t.contact.hours}</p>
                    <p className="font-medium text-[#0e1c33]">
                      {locale === "hi" && pharmacy.openingHoursHi
                        ? pharmacy.openingHoursHi
                        : pharmacy.openingHours}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <MapPin className="h-4 w-4 text-[#e4682c] mt-1 shrink-0" />
                  <div>
                    <p className="text-[12px] text-[#5a6a80]">Complete Address</p>
                    <p className="text-[13px] text-[#0e1c33] mt-0.5">{pharmacy.fullAddress}</p>
                  </div>
                </div>

                {pharmacy.googleMapsUrl && (
                  <a
                    href={pharmacy.googleMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#0b1f3f] px-5 py-3 text-[14px] font-medium text-white hover:bg-[#1d3661] transition-colors"
                  >
                    <Navigation className="h-4 w-4" />
                    {t.cta.getDirections}
                  </a>
                )}
              </div>

              {pharmacy.storePhotoUrl && (
                <div className="rounded-3xl border border-[#dae3ee] overflow-hidden bg-white">
                  <img
                    src={pharmacy.storePhotoUrl}
                    alt={pharmacy.name}
                    className="w-full h-52 object-cover"
                  />
                </div>
              )}
            </Reveal>
          </div>
        </div>
      </section>
    </>
  );
}
