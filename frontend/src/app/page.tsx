import Link from "next/link";
import {
  ArrowRight,
  Building2,
  Clock,
  Mail,
  MapPin,
  Navigation,
  Phone,
  Pill,
  ShieldCheck,
  UserCheck,
} from "lucide-react";
import { fetchPublicPharmacyContext, resolveServerLocale } from "@/lib/api";
import { DUMMY_MEDICINES } from "@/data/dummy-pharmacy";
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

  let stockPreview: Array<{
    id: string;
    medicineName: string;
    genericName: string;
    manufacturer: string;
    strength: string;
    quantity: number;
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
    } else {
      stockPreview = DUMMY_MEDICINES.slice(0, 6);
      totalStockCount = DUMMY_MEDICINES.length;
    }
  } catch {
    stockPreview = DUMMY_MEDICINES.slice(0, 6);
    totalStockCount = DUMMY_MEDICINES.length;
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

  const primaryLicence = licences[0];
  const lastUpdated =
    pharmacy.lastStockPublishedAt || pharmacy.lastInventoryReviewedAt || null;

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

      {/* 1. Hero Section */}
      <section className="hero-gradient py-12 sm:py-16 lg:py-[4.5rem] border-b border-[#e1e7ef]">
        <div className="relative z-10 mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            {/* Left Column */}
            <div className="lg:col-span-7 space-y-5">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#e1e7ef] bg-white px-3.5 py-1.5 text-[13px] font-semibold text-[#16865b] shadow-xs">
                <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{displayName}</span>
              </div>

              <h1 className="text-[clamp(1.9rem,4.2vw,3rem)] font-bold leading-[1.15] text-[#172b4d]">
                {locale === "hi"
                  ? `${displayName} लाइसेंस एवं पंजीकृत फार्मासिस्ट विवरण`
                  : `${displayName} License & Registered Pharmacist Information`}
              </h1>

              <p className="max-w-2xl text-[16px] sm:text-[17px] leading-relaxed text-[#5e6c84]">
                {locale === "hi"
                  ? `${displayName} के आधिकारिक फार्मेसी लाइसेंस विवरण, पंजीकृत फार्मासिस्ट प्रमाणपत्र और वैधानिक जानकारी देखें ताकि पारदर्शिता, विश्वास और सरकारी दिशानिर्देशों का अनुपालन सुनिश्चित हो सके।`
                  : `Explore the official pharmacy license details, registered pharmacist credentials, and regulatory information for ${displayName} to ensure transparency, trust, and compliance with applicable government guidelines.`}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  href="/drug-license"
                  className="inline-flex items-center justify-center rounded-[10px] bg-[#1769aa] px-5 py-3 text-[15px] font-semibold text-white transition-colors hover:bg-[#105283]"
                >
                  {locale === "hi" ? "लाइसेंस विवरण देखें" : "View License Details"}
                </Link>
                <Link
                  href="/drug-license#pharmacists"
                  className="inline-flex items-center justify-center rounded-[10px] border border-[#1769aa] bg-white px-5 py-3 text-[15px] font-semibold text-[#1769aa] transition-colors hover:bg-[#e8f1fa]"
                >
                  {locale === "hi" ? "फार्मासिस्ट विवरण देखें" : "View Pharmacist Details"}
                </Link>
              </div>

              <div className="flex items-center gap-2 pt-1 text-[13px] font-medium text-[#5e6c84]">
                <Clock className="h-4 w-4 text-[#1769aa]" aria-hidden="true" />
                <span>
                  {locale === "hi"
                    ? `अंतिम अपडेट: ${formatIST(lastUpdated, locale)}`
                    : `Information last updated on ${formatIST(lastUpdated, locale)}`}
                </span>
              </div>
            </div>

            {/* Right Column: Hero Summary Panel */}
            <div className="lg:col-span-5">
              <div className="overflow-hidden rounded-[20px] border border-[#e1e7ef] bg-white card-elevated">
                <div
                  aria-hidden="true"
                  className="h-1.5 w-full bg-gradient-to-r from-[#1769aa] to-[#16865b]"
                />
                <div className="p-6 sm:p-7">
                  <div className="flex flex-col items-center text-center">
                    {pharmacy.logoUrl ? (
                      <img
                        src={pharmacy.logoUrl}
                        alt={displayName}
                        className="h-24 w-24 rounded-2xl border border-[#e1e7ef] object-cover"
                      />
                    ) : (
                      <div className="flex h-24 w-24 items-center justify-center rounded-2xl bg-[#e8f1fa] text-[#1769aa]">
                        <ShieldCheck className="h-11 w-11" aria-hidden="true" />
                      </div>
                    )}
                    <h2 className="mt-4 text-[20px] font-bold text-[#172b4d]">
                      {displayName}
                    </h2>
                    <p className="mt-1 text-[13px] text-[#5e6c84]">
                      {pharmacy.city}, {pharmacy.state} — {pharmacy.pinCode}
                    </p>
                  </div>

                  <div className="mt-6 space-y-2.5">
                    <div className="flex items-center justify-between gap-3 rounded-[12px] bg-[#f5f8fc] px-4 py-3">
                      <span className="text-[13px] font-medium text-[#5e6c84]">
                        {locale === "hi" ? "लाइसेंस संख्या" : "License No."}
                      </span>
                      <span className="text-[14px] font-bold text-[#172b4d] tabular-nums">
                        {primaryLicence?.licenceNumber || "—"}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-3 rounded-[12px] bg-[#f5f8fc] px-4 py-3">
                      <span className="text-[13px] font-medium text-[#5e6c84]">
                        {locale === "hi" ? "वैधता" : "Validity"}
                      </span>
                      <span className="text-[14px] font-bold text-[#16865b]">
                        {primaryLicence?.validUntil
                          ? `${locale === "hi" ? "मान्य: " : "Valid until "}${primaryLicence.validUntil}`
                          : primaryLicence?.status || "Active"}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-3 rounded-[12px] bg-[#f5f8fc] px-4 py-3">
                      <span className="text-[13px] font-medium text-[#5e6c84]">
                        {locale === "hi"
                          ? "ड्यूटी पर पंजीकृत फार्मासिस्ट"
                          : "Registered pharmacists on duty"}
                      </span>
                      <span className="text-[15px] font-bold text-[#1769aa] tabular-nums">
                        {pharmacists.length}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Pharmacy License Details */}
      <section id="license" className="py-12 sm:py-16 bg-white">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <div className="mb-8">
            <h2 className="text-[clamp(1.5rem,3vw,2rem)] font-bold text-[#172b4d]">
              {locale === "hi" ? "फार्मेसी लाइसेंस विवरण" : "Pharmacy License Details"}
            </h2>
            <p className="mt-1.5 text-[15px] text-[#5e6c84]">
              {locale === "hi"
                ? "हमारे लाइसेंस प्राप्त परिसर के लिए आधिकारिक लाइसेंस जानकारी।"
                : "Official license information for our licensed premises."}
            </p>
          </div>

          {primaryLicence && (
            <div className="overflow-hidden rounded-[16px] border border-[#e1e7ef] bg-white card-elevated">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#e1e7ef] px-6 py-5">
                <div className="flex items-center gap-3.5">
                  <span className="flex h-[46px] w-[46px] shrink-0 items-center justify-center rounded-[12px] bg-[#e8f1fa] text-[#1769aa]">
                    <ShieldCheck className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <h3 className="text-[17px] font-bold text-[#172b4d]">
                      {locale === "hi" ? "प्राथमिक फार्मेसी लाइसेंस" : "Primary Pharmacy License"}
                    </h3>
                    <p className="text-[13.5px] font-medium text-[#5e6c84]">
                      License No. {primaryLicence.licenceNumber}
                    </p>
                  </div>
                </div>
                <span className="inline-flex items-center rounded-full bg-[#e6f4ee] px-3.5 py-1.5 text-[12.5px] font-semibold text-[#16865b]">
                  {primaryLicence.validUntil
                    ? `Valid until ${primaryLicence.validUntil}`
                    : primaryLicence.status}
                </span>
              </div>

              <dl className="grid grid-cols-1 md:grid-cols-2 gap-x-10 px-6 py-3 text-[14px]">
                <div className="flex flex-col sm:flex-row sm:justify-between gap-1 border-b border-dashed border-[#e1e7ef] py-3.5">
                  <dt className="font-medium text-[#5e6c84]">{t.licence.firmName}</dt>
                  <dd className="font-semibold text-[#172b4d] sm:text-right">
                    {primaryLicence.firmName}
                  </dd>
                </div>
                <div className="flex flex-col sm:flex-row sm:justify-between gap-1 border-b border-dashed border-[#e1e7ef] py-3.5">
                  <dt className="font-medium text-[#5e6c84]">{t.licence.licenceNumber}</dt>
                  <dd className="font-semibold text-[#172b4d] sm:text-right tabular-nums">
                    {primaryLicence.licenceNumber}
                  </dd>
                </div>
                <div className="flex flex-col sm:flex-row sm:justify-between gap-1 border-b border-dashed border-[#e1e7ef] py-3.5">
                  <dt className="font-medium text-[#5e6c84]">{t.licence.holderName}</dt>
                  <dd className="font-semibold text-[#172b4d] sm:text-right">
                    {primaryLicence.holderName}
                  </dd>
                </div>
                <div className="flex flex-col sm:flex-row sm:justify-between gap-1 border-b border-dashed border-[#e1e7ef] py-3.5">
                  <dt className="font-medium text-[#5e6c84]">{t.licence.formType}</dt>
                  <dd className="font-semibold text-[#172b4d] sm:text-right">
                    {primaryLicence.formType}
                  </dd>
                </div>
                <div className="flex flex-col sm:flex-row sm:justify-between gap-1 border-b border-dashed border-[#e1e7ef] py-3.5">
                  <dt className="font-medium text-[#5e6c84]">{t.licence.authority}</dt>
                  <dd className="font-semibold text-[#172b4d] sm:text-right">
                    {primaryLicence.issuingAuthority}
                  </dd>
                </div>
                <div className="flex flex-col sm:flex-row sm:justify-between gap-1 border-b border-dashed border-[#e1e7ef] py-3.5">
                  <dt className="font-medium text-[#5e6c84]">{t.licence.issueDate}</dt>
                  <dd className="font-semibold text-[#172b4d] sm:text-right">
                    {primaryLicence.issueDate}
                  </dd>
                </div>
                <div className="flex flex-col sm:flex-row sm:justify-between gap-1 border-b border-dashed border-[#e1e7ef] py-3.5 md:border-b-0">
                  <dt className="font-medium text-[#5e6c84]">{t.licence.premises}</dt>
                  <dd className="font-medium text-[#172b4d] sm:text-right max-w-md">
                    {primaryLicence.premisesAddress}
                  </dd>
                </div>
                <div className="flex flex-col sm:flex-row sm:justify-between gap-1 py-3.5">
                  <dt className="font-medium text-[#5e6c84]">{t.licence.validity}</dt>
                  <dd className="font-semibold text-[#16865b] sm:text-right">
                    {primaryLicence.validUntil || primaryLicence.status}
                  </dd>
                </div>
              </dl>
            </div>
          )}

          <div className="mt-5">
            <Link
              href="/drug-license"
              className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#1769aa] hover:text-[#105283] transition-colors"
            >
              <span>
                {locale === "hi"
                  ? `सभी ${licences.length} लाइसेंस रिकॉर्ड देखें`
                  : `View all ${licences.length} license record${licences.length === 1 ? "" : "s"}`}
              </span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* 3. Registered Pharmacists */}
      <section id="pharmacists" className="py-12 sm:py-16 bg-[#f5f8fc] border-y border-[#e1e7ef]">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <div className="mb-8">
            <h2 className="text-[clamp(1.5rem,3vw,2rem)] font-bold text-[#172b4d]">
              {locale === "hi"
                ? "हमारी फार्मेसी में नियुक्त पंजीकृत फार्मासिस्ट"
                : "Registered Pharmacists Appointed at Our Pharmacy"}
            </h2>
            <p className="mt-1.5 text-[15px] text-[#5e6c84]">
              {locale === "hi"
                ? "लाइसेंस प्राप्त परिसर में वर्तमान में नियुक्त फार्मासिस्ट।"
                : "Pharmacists currently appointed at the licensed premises."}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {pharmacists.map((ph) => {
              const phName =
                locale === "hi" && ph.fullNameHi ? ph.fullNameHi : ph.fullName;
              return (
                <article
                  key={ph.id}
                  className="overflow-hidden rounded-[16px] border border-[#e1e7ef] bg-white card-elevated transition-transform duration-200 hover:-translate-y-0.5"
                >
                  <div className="flex justify-center bg-gradient-to-br from-[#e8f1fa] to-[#e6f4ee] pt-7 pb-5">
                    {ph.photoUrl ? (
                      <img
                        src={ph.photoUrl}
                        alt={phName}
                        className="h-[120px] w-[120px] rounded-full border-4 border-white object-cover shadow-sm"
                      />
                    ) : (
                      <div className="flex h-[120px] w-[120px] items-center justify-center rounded-full border-4 border-white bg-white text-[#1769aa] shadow-sm">
                        <UserCheck className="h-12 w-12" aria-hidden="true" />
                      </div>
                    )}
                  </div>

                  <div className="p-6 text-center">
                    <h3 className="text-[18px] font-bold text-[#172b4d]">{phName}</h3>
                    <p className="mt-1 text-[14px] font-medium text-[#5e6c84]">
                      {ph.qualification}
                    </p>
                    <span className="mt-3 inline-flex items-center rounded-full bg-[#e6f4ee] px-3 py-1 text-[12px] font-semibold text-[#16865b]">
                      {ph.appointmentStatus || "Currently Appointed"}
                    </span>

                    <dl className="mt-5 text-left text-[13.5px]">
                      <div className="flex items-center justify-between gap-2 border-b border-dashed border-[#e1e7ef] py-2.5">
                        <dt className="text-[#5e6c84]">Registration No.</dt>
                        <dd className="font-semibold text-[#172b4d] tabular-nums">
                          {ph.registrationNumber}
                        </dd>
                      </div>
                      <div className="flex items-center justify-between gap-2 border-b border-dashed border-[#e1e7ef] py-2.5">
                        <dt className="text-[#5e6c84]">Authority</dt>
                        <dd className="font-medium text-[#172b4d] text-right">
                          {ph.registrationAuthority}
                        </dd>
                      </div>
                      <div className="flex items-center justify-between gap-2 pt-2.5">
                        <dt className="text-[#5e6c84]">Designation</dt>
                        <dd className="font-medium text-[#172b4d] text-right">
                          {ph.designation}
                        </dd>
                      </div>
                    </dl>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. Medicines Available Preview */}
      <section className="py-12 sm:py-16 bg-white">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-[clamp(1.5rem,3vw,2rem)] font-bold text-[#172b4d]">
                {t.home.quickInventoryTitle}
              </h2>
              <p className="mt-1.5 text-[15px] text-[#5e6c84]">
                {t.home.quickInventorySubtitle} ({totalStockCount}{" "}
                {locale === "hi" ? "दवाएं सूचीबद्ध" : "medicines listed"})
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <Link
                href="/medicine-stock"
                className="inline-flex items-center gap-2 rounded-[10px] bg-[#1769aa] px-4 py-2.5 text-[14px] font-semibold text-white transition-colors hover:bg-[#105283]"
              >
                <Pill className="h-4 w-4" aria-hidden="true" />
                <span>{t.cta.viewStock}</span>
              </Link>
              {showPriceList && (
                <Link
                  href="/price-list"
                  className="inline-flex items-center gap-2 rounded-[10px] border border-[#1769aa] bg-white px-4 py-2.5 text-[14px] font-semibold text-[#1769aa] transition-colors hover:bg-[#e8f1fa]"
                >
                  <span>{t.cta.viewPriceList}</span>
                </Link>
              )}
            </div>
          </div>

          <div className="overflow-hidden rounded-[16px] border border-[#e1e7ef] bg-white card-elevated">
            <div className="overflow-x-auto">
              <table className="medicine-list w-full text-left text-[14px]">
                <thead className="border-b border-[#e1e7ef] bg-[#f5f8fc] text-[12px] font-semibold uppercase tracking-wider text-[#5e6c84]">
                  <tr>
                    <th className="px-5 py-3.5">Medicine</th>
                    <th className="px-5 py-3.5">Generic / Salt</th>
                    <th className="px-5 py-3.5">Availability</th>
                    <th className="px-5 py-3.5 text-right">Quantity</th>
                    <th className="px-5 py-3.5 text-right">MRP (₹)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e1e7ef]">
                  {stockPreview.map((item) => (
                    <tr key={item.id} className="hover:bg-[#f5f8fc]/70 transition-colors">
                      <td data-label="Medicine" className="px-5 py-3.5 font-semibold text-[#172b4d]">
                        <div>
                          {item.medicineName}
                          <span className="block text-[12px] font-normal text-[#5e6c84]">
                            {item.strength} · {item.manufacturer}
                          </span>
                        </div>
                      </td>
                      <td data-label="Generic / Salt" className="px-5 py-3.5 text-[#5e6c84]">
                        {item.genericName}
                      </td>
                      <td data-label="Availability" className="px-5 py-3.5">
                        <span
                          className={`inline-flex rounded-full px-3 py-1 text-[12px] font-semibold ${
                            item.availabilityStatus === "IN_STOCK"
                              ? "bg-[#e3f4ea] text-[#17603a]"
                              : item.availabilityStatus === "LOW_STOCK"
                                ? "bg-[#fff3d6] text-[#7a5200]"
                                : "bg-[#fde8e8] text-[#9b1c1c]"
                          }`}
                        >
                          {t.stock.statuses[
                            item.availabilityStatus as keyof typeof t.stock.statuses
                          ] || item.availabilityStatus}
                        </span>
                      </td>
                      <td
                        data-label="Quantity"
                        className="px-5 py-3.5 text-right font-medium text-[#172b4d] tabular-nums"
                      >
                        {item.quantity}
                      </td>
                      <td
                        data-label="MRP (₹)"
                        className="px-5 py-3.5 text-right font-semibold text-[#172b4d] tabular-nums"
                      >
                        ₹{item.mrp.toFixed(2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <p className="mt-3 text-[13px] text-[#5e6c84]">{t.stock.disclaimer}</p>
        </div>
      </section>

      {/* 5. Contact Information */}
      <section id="contact" className="py-12 sm:py-16 bg-[#f5f8fc] border-t border-[#e1e7ef]">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <div className="mb-8">
            <h2 className="text-[clamp(1.5rem,3vw,2rem)] font-bold text-[#172b4d]">
              {locale === "hi" ? "संपर्क जानकारी" : "Contact Information"}
            </h2>
            <p className="mt-1.5 text-[15px] text-[#5e6c84]">
              {locale === "hi"
                ? "किसी भी पूछताछ या सत्यापन के लिए फार्मेसी से संपर्क करें या विजिट करें।"
                : "Visit or contact the pharmacy for any enquiry or verification."}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {/* Left Card: Pharmacy & Address */}
            <div className="rounded-[16px] border border-[#e1e7ef] bg-white p-6 sm:p-7 card-elevated space-y-5">
              <div className="flex items-start gap-3.5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] bg-[#e8f1fa] text-[#1769aa]">
                  <Building2 className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-[12.5px] font-medium text-[#5e6c84]">
                    {locale === "hi" ? "फार्मेसी" : "Pharmacy"}
                  </p>
                  <p className="text-[16px] font-bold text-[#172b4d]">{displayName}</p>
                </div>
              </div>

              <div className="flex items-start gap-3.5 border-t border-dashed border-[#e1e7ef] pt-4">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] bg-[#e8f1fa] text-[#1769aa]">
                  <MapPin className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-[12.5px] font-medium text-[#5e6c84]">
                    {locale === "hi" ? "लाइसेंस प्राप्त परिसर का पता" : "Licensed Premises Address"}
                  </p>
                  <p className="mt-0.5 text-[14.5px] leading-relaxed text-[#172b4d]">
                    {displayAddress}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-6 border-t border-dashed border-[#e1e7ef] pt-4 text-[14px]">
                <div className="flex items-center gap-2 text-[#172b4d]">
                  <Phone className="h-4 w-4 text-[#1769aa]" aria-hidden="true" />
                  <span className="font-semibold">{pharmacy.phone}</span>
                </div>
                <div className="flex items-center gap-2 text-[#172b4d]">
                  <Mail className="h-4 w-4 text-[#1769aa]" aria-hidden="true" />
                  <span className="font-medium">{pharmacy.email}</span>
                </div>
              </div>
            </div>

            {/* Right Card: Business Hours & Directions */}
            <div className="flex flex-col justify-between rounded-[16px] border border-[#e1e7ef] bg-white p-6 sm:p-7 card-elevated space-y-5">
              <div className="flex items-start gap-3.5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] bg-[#e6f4ee] text-[#16865b]">
                  <Clock className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-[12.5px] font-medium text-[#5e6c84]">
                    {locale === "hi" ? "कार्य समय" : "Business Hours"}
                  </p>
                  <p className="mt-0.5 text-[16px] font-bold text-[#172b4d]">
                    {displayHours}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 border-t border-dashed border-[#e1e7ef] pt-5">
                {pharmacy.googleMapsUrl && (
                  <a
                    href={pharmacy.googleMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-[10px] bg-[#1769aa] px-4 py-2.5 text-[14px] font-semibold text-white transition-colors hover:bg-[#105283]"
                  >
                    <Navigation className="h-4 w-4" aria-hidden="true" />
                    <span>{t.cta.getDirections}</span>
                  </a>
                )}
                <Link
                  href="/mandatory-disclosures"
                  className="inline-flex items-center gap-1.5 rounded-[10px] border border-[#e1e7ef] bg-[#f5f8fc] px-4 py-2.5 text-[14px] font-semibold text-[#172b4d] transition-colors hover:bg-[#e8f1fa] hover:text-[#1769aa]"
                >
                  <span>{t.cta.viewDisclosures}</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
