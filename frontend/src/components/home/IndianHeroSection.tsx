"use client";

import { motion } from "framer-motion";
import { MapPin, Navigation, Plus } from "lucide-react";
import { PillButton } from "@/components/PillButton";
import type { Locale } from "@/lib/i18n";

interface IndianHeroProps {
  pharmacyName: string;
  pharmacyTypeLabel: string;
  address: string;
  googleMapsUrl: string | null;
  viewStockLabel: string;
  directionsLabel: string;
  showPriceList: boolean;
  priceListLabel: string;
  locale: Locale;
}

const MARQUEE_CARDS = [
  { title: "Prescription & Generic Drugs", image: "/images/prescription-drugs.jpg", tilt: "-rotate-2" },
  { title: "Cold-Chain & Insulin Care", image: "/images/cold-chain.jpg", tilt: "rotate-1" },
  { title: "Registered Pharmacists", image: "/images/pharmacist-consult.jpg", tilt: "-rotate-1" },
  { title: "Diabetes & Cardiac Care", image: "/images/diabetes-care.jpg", tilt: "rotate-2" },
  { title: "Surgical & Hospital Supplies", image: "/images/surgical-equipment.jpg", tilt: "-rotate-2" },
  { title: "Maternal & Child Wellness", image: "/images/baby-mother.jpg", tilt: "rotate-1" },
];

export function IndianHeroSection({
  pharmacyName,
  pharmacyTypeLabel,
  address,
  googleMapsUrl,
  viewStockLabel,
  directionsLabel,
  showPriceList,
  priceListLabel,
  locale,
}: IndianHeroProps) {
  const marqueeItems = [...MARQUEE_CARDS, ...MARQUEE_CARDS];

  return (
    <section className="relative overflow-hidden pt-12 pb-14 sm:pt-16 sm:pb-20">
      {/* Sunlit Indian Apothecary Photographic Background */}
      <img
        src="/images/indian-hero-bg.jpg"
        alt=""
        aria-hidden="true"
        fetchPriority="high"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white/30 via-white/15 to-white"
      />

      <div className="relative z-10 mx-auto max-w-[1160px] px-5 sm:px-8 text-center">
        {/* Top Pill Badge */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="inline-flex items-center gap-2.5 rounded-full bg-white pl-2 pr-4 py-1.5 text-[13px] sm:text-[14px] font-medium text-[#0e1c33] shadow-sm"
        >
          <span
            aria-hidden="true"
            className="flex h-6 w-6 items-center justify-center rounded-full bg-[#0b1f3f] text-white"
          >
            <Plus className="h-3.5 w-3.5 stroke-[2.2]" />
          </span>
          <span>
            {locale === "hi"
              ? "UPFSDA सार्वजनिक प्रकटीकरण · बिना लॉगिन उपलब्ध"
              : "UPFSDA Public Disclosure · No Login Required"}
          </span>
        </motion.div>

        {/* Editorial Split H1 with Inline Pill Cutout */}
        <motion.h1
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
          className="mt-7 font-serif text-[42px] sm:text-[64px] lg:text-[80px] leading-[1.04] tracking-[-0.025em] text-[#0e1c33]"
        >
          <span className="inline-flex flex-wrap items-center justify-center gap-x-4 gap-y-2">
            <span>{pharmacyName}</span>
            <span className="inline-flex h-[40px] w-[88px] sm:h-[56px] sm:w-[120px] lg:h-[68px] lg:w-[150px] overflow-hidden rounded-full border-[3px] border-white shadow-md align-middle">
              <img
                src="/images/hero-pills.jpg"
                alt="Pharmacy capsules and medicines"
                className="h-full w-full object-cover"
              />
            </span>
          </span>
        </motion.h1>

        {/* Address Subcopy */}
        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto mt-5 max-w-[680px] inline-flex items-start justify-center gap-2 text-[15px] sm:text-[17px] leading-[1.6] tracking-[-0.01em] text-[#5a6a80]"
        >
          <MapPin className="h-5 w-5 shrink-0 text-[#e4682c] mt-0.5" />
          <span>{address}</span>
        </motion.p>

        {/* Dual Pill CTAs */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.24, ease: [0.22, 1, 0.36, 1] }}
          className="mt-8 flex flex-wrap items-center justify-center gap-3"
        >
          <PillButton href="/medicine-stock" variant="navy">
            {viewStockLabel}
          </PillButton>

          {showPriceList ? (
            <PillButton href="/price-list" variant="white">
              {priceListLabel}
            </PillButton>
          ) : (
            <PillButton href="/mandatory-disclosures" variant="white">
              {locale === "hi" ? "अनिवार्य सार्वजनिक जानकारी" : "Mandatory Disclosures"}
            </PillButton>
          )}
        </motion.div>

        {googleMapsUrl && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.32 }}
            className="mt-5"
          >
            <a
              href={googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 text-[13px] font-medium text-[#0b1f3f] hover:text-[#e4682c] transition-colors"
            >
              <Navigation className="h-4 w-4" />
              <span>{directionsLabel} →</span>
            </a>
          </motion.div>
        )}
      </div>

      {/* Continuous Horizontal Auto-Scrolling Marquee */}
      <div className="relative z-10 mt-12 sm:mt-16 overflow-hidden py-4">
        <div className="flex w-max gap-5 animate-marquee">
          {marqueeItems.map((card, idx) => (
            <div
              key={`${card.title}-${idx}`}
              className={`w-[230px] sm:w-[260px] shrink-0 overflow-hidden rounded-2xl bg-[#0b1f3f] p-2 shadow-lg transition-transform duration-300 hover:rotate-0 hover:-translate-y-1 ${card.tilt}`}
            >
              <div className="aspect-[4/3] w-full overflow-hidden rounded-xl bg-white/10">
                <img
                  src={card.image}
                  alt={card.title}
                  loading="eager"
                  className="h-full w-full object-cover"
                />
              </div>
              <p className="px-2 py-3 text-center text-[14px] font-medium text-white">
                {card.title}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
