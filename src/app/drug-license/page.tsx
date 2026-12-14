import type { Metadata } from "next";
import { ShieldCheck } from "lucide-react";
import { DRUG_LICENSE_DETAILS, DRUG_LICENSE_STANDARDS } from "@/data/medivanta";
import { SubpageHero } from "@/components/SubpageHero";
import { Reveal } from "@/components/MotionProvider";

export const metadata: Metadata = {
  title: "Drug License — Medivanta Pharmacy",
  description: "Licensed care. Responsible service.",
};

export default function DrugLicensePage() {
  return (
    <>
      <SubpageHero
        scriptSubtitle="regulatory & licensing"
        title="Licensed care. Responsible service."
        description="Medivanta Pharmacy operates in accordance with applicable pharmacy licensing, dispensing, and storage regulations."
      />

      <section className="py-14 sm:py-20 bg-white">
        <div className="mx-auto max-w-[1000px] px-5 sm:px-8 space-y-12">
          <Reveal className="rounded-3xl border border-[#dae3ee] bg-white overflow-hidden">
            <div className="bg-[#f3f7fb] px-7 py-5 border-b border-[#dae3ee]">
              <h2 className="font-serif text-[28px] text-[#0e1c33]">
                Pharmacy Licence Details
              </h2>
            </div>
            <dl className="divide-y divide-[#dae3ee]">
              {DRUG_LICENSE_DETAILS.map((row) => (
                <div
                  key={row.label}
                  className="grid grid-cols-1 sm:grid-cols-3 gap-2 px-7 py-5"
                >
                  <dt className="text-[14px] font-medium text-[#5a6a80]">
                    {row.label}
                  </dt>
                  <dd className="sm:col-span-2 text-[15px] font-medium text-[#0e1c33]">
                    {row.value}
                  </dd>
                </div>
              ))}
            </dl>
          </Reveal>

          <Reveal
            delay={0.08}
            className="rounded-3xl bg-[#ddeffc] p-7 sm:p-10"
          >
            <p className="font-script text-[26px] text-[#e4682c] leading-none">
              our standards
            </p>
            <h2 className="mt-2 font-serif text-[32px] sm:text-[38px] leading-[1.1] text-[#0e1c33]">
              How we uphold safe dispensing.
            </h2>
            <ul className="mt-6 space-y-4">
              {DRUG_LICENSE_STANDARDS.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-3 text-[15px] leading-[1.6] text-[#0e1c33]"
                >
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#0b1f3f] text-white">
                    <ShieldCheck className="h-3.5 w-3.5" />
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </section>
    </>
  );
}
