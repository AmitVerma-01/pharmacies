"use client";

import { motion } from "framer-motion";
import { Plus, Store } from "lucide-react";
import { HERO_MARQUEE_CARDS } from "@/data/medivanta";
import { PillButton } from "@/components/PillButton";

export function HeroSection() {
  const marqueeItems = [...HERO_MARQUEE_CARDS, ...HERO_MARQUEE_CARDS];

  return (
    <section className="relative overflow-hidden pt-12 pb-14 sm:pt-16 sm:pb-20">
      {/* Sky Cloud Photographic Background (LCP candidate) */}
      <img
        src="/images/hero-sky.jpg"
        alt=""
        aria-hidden="true"
        fetchPriority="high"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-white to-transparent"
      />

      <div className="relative z-10 mx-auto max-w-[1160px] px-5 sm:px-8 text-center">
        {/* Top Pill Badge */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="inline-flex items-center gap-2.5 rounded-full bg-white pl-2 pr-4 py-1.5 text-[14px] font-medium text-[#0e1c33] shadow-sm"
        >
          <span
            aria-hidden="true"
            className="flex h-6 w-6 items-center justify-center rounded-full bg-[#0b1f3f] text-white"
          >
            <Plus className="h-3.5 w-3.5 stroke-[2.2]" />
          </span>
          <span>Licensed pharmacists. Everyday care.</span>
        </motion.div>

        {/* Split H1 with Inline Pill Cutout */}
        <motion.h1
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
          className="mt-7 font-serif text-[48px] sm:text-[68px] lg:text-[88px] leading-[1.02] tracking-[-0.025em] text-[#0e1c33]"
        >
          <span className="inline-flex flex-wrap items-center justify-center gap-x-4 gap-y-2">
            <span>Your neighbourhood</span>
            <span className="inline-flex h-[44px] w-[96px] sm:h-[60px] sm:w-[130px] lg:h-[74px] lg:w-[162px] overflow-hidden rounded-full border-[3px] border-white shadow-md align-middle">
              <img
                src="/images/hero-pills.jpg"
                alt="Colorful capsules and pills"
                className="h-full w-full object-cover"
              />
            </span>
          </span>
          <span className="block mt-1">pharmacy, made easier.</span>
        </motion.h1>

        {/* Subcopy */}
        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto mt-6 max-w-[600px] text-[16px] sm:text-[18px] leading-[1.6] tracking-[-0.01em] text-[#5a6a80]"
        >
          Find trusted medicines, wellness essentials, and helpful pharmacist
          support—all in one place.
        </motion.p>

        {/* Dual Pill CTAs */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.24, ease: [0.22, 1, 0.36, 1] }}
          className="mt-8 flex flex-wrap items-center justify-center gap-3"
        >
          <PillButton href="/prescriptions" variant="navy">
            Send a Prescription
          </PillButton>
          <PillButton href="/locations" variant="white">
            Find a Store
          </PillButton>
        </motion.div>

        {/* Micro-caption */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.32 }}
          className="mt-5 inline-flex items-center justify-center gap-2 text-[13px] font-medium text-[#5a6a80]"
        >
          <Store className="h-4 w-4 text-[#0b1f3f]" aria-hidden="true" />
          <span>Walk in, call, or contact your nearest store.</span>
        </motion.p>
      </div>

      {/* Continuous Horizontal Auto-Scrolling Marquee of Tilted Cards */}
      <div className="relative z-10 mt-14 sm:mt-16 overflow-hidden py-4">
        <div className="flex w-max gap-5 animate-marquee">
          {marqueeItems.map((card, idx) => (
            <div
              key={`${card.title}-${idx}`}
              className={`w-[240px] sm:w-[270px] shrink-0 overflow-hidden rounded-2xl bg-[#0b1f3f] p-2 shadow-lg transition-transform duration-300 hover:rotate-0 hover:-translate-y-1 ${card.tilt}`}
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
