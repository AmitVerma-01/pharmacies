import { Plus, Snowflake } from "lucide-react";
import { PillButton } from "@/components/PillButton";
import { Reveal } from "@/components/MotionProvider";

export function ColdChainSection() {
  return (
    <section className="w-full overflow-hidden">
      <div className="grid grid-cols-1 lg:grid-cols-2">
        {/* Left 50% Full-Bleed Photo + Floating Frosted Stat Cards */}
        <div className="relative min-h-[480px] sm:min-h-[600px] lg:min-h-[640px]">
          <img
            src="/images/cold-chain.jpg"
            alt="Refrigerated blue-capped medicine and vaccine vials"
            loading="lazy"
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#0b1f3f]/35 via-transparent to-transparent"
          />

          <div className="relative z-10 flex h-full flex-col justify-end p-5 sm:p-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-xl">
              <Reveal className="rounded-2xl bg-white/85 backdrop-blur-md p-5 shadow-md">
                <div className="font-serif text-[36px] sm:text-[42px] leading-none tracking-[-0.02em] text-[#0e1c33]">
                  2–8°C
                </div>
                <p className="mt-2 text-[13px] leading-[1.5] text-[#5a6a80]">
                  Typical storage range for many refrigerated medicines
                </p>
              </Reveal>

              <Reveal
                delay={0.08}
                className="rounded-2xl bg-white/85 backdrop-blur-md p-5 shadow-md"
              >
                <div className="font-serif text-[36px] sm:text-[42px] leading-none tracking-[-0.02em] text-[#0e1c33]">
                  1:1
                </div>
                <p className="mt-2 text-[13px] leading-[1.5] text-[#5a6a80]">
                  Pharmacist conversations about medicine use
                </p>
              </Reveal>
            </div>
          </div>
        </div>

        {/* Right 50% Sky-Blue Panel */}
        <div className="flex items-center justify-center bg-[#ddeffc] px-6 py-16 sm:px-12 sm:py-20 lg:px-16">
          <Reveal className="max-w-md text-center flex flex-col items-center">
            <div className="inline-flex items-center gap-2 rounded-full bg-white pl-1.5 pr-4 py-1 text-[13px] font-medium text-[#0e1c33] shadow-sm">
              <span
                aria-hidden="true"
                className="flex h-6 w-6 items-center justify-center rounded-full bg-[#0b1f3f] text-white"
              >
                <Plus className="h-3.5 w-3.5" />
              </span>
              <span>Cold chain &amp; pharmacist guidance</span>
            </div>

            <h2 className="mt-6 font-serif text-[38px] sm:text-[46px] lg:text-[52px] leading-[1.05] tracking-[-0.02em] text-[#0e1c33]">
              Care that goes beyond the counter.
            </h2>

            <div
              aria-hidden="true"
              className="mt-6 flex h-12 w-12 items-center justify-center rounded-full bg-white text-[#0b1f3f] shadow-sm"
            >
              <Snowflake className="h-5 w-5" />
            </div>

            <p className="mt-5 text-[15px] sm:text-[16px] leading-[1.6] text-[#5a6a80]">
              Temperature-sensitive products require appropriate storage and
              handling. Ask our pharmacist about storage requirements, medicine
              use, possible interactions, and when to contact your prescriber.
            </p>

            <div className="mt-7">
              <PillButton href="/contact" variant="navy">
                Ask a Pharmacist
              </PillButton>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
