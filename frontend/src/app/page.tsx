import Link from "next/link";
import { CalendarClock, Clock, FileBadge2, Phone, ShieldAlert, UserCheck } from "lucide-react";
import { fetchPublicPharmacyContext, resolveServerLocale } from "@/lib/api";
import { getDict } from "@/lib/i18n";
import { formatIST } from "@/lib/time";
import { IndianHeroSection } from "@/components/home/IndianHeroSection";
import { PillButton } from "@/components/PillButton";
import { Reveal } from "@/components/MotionProvider";
import { FaqSection } from "@/components/FaqSection";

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

  const homeFaqs =
    locale === "hi"
      ? [
          {
            id: "faq-1",
            question: "क्या दवाओं का स्टॉक और लाइसेंस देखने के लिए लॉगिन आवश्यक है?",
            answer:
              "नहीं। सभी वैधानिक जानकारी, ड्रग लाइसेंस विवरण, फार्मासिस्ट जानकारी और साप्ताहिक दवा स्टॉक बिना किसी पंजीकरण के सार्वजनिक रूप से उपलब्ध है।",
          },
          {
            id: "faq-2",
            question: "स्टॉक की जानकारी कितनी बार अपडेट की जाती है?",
            answer:
              "फार्मेसी द्वारा साप्ताहिक रूप से स्टॉक स्नैपशॉट प्रकाशित किया जाता है और प्रकाशन समय (IST) पृष्ठ पर स्पष्ट रूप से दिखाया जाता है।",
          },
          {
            id: "faq-3",
            question: "क्या यह जानकारी वास्तविक समय (real-time) काउंटर स्टॉक दर्शाती है?",
            answer:
              "नहीं। प्रकाशित स्टॉक नवीनतम साप्ताहिक स्नैपशॉट पर आधारित है और काउंटर पर वास्तविक समय की उपलब्धता से भिन्न हो सकता है।",
          },
        ]
      : [
          {
            id: "faq-1",
            question: "Do visitors need to log in to view drug licences or medicine stock?",
            answer:
              "No. All statutory disclosures—including drug licence numbers, registered pharmacist details, licensed premises, and published medicine stock—are publicly accessible without registration.",
          },
          {
            id: "faq-2",
            question: "How often is the medicine stock list updated?",
            answer:
              "The pharmacy publishes a weekly inventory snapshot with exact Asia/Kolkata (IST) publication and review timestamps.",
          },
          {
            id: "faq-3",
            question: "Does the published stock reflect real-time counter availability?",
            answer:
              "Published stock represents the latest weekly snapshot uploaded by the pharmacy and may not reflect real-time counter availability.",
          },
        ];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schemaOrg) }}
      />

      <IndianHeroSection
        pharmacyName={displayName}
        pharmacyTypeLabel={
          pharmacy.pharmacyType === "HOSPITAL" ? t.hospitalBadge : t.retailBadge
        }
        address={displayAddress}
        googleMapsUrl={pharmacy.googleMapsUrl}
        viewStockLabel={t.cta.viewStock}
        directionsLabel={t.cta.getDirections}
        showPriceList={showPriceList}
        priceListLabel={t.cta.viewPriceList}
        locale={locale}
      />

      {/* Key Statutory Facts Strip */}
      <section className="py-10 sm:py-14 bg-white">
        <div className="mx-auto max-w-[1380px] px-5 sm:px-8">
          <Reveal className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <div className="rounded-3xl bg-[#f3f7fb] border border-[#dae3ee] p-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#0b1f3f] text-white">
                <Phone className="h-4 w-4" />
              </div>
              <p className="mt-4 text-[13px] text-[#5a6a80]">{t.home.contactNumber}</p>
              <p className="mt-1 font-serif text-[24px] text-[#0e1c33]">{pharmacy.phone}</p>
            </div>

            <div className="rounded-3xl bg-[#ddeffc] border border-[#dae3ee] p-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#0b1f3f] text-white">
                <Clock className="h-4 w-4" />
              </div>
              <p className="mt-4 text-[13px] text-[#5a6a80]">{t.home.openingHours}</p>
              <p className="mt-1 text-[16px] font-semibold text-[#0e1c33]">{displayHours}</p>
            </div>

            <div className="rounded-3xl bg-[#e1f4eb] border border-[#dae3ee] p-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#0b1f3f] text-white">
                <CalendarClock className="h-4 w-4" />
              </div>
              <p className="mt-4 text-[13px] text-[#5a6a80]">{t.home.latestStockDate}</p>
              <p className="mt-1 text-[15px] font-semibold text-[#0e1c33]">
                {formatIST(pharmacy.lastStockPublishedAt, locale)}
              </p>
            </div>

            <div className="rounded-3xl bg-[#ece7fa] border border-[#dae3ee] p-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#0b1f3f] text-white">
                <FileBadge2 className="h-4 w-4" />
              </div>
              <p className="mt-4 text-[13px] text-[#5a6a80]">{t.home.drugLicenceNumbers}</p>
              <p className="mt-1 text-[15px] font-semibold text-[#0e1c33]">
                {licences.length} Active · {pharmacists.length} Pharmacist(s)
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Licences & Pharmacists Two-Column Editorial Cards */}
      <section className="py-10 sm:py-14 bg-[#f3f7fb] border-y border-[#dae3ee]">
        <div className="mx-auto max-w-[1380px] px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-2 gap-8">
          <Reveal className="rounded-3xl bg-white border border-[#dae3ee] p-7 sm:p-9">
            <div className="flex items-end justify-between gap-3">
              <div>
                <p className="font-script text-[26px] text-[#e4682c] leading-none">
                  licensed care
                </p>
                <h2 className="mt-1 font-serif text-[32px] text-[#0e1c33]">
                  {t.home.drugLicenceNumbers}
                </h2>
              </div>
              <Link
                href="/drug-license"
                className="text-[13px] font-semibold text-[#0b1f3f] hover:text-[#e4682c]"
              >
                {locale === "hi" ? "सभी देखें →" : "View all →"}
              </Link>
            </div>

            <div className="mt-6 space-y-3">
              {licences.map((lic) => (
                <div
                  key={lic.id}
                  className="rounded-2xl border border-[#dae3ee] bg-[#f3f7fb] px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                >
                  <div>
                    <p className="text-[15px] font-semibold text-[#0e1c33]">
                      {lic.licenceNumber}
                    </p>
                    <p className="text-[13px] text-[#5a6a80]">{lic.formType}</p>
                  </div>
                  <span className="self-start sm:self-center rounded-full bg-[#e1f4eb] text-[#0e1c33] px-3 py-1 text-[11px] font-semibold">
                    {lic.status}
                  </span>
                </div>
              ))}
            </div>
          </Reveal>

          <Reveal delay={0.08} className="rounded-3xl bg-white border border-[#dae3ee] p-7 sm:p-9">
            <div className="flex items-end justify-between gap-3">
              <div>
                <p className="font-script text-[26px] text-[#e4682c] leading-none">
                  qualified staff
                </p>
                <h2 className="mt-1 font-serif text-[32px] text-[#0e1c33]">
                  {t.home.registeredPharmacists}
                </h2>
              </div>
              <Link
                href="/drug-license#pharmacists"
                className="text-[13px] font-semibold text-[#0b1f3f] hover:text-[#e4682c]"
              >
                {locale === "hi" ? "सभी देखें →" : "View all →"}
              </Link>
            </div>

            <div className="mt-6 space-y-3">
              {pharmacists.map((ph) => (
                <div
                  key={ph.id}
                  className="rounded-2xl border border-[#dae3ee] bg-[#f3f7fb] px-5 py-4 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#ddeffc] text-[#0b1f3f]">
                      <UserCheck className="h-4 w-4" />
                    </span>
                    <div>
                      <p className="text-[15px] font-semibold text-[#0e1c33]">
                        {locale === "hi" && ph.fullNameHi ? ph.fullNameHi : ph.fullName}
                      </p>
                      <p className="text-[13px] text-[#5a6a80]">
                        {ph.qualification} · {ph.designation}
                      </p>
                    </div>
                  </div>
                  <span className="rounded-full bg-white border border-[#dae3ee] px-3 py-1 text-[12px] font-mono font-semibold text-[#0b1f3f]">
                    {ph.registrationNumber}
                  </span>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* Quick Medicine Stock Preview */}
      <section className="py-14 sm:py-16 bg-white">
        <div className="mx-auto max-w-[1380px] px-5 sm:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="font-script text-[26px] text-[#e4682c] leading-none">
                weekly inventory
              </p>
              <h2 className="mt-1 font-serif text-[34px] sm:text-[42px] leading-[1.1] text-[#0e1c33]">
                {t.home.quickInventoryTitle}
              </h2>
              <p className="mt-2 text-[15px] text-[#5a6a80]">
                {t.home.quickInventorySubtitle} ({totalStockCount}{" "}
                {locale === "hi" ? "दवाएं सूचीबद्ध" : "medicines listed"})
              </p>
            </div>
            <PillButton href="/medicine-stock" variant="navy">
              {t.cta.viewStock}
            </PillButton>
          </div>

          <div className="mt-8 overflow-x-auto rounded-3xl border border-[#dae3ee] bg-white">
            <table className="w-full text-left text-[14px]">
              <thead className="bg-[#f3f7fb] border-b border-[#dae3ee] text-[12px] uppercase tracking-wider text-[#5a6a80]">
                <tr>
                  <th className="px-6 py-4 font-semibold">Medicine</th>
                  <th className="px-6 py-4 font-semibold">Generic / Salt</th>
                  <th className="px-6 py-4 font-semibold">Manufacturer</th>
                  <th className="px-6 py-4 font-semibold text-right">MRP (₹)</th>
                  <th className="px-6 py-4 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#dae3ee]">
                {stockPreview.map((item) => (
                  <tr key={item.id} className="hover:bg-[#f3f7fb]/60 transition-colors">
                    <td className="px-6 py-4 font-medium text-[#0e1c33]">
                      {item.medicineName}
                      <span className="block text-[12px] text-[#5a6a80] font-normal">
                        {item.strength}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-[#5a6a80]">{item.genericName}</td>
                    <td className="px-6 py-4 text-[#5a6a80]">{item.manufacturer}</td>
                    <td className="px-6 py-4 text-right font-semibold text-[#0e1c33]">
                      ₹{item.mrp.toFixed(2)}
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex rounded-full px-3 py-1 text-[12px] font-semibold ${
                          item.availabilityStatus === "IN_STOCK"
                            ? "bg-[#e1f4eb] text-[#0e1c33]"
                            : item.availabilityStatus === "LOW_STOCK"
                              ? "bg-[#fce7eb] text-[#9f1239]"
                              : "bg-red-100 text-red-800"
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
          <p className="mt-3 text-[13px] text-[#5a6a80]">{t.stock.disclaimer}</p>
        </div>
      </section>

      {/* Mandatory Disclosure Highlight Banner */}
      <section className="py-10 bg-white">
        <div className="mx-auto max-w-[1380px] px-5 sm:px-8">
          <Reveal className="rounded-3xl bg-[#ddeffc] p-8 sm:p-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#0b1f3f] text-white">
                <ShieldAlert className="h-5 w-5" />
              </div>
              <div>
                <p className="font-script text-[24px] text-[#e4682c] leading-none">
                  public transparency
                </p>
                <h2 className="mt-1 font-serif text-[30px] sm:text-[36px] leading-[1.1] text-[#0e1c33]">
                  {t.home.mandatorySectionTitle}
                </h2>
                <p className="mt-2 text-[15px] text-[#5a6a80] max-w-2xl">
                  {t.home.mandatorySectionSubtitle}
                </p>
              </div>
            </div>
            <PillButton href="/mandatory-disclosures" variant="navy">
              {t.cta.viewDisclosures}
            </PillButton>
          </Reveal>
        </div>
      </section>

      <FaqSection items={homeFaqs} />
    </>
  );
}
