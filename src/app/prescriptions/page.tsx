import type { Metadata } from "next";
import { Check, ArrowRight } from "lucide-react";
import { PRESCRIPTION_STEPS, PRESCRIPTION_FAQS } from "@/data/medivanta";
import { SubpageHero } from "@/components/SubpageHero";
import { PillButton } from "@/components/PillButton";
import { FaqSection } from "@/components/FaqSection";
import { Reveal } from "@/components/MotionProvider";

export const metadata: Metadata = {
  title: "Prescriptions — Medivanta Pharmacy",
  description: "Skip the wait. Send it ahead.",
};

const CHECKLIST = [
  "Your full name and preferred Medivanta store location",
  "A clear, complete image or reference of a valid prescription",
  "Any relevant allergy or contact details for follow-up",
  "Whether you are requesting a new fill or an authorised refill",
];

export default function PrescriptionsPage() {
  return (
    <>
      <SubpageHero
        scriptSubtitle="prescriptions"
        title="Skip the wait. Send it ahead."
        description="Submit your prescription through our verified secure channel or coordinate directly with your nearest Medivanta pharmacy."
        primaryCta={{ label: "Find a Store", href: "/locations" }}
        secondaryCta={{ label: "Contact Us", href: "/contact" }}
      />

      {/* How It Works */}
      <section className="py-14 sm:py-20 bg-white">
        <div className="mx-auto max-w-[1380px] px-5 sm:px-8">
          <div className="rounded-3xl bg-[#ddeffc] px-6 py-12 sm:px-10 sm:py-16">
            <Reveal className="max-w-2xl mb-10">
              <p className="font-script text-[28px] text-[#e4682c] leading-none">
                how it works
              </p>
              <h2 className="mt-2 font-serif text-[36px] sm:text-[48px] leading-[1.05] tracking-[-0.02em] text-[#0e1c33]">
                Four simple steps from request to collection.
              </h2>
            </Reveal>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {PRESCRIPTION_STEPS.map((item, idx) => (
                <Reveal
                  key={item.step}
                  delay={(idx % 2) * 0.08}
                  className="rounded-2xl bg-white p-7 sm:p-8"
                >
                  <div className="flex items-start justify-between">
                    <span className="font-serif text-[48px] leading-none text-[#e4682c]">
                      {item.step}
                    </span>
                    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#e2f0fb] font-serif text-[17px] font-medium text-[#0b1f3f]">
                      Rx
                    </span>
                  </div>
                  <h3 className="mt-7 font-serif text-[26px] text-[#0e1c33]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-[15px] leading-[1.6] text-[#5a6a80]">
                    {item.description}
                  </p>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Checklist & Transfer Block */}
      <section className="py-12 sm:py-16 bg-white">
        <div className="mx-auto max-w-[1380px] px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-2 gap-7">
          <Reveal className="rounded-3xl border border-[#dae3ee] bg-[#f3f7fb] p-8 sm:p-10">
            <p className="font-script text-[26px] text-[#e4682c] leading-none">
              quick checklist
            </p>
            <h2 className="mt-2 font-serif text-[32px] sm:text-[38px] leading-[1.1] text-[#0e1c33]">
              Before you get in touch.
            </h2>
            <ul className="mt-6 space-y-4">
              {CHECKLIST.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-3 text-[15px] leading-[1.6] text-[#0e1c33]"
                >
                  <span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#0b1f3f] text-white">
                    <Check className="h-3 w-3 stroke-[2.5]" />
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal
            delay={0.08}
            className="rounded-3xl bg-[#1d3661] text-white p-8 sm:p-10 flex flex-col justify-between"
          >
            <div>
              <p className="font-script text-[26px] text-[#e4682c] leading-none">
                prescription transfers
              </p>
              <h2 className="mt-2 font-serif text-[32px] sm:text-[38px] leading-[1.1] text-white">
                Moving your prescription to Medivanta?
              </h2>
              <p className="mt-4 text-[15px] sm:text-[16px] leading-[1.6] text-white/75">
                Our pharmacists can coordinate with your previous pharmacy where
                permitted by law. Contact your preferred Medivanta store with
                your current pharmacy details and prescription information.
              </p>
            </div>
            <div className="mt-8 flex flex-wrap gap-3">
              <PillButton href="/locations" variant="white">
                Choose a Store
              </PillButton>
              <a
                href="tel:+15125550147"
                className="inline-flex items-center gap-2 rounded-full border border-white/25 px-5 py-2.5 text-[14px] font-medium text-white hover:bg-white/10 transition-colors"
              >
                <span>Call +1 (512) 555-0147</span>
                <ArrowRight className="h-4 w-4" />
              </a>
            </div>
          </Reveal>
        </div>
      </section>

      <FaqSection
        title="Prescription questions."
        description="Have a specific question about your prescription or refill? Call your local Medivanta store directly."
        items={PRESCRIPTION_FAQS}
      />
    </>
  );
}
