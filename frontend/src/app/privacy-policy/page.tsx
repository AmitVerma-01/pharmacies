import type { Metadata } from "next";
import { PRIVACY_SECTIONS } from "@/data/medivanta";
import { SubpageHero } from "@/components/SubpageHero";
import { Reveal } from "@/components/MotionProvider";

export const metadata: Metadata = {
  title: "Privacy Policy — Medivanta Pharmacy",
  description: "Your privacy, handled with care.",
};

export default function PrivacyPolicyPage() {
  return (
    <>
      <SubpageHero
        scriptSubtitle="privacy policy"
        title="Your privacy, handled with care."
        description="Last updated: November 17, 2026"
      />

      <section className="py-14 sm:py-20 bg-white">
        <div className="mx-auto max-w-[920px] px-5 sm:px-8 space-y-5">
          {PRIVACY_SECTIONS.map((sec, idx) => (
            <Reveal
              key={sec.num}
              delay={idx * 0.03}
              className="rounded-2xl border border-[#dae3ee] bg-white p-7 sm:p-8"
            >
              <div className="flex items-baseline gap-4">
                <span className="font-serif text-[32px] leading-none text-[#e4682c]">
                  {sec.num}
                </span>
                <div>
                  <h2 className="font-serif text-[26px] sm:text-[30px] leading-[1.15] text-[#0e1c33]">
                    {sec.title}
                  </h2>
                  <p className="mt-2.5 text-[15px] leading-[1.65] text-[#5a6a80]">
                    {sec.body}
                  </p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </section>
    </>
  );
}
