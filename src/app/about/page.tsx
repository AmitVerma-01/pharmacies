import type { Metadata } from "next";
import { ShieldCheck } from "lucide-react";
import { ABOUT_VALUES } from "@/data/medivanta";
import { SubpageHero } from "@/components/SubpageHero";
import { PillButton } from "@/components/PillButton";
import { Reveal } from "@/components/MotionProvider";

export const metadata: Metadata = {
  title: "About — Medivanta Pharmacy",
  description: "A neighbourhood pharmacy with people at heart.",
};

export default function AboutPage() {
  return (
    <>
      <SubpageHero
        scriptSubtitle="about medivanta"
        title="A neighbourhood pharmacy with people at heart."
        description="Four local stores built around clear communication, careful medicine handling, and personal pharmacist support."
        primaryCta={{ label: "Find a Store", href: "/locations" }}
        secondaryCta={{ label: "Contact Us", href: "/contact" }}
      />

      {/* Our Story */}
      <section className="py-14 sm:py-20 bg-white">
        <div className="mx-auto max-w-[1380px] px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <Reveal className="lg:col-span-6">
            <p className="font-script text-[26px] text-[#e4682c] leading-none">
              our story
            </p>
            <h2 className="mt-2 font-serif text-[38px] sm:text-[48px] leading-[1.05] tracking-[-0.02em] text-[#0e1c33]">
              Care should feel personal.
            </h2>
            <p className="mt-4 text-[15px] sm:text-[16px] leading-[1.65] text-[#5a6a80]">
              Medivanta started with a simple idea: a pharmacy visit shouldn’t
              feel rushed or confusing. Whether you are picking up a regular
              refill, checking a child’s dosage, or choosing daily wellness
              essentials, our teams take the time to listen and explain clearly.
            </p>
            <p className="mt-4 text-[15px] sm:text-[16px] leading-[1.65] text-[#5a6a80]">
              Across Austin, Denver, Portland, and Nashville, every store
              follows the same careful sourcing, cold-chain, and pharmacist
              guidance standards.
            </p>
          </Reveal>

          <Reveal delay={0.1} className="lg:col-span-6">
            <div className="overflow-hidden rounded-3xl border border-[#dae3ee]">
              <img
                src="/images/pharmacy-aisle.jpg"
                alt="Bright modern Medivanta pharmacy interior"
                loading="lazy"
                className="h-[360px] sm:h-[420px] w-full object-cover"
              />
            </div>
          </Reveal>
        </div>
      </section>

      {/* Our Promise */}
      <section className="py-12 sm:py-16 bg-white">
        <div className="mx-auto max-w-[1380px] px-5 sm:px-8">
          <Reveal className="rounded-3xl bg-[#ddeffc] p-8 sm:p-12 lg:p-16 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-6">
              <div className="overflow-hidden rounded-2xl">
                <img
                  src="/images/pharmacist-consult.jpg"
                  alt="Pharmacist consulting with a patient"
                  loading="lazy"
                  className="h-[300px] sm:h-[360px] w-full object-cover"
                />
              </div>
            </div>
            <div className="lg:col-span-6">
              <p className="font-script text-[26px] text-[#e4682c] leading-none">
                our promise
              </p>
              <h2 className="mt-2 font-serif text-[36px] sm:text-[44px] leading-[1.08] tracking-[-0.02em] text-[#0e1c33]">
                A consistent standard of care.
              </h2>
              <p className="mt-4 text-[15px] sm:text-[16px] leading-[1.65] text-[#5a6a80]">
                Every prescription is checked by a licensed pharmacist, every
                refrigerated product is stored within strict 2–8°C tolerances,
                and every question is answered with patience and respect.
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Our Values */}
      <section className="py-16 sm:py-20 bg-[#f3f7fb]">
        <div className="mx-auto max-w-[1380px] px-5 sm:px-8">
          <Reveal className="max-w-2xl mb-12">
            <p className="font-script text-[26px] text-[#e4682c] leading-none">
              our values
            </p>
            <h2 className="mt-2 font-serif text-[36px] sm:text-[48px] leading-[1.05] tracking-[-0.02em] text-[#0e1c33]">
              What guides every counter interaction.
            </h2>
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {ABOUT_VALUES.map((val, idx) => (
              <Reveal
                key={val.title}
                delay={(idx % 2) * 0.08}
                className="rounded-3xl bg-white p-7 sm:p-8 border border-[#dae3ee]/70"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#0b1f3f] text-white">
                  <ShieldCheck className="h-5 w-5" />
                </div>
                <h3 className="mt-5 font-serif text-[26px] text-[#0e1c33]">
                  {val.title}
                </h3>
                <p className="mt-2 text-[15px] leading-[1.6] text-[#5a6a80]">
                  {val.description}
                </p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Our Team & Come Say Hello */}
      <section className="py-16 sm:py-20 bg-white">
        <div className="mx-auto max-w-[1380px] px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <Reveal className="lg:col-span-6">
            <div className="overflow-hidden rounded-3xl border border-[#dae3ee]">
              <img
                src="/images/prescription-drugs.jpg"
                alt="Pharmacist preparing medicines on shelf"
                loading="lazy"
                className="h-[340px] sm:h-[400px] w-full object-cover"
              />
            </div>
          </Reveal>

          <Reveal delay={0.08} className="lg:col-span-6">
            <p className="font-script text-[26px] text-[#e4682c] leading-none">
              our team
            </p>
            <h2 className="mt-2 font-serif text-[36px] sm:text-[46px] leading-[1.08] tracking-[-0.02em] text-[#0e1c33]">
              Here when you need a helping hand.
            </h2>
            <p className="mt-4 text-[15px] sm:text-[16px] leading-[1.65] text-[#5a6a80]">
              Our pharmacists and care coordinators are ready to help you
              understand your medications, check product availability, or
              prepare your next pickup.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <PillButton href="/locations" variant="navy">
                Come Say Hello
              </PillButton>
              <PillButton href="/contact" variant="outline">
                Contact Our Team
              </PillButton>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
