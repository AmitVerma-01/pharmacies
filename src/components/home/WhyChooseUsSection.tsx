import { ShieldCheck } from "lucide-react";
import { WHY_CHOOSE_US } from "@/data/medivanta";
import { Reveal } from "@/components/MotionProvider";

export function WhyChooseUsSection() {
  return (
    <section className="py-20 sm:py-24 bg-[#f3f7fb]">
      <div className="mx-auto max-w-[1380px] px-5 sm:px-8">
        <Reveal className="max-w-2xl mb-12 sm:mb-14">
          <h2 className="font-serif text-[38px] sm:text-[46px] lg:text-[56px] leading-[1.05] tracking-[-0.02em] text-[#0e1c33]">
            The pharmacy your family can count on.
          </h2>
          <p className="mt-2 font-script text-[26px] sm:text-[30px] text-[#e4682c] leading-none">
            people-first, always
          </p>
        </Reveal>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {WHY_CHOOSE_US.map((item, idx) => (
            <Reveal
              key={item.title}
              delay={(idx % 2) * 0.08}
              className="rounded-3xl bg-white p-7 sm:p-9 border border-[#dae3ee]/60"
            >
              <div
                aria-hidden="true"
                className="flex h-12 w-12 items-center justify-center rounded-full bg-[#0b1f3f] text-white"
              >
                <ShieldCheck className="h-5 w-5" />
              </div>
              <h3 className="mt-6 font-serif text-[26px] sm:text-[30px] leading-[1.15] tracking-[-0.01em] text-[#0e1c33]">
                {item.title}
              </h3>
              <p className="mt-2.5 text-[15px] leading-[1.6] text-[#5a6a80]">
                {item.description}
              </p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
