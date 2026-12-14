import type { Metadata } from "next";
import { Clock, Mail, MapPin, Navigation, Phone } from "lucide-react";
import { fetchPublicPharmacyContext, resolveServerLocale } from "@/lib/api";
import { getDict } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "Licensed Premises & Contact — UPFSDA Pharmacy",
};

export default async function ContactPage() {
  const ctx = await fetchPublicPharmacyContext();
  const locale = await resolveServerLocale(ctx.settings?.defaultLanguage || "en");
  const t = getDict(locale);
  const { pharmacy } = ctx;

  return (
    <div className="mx-auto max-w-[1160px] px-4 sm:px-8 py-10 sm:py-14 space-y-8">
      <div>
        <h1 className="font-serif text-3xl sm:text-4xl text-[#0e1c33]">
          {t.contact.title}
        </h1>
        <p className="mt-2 text-sm sm:text-base text-[#475569]">
          {t.contact.subtitle}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 rounded-2xl border border-[#dbe4ee] bg-white overflow-hidden">
          <div className="bg-[#f8fafc] px-6 py-4 border-b border-[#dbe4ee]">
            <h2 className="font-serif text-2xl text-[#0e1c33]">
              {locale === "hi" && pharmacy.nameHi ? pharmacy.nameHi : pharmacy.name}
            </h2>
          </div>
          <dl className="divide-y divide-[#dbe4ee] text-sm">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 px-6 py-4">
              <dt className="text-[#475569]">{t.contact.shopNo}</dt>
              <dd className="sm:col-span-2 font-medium text-[#0e1c33]">
                {pharmacy.shopBuildingNo}
              </dd>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 px-6 py-4">
              <dt className="text-[#475569]">{t.contact.street}</dt>
              <dd className="sm:col-span-2 text-[#0e1c33]">{pharmacy.street}</dd>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 px-6 py-4">
              <dt className="text-[#475569]">{t.contact.locality}</dt>
              <dd className="sm:col-span-2 text-[#0e1c33]">{pharmacy.locality}</dd>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 px-6 py-4">
              <dt className="text-[#475569]">{t.contact.cityDistrict}</dt>
              <dd className="sm:col-span-2 text-[#0e1c33]">
                {pharmacy.city}, {pharmacy.district}
              </dd>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 px-6 py-4">
              <dt className="text-[#475569]">{t.contact.statePin}</dt>
              <dd className="sm:col-span-2 font-medium text-[#0e1c33]">
                {pharmacy.state} — {pharmacy.pinCode}
              </dd>
            </div>
          </dl>
        </div>

        <div className="lg:col-span-5 space-y-5">
          <div className="rounded-2xl border border-[#dbe4ee] bg-[#f8fafc] p-6 space-y-4 text-sm">
            <div className="flex items-start gap-3">
              <Phone className="h-4 w-4 text-[#0f766e] mt-1 shrink-0" />
              <div>
                <p className="text-xs text-[#475569]">{t.contact.phone}</p>
                <p className="font-semibold text-[#0e1c33]">{pharmacy.phone}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Mail className="h-4 w-4 text-[#0f766e] mt-1 shrink-0" />
              <div>
                <p className="text-xs text-[#475569]">{t.contact.email}</p>
                <p className="font-medium text-[#0e1c33]">{pharmacy.email}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Clock className="h-4 w-4 text-[#0f766e] mt-1 shrink-0" />
              <div>
                <p className="text-xs text-[#475569]">{t.contact.hours}</p>
                <p className="font-medium text-[#0e1c33]">
                  {locale === "hi" && pharmacy.openingHoursHi
                    ? pharmacy.openingHoursHi
                    : pharmacy.openingHours}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <MapPin className="h-4 w-4 text-[#0b4f8a] mt-1 shrink-0" />
              <div>
                <p className="text-xs text-[#475569]">Complete Address</p>
                <p className="text-xs text-[#0e1c33] mt-0.5">{pharmacy.fullAddress}</p>
              </div>
            </div>

            {pharmacy.googleMapsUrl && (
              <a
                href={pharmacy.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#0b4f8a] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#093f6e]"
              >
                <Navigation className="h-4 w-4" />
                {t.cta.getDirections}
              </a>
            )}
          </div>

          {pharmacy.storePhotoUrl && (
            <div className="rounded-2xl border border-[#dbe4ee] overflow-hidden bg-white">
              <img
                src={pharmacy.storePhotoUrl}
                alt={pharmacy.name}
                className="w-full h-48 object-cover"
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
