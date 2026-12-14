import Link from "next/link";
import {
  Building2,
  CalendarClock,
  CheckCircle2,
  Clock,
  FileBadge2,
  MapPin,
  Navigation,
  Phone,
  Pill,
  ShieldAlert,
  Store,
  UserCheck,
} from "lucide-react";
import { fetchPublicPharmacyContext, resolveServerLocale } from "@/lib/api";
import { getDict } from "@/lib/i18n";
import { formatIST } from "@/lib/time";

const BACKEND_API = (process.env.BACKEND_URL || "http://127.0.0.1:4000") + "/api";

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ pharmacy?: string }>;
}) {
  const sp = await searchParams;
  const ctx = await fetchPublicPharmacyContext(sp.pharmacy);
  const locale = await resolveServerLocale(ctx.settings?.defaultLanguage || "en");
  const t = getDict(locale);
  const { pharmacy, licences, pharmacists, settings } = ctx;

  // Fetch quick stock preview from published snapshot
  let stockPreview: Array<{
    id: string;
    medicineName: string;
    genericName: string;
    manufacturer: string;
    strength: string;
    availabilityStatus: string;
    mrp: number;
  }> = [];
  let totalStockCount = 0;

  try {
    const res = await fetch(
      `${BACKEND_API}/public/stock?pharmacy=${encodeURIComponent(pharmacy.slug)}&page=1&pageSize=6`,
      { cache: "no-store" }
    );
    if (res.ok) {
      const stockData = await res.json();
      stockPreview = stockData.items || [];
      totalStockCount = stockData.total || 0;
    }
  } catch {
    stockPreview = [];
  }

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

  const showPriceList =
    pharmacy.pharmacyType === "HOSPITAL" || Boolean(settings?.showPtrPtcPublicly);

  const schemaOrg = {
    "@context": "https://schema.org",
    "@type": "Pharmacy",
    name: pharmacy.name,
    telephone: pharmacy.phone,
    email: pharmacy.email,
    address: {
      "@type": "PostalAddress",
      streetAddress: `${pharmacy.shopBuildingNo}, ${pharmacy.street}, ${pharmacy.locality}`,
      addressLocality: pharmacy.city,
      addressRegion: pharmacy.state,
      postalCode: pharmacy.pinCode,
      addressCountry: "IN",
    },
    openingHours: pharmacy.openingHours,
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schemaOrg) }}
      />

      {/* Clean Public Statutory Header Section */}
      <section className="bg-white border-b border-[#dbe4ee]">
        <div className="mx-auto max-w-[1360px] px-4 sm:px-8 py-10 sm:py-12">
          <div className="flex flex-wrap items-center gap-2.5 text-xs font-medium">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#ecfdf5] text-[#0f766e] px-3 py-1 border border-emerald-200">
              {pharmacy.pharmacyType === "HOSPITAL" ? (
                <Building2 className="h-3.5 w-3.5" />
              ) : (
                <Store className="h-3.5 w-3.5" />
              )}
              {pharmacy.pharmacyType === "HOSPITAL"
                ? t.hospitalBadge
                : t.retailBadge}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 text-[#0b4f8a] px-3 py-1 border border-blue-200">
              <CheckCircle2 className="h-3.5 w-3.5" />
              {t.home.publicAccessNote}
            </span>
          </div>

          <div className="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-8">
              <h1 className="font-serif text-3xl sm:text-5xl text-[#0e1c33] tracking-tight leading-[1.12]">
                {displayName}
              </h1>
              <p className="mt-3 flex items-start gap-2 text-sm sm:text-base text-[#475569] leading-relaxed">
                <MapPin className="h-5 w-5 shrink-0 text-[#0f766e] mt-0.5" />
                <span>{displayAddress}</span>
              </p>

              {/* Prominent Action Buttons */}
              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  href="/medicine-stock"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#0f766e] px-5 py-3 text-sm sm:text-base font-semibold text-white shadow-sm hover:bg-[#0d655e] transition-colors"
                >
                  <Pill className="h-4 w-4" />
                  {t.cta.viewStock}
                </Link>

                {showPriceList && (
                  <Link
                    href="/price-list"
                    className="inline-flex items-center gap-2 rounded-xl bg-[#0b4f8a] px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-[#093f6e] transition-colors"
                  >
                    {t.cta.viewPriceList}
                  </Link>
                )}

                {pharmacy.googleMapsUrl && (
                  <a
                    href={pharmacy.googleMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl border border-[#dbe4ee] bg-white px-4 py-3 text-sm font-medium text-[#0e1c33] hover:bg-slate-50 transition-colors"
                  >
                    <Navigation className="h-4 w-4 text-[#0b4f8a]" />
                    {t.cta.getDirections}
                  </a>
                )}
              </div>
            </div>

            {/* Quick Key Facts Card */}
            <div className="lg:col-span-4 rounded-2xl border border-[#dbe4ee] bg-[#f8fafc] p-5 space-y-3.5 text-sm">
              <div className="flex items-start gap-3">
                <Phone className="h-4 w-4 text-[#0f766e] mt-1 shrink-0" />
                <div>
                  <p className="text-xs text-[#475569]">{t.home.contactNumber}</p>
                  <p className="font-semibold text-[#0e1c33]">{pharmacy.phone}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Clock className="h-4 w-4 text-[#0f766e] mt-1 shrink-0" />
                <div>
                  <p className="text-xs text-[#475569]">{t.home.openingHours}</p>
                  <p className="font-medium text-[#0e1c33]">{displayHours}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <CalendarClock className="h-4 w-4 text-[#0b4f8a] mt-1 shrink-0" />
                <div>
                  <p className="text-xs text-[#475569]">{t.home.latestStockDate}</p>
                  <p className="font-semibold text-[#0b4f8a]">
                    {formatIST(pharmacy.lastStockPublishedAt, locale)}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Statutory Snapshot: Licences & Pharmacists */}
      <section className="bg-[#f8fafc] border-b border-[#dbe4ee] py-10">
        <div className="mx-auto max-w-[1360px] px-4 sm:px-8 grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Drug Licences Summary */}
          <div className="rounded-2xl border border-[#dbe4ee] bg-white p-6">
            <div className="flex items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 font-serif text-xl text-[#0e1c33]">
                <FileBadge2 className="h-5 w-5 text-[#0f766e]" />
                {t.home.drugLicenceNumbers}
              </h2>
              <Link
                href="/drug-license"
                className="text-xs font-semibold text-[#0b4f8a] hover:underline"
              >
                {locale === "hi" ? "सभी देखें →" : "View all →"}
              </Link>
            </div>
            <div className="mt-4 space-y-3">
              {licences.map((lic) => (
                <div
                  key={lic.id}
                  className="rounded-xl border border-[#dbe4ee] bg-[#f8fafc] px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                >
                  <div>
                    <p className="text-sm font-semibold text-[#0e1c33]">
                      {lic.licenceNumber}
                    </p>
                    <p className="text-xs text-[#475569]">{lic.formType}</p>
                  </div>
                  <span className="self-start sm:self-center rounded-full bg-emerald-50 text-[#0f766e] border border-emerald-200 px-2.5 py-0.5 text-[11px] font-semibold">
                    {lic.status}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Registered Pharmacists Summary */}
          <div className="rounded-2xl border border-[#dbe4ee] bg-white p-6">
            <div className="flex items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 font-serif text-xl text-[#0e1c33]">
                <UserCheck className="h-5 w-5 text-[#0f766e]" />
                {t.home.registeredPharmacists}
              </h2>
              <Link
                href="/pharmacists"
                className="text-xs font-semibold text-[#0b4f8a] hover:underline"
              >
                {locale === "hi" ? "सभी देखें →" : "View all →"}
              </Link>
            </div>
            <div className="mt-4 space-y-3">
              {pharmacists.map((ph) => (
                <div
                  key={ph.id}
                  className="rounded-xl border border-[#dbe4ee] bg-[#f8fafc] px-4 py-3 flex items-center justify-between gap-3"
                >
                  <div>
                    <p className="text-sm font-semibold text-[#0e1c33]">
                      {locale === "hi" && ph.fullNameHi ? ph.fullNameHi : ph.fullName}
                    </p>
                    <p className="text-xs text-[#475569]">
                      {ph.qualification} · {ph.designation}
                    </p>
                  </div>
                  <span className="rounded-md bg-blue-50 text-[#0b4f8a] border border-blue-200 px-2.5 py-1 text-xs font-mono font-semibold">
                    {ph.registrationNumber}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Quick Medicine Stock Preview */}
      <section className="bg-white py-10 border-b border-[#dbe4ee]">
        <div className="mx-auto max-w-[1360px] px-4 sm:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <h2 className="font-serif text-2xl sm:text-3xl text-[#0e1c33]">
                {t.home.quickInventoryTitle}
              </h2>
              <p className="mt-1 text-sm text-[#475569]">
                {t.home.quickInventorySubtitle} ({totalStockCount}{" "}
                {locale === "hi" ? "दवाएं सूचीबद्ध" : "medicines listed"})
              </p>
            </div>
            <Link
              href="/medicine-stock"
              className="inline-flex items-center justify-center rounded-xl bg-[#0f766e] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#0d655e]"
            >
              {t.cta.viewStock}
            </Link>
          </div>

          <div className="mt-6 overflow-x-auto rounded-2xl border border-[#dbe4ee]">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#f8fafc] border-b border-[#dbe4ee] text-xs uppercase text-[#475569]">
                <tr>
                  <th className="px-4 py-3 font-semibold">Medicine</th>
                  <th className="px-4 py-3 font-semibold">Generic / Salt</th>
                  <th className="px-4 py-3 font-semibold">Manufacturer</th>
                  <th className="px-4 py-3 font-semibold text-right">MRP (₹)</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#dbe4ee]">
                {stockPreview.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3 font-medium text-[#0e1c33]">
                      {item.medicineName}
                      <span className="block text-xs text-[#475569] font-normal">
                        {item.strength}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-[#475569]">{item.genericName}</td>
                    <td className="px-4 py-3 text-[#475569]">{item.manufacturer}</td>
                    <td className="px-4 py-3 text-right font-medium text-[#0e1c33]">
                      ₹{item.mrp.toFixed(2)}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          item.availabilityStatus === "IN_STOCK"
                            ? "bg-emerald-50 text-[#0f766e]"
                            : item.availabilityStatus === "LOW_STOCK"
                              ? "bg-amber-50 text-amber-800"
                              : "bg-red-50 text-red-700"
                        }`}
                      >
                        {t.stock.statuses[
                          item.availabilityStatus as keyof typeof t.stock.statuses
                        ] || item.availabilityStatus}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-xs text-[#475569]">{t.stock.disclaimer}</p>
        </div>
      </section>

      {/* Mandatory Disclosure Banner */}
      <section className="bg-[#f8fafc] py-10">
        <div className="mx-auto max-w-[1360px] px-4 sm:px-8">
          <div className="rounded-2xl border border-[#dbe4ee] bg-white p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="flex items-start gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-[#0b4f8a]">
                <ShieldAlert className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-serif text-2xl text-[#0e1c33]">
                  {t.home.mandatorySectionTitle}
                </h2>
                <p className="mt-1 text-sm text-[#475569] max-w-2xl">
                  {t.home.mandatorySectionSubtitle}
                </p>
              </div>
            </div>
            <Link
              href="/mandatory-disclosures"
              className="shrink-0 rounded-xl border border-[#0b4f8a] px-5 py-2.5 text-sm font-semibold text-[#0b4f8a] hover:bg-blue-50 transition-colors"
            >
              {t.cta.viewDisclosures}
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
