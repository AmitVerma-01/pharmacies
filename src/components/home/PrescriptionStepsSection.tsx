import { PRESCRIPTION_STEPS } from "@/data/medivanta";
import { PillButton } from "@/components/PillButton";
import { Reveal } from "@/components/MotionProvider";

export function PrescriptionStepsSection() {
  return (
    <section className="py-10 sm:py-16 bg-white">
      <div className="mx-auto max-w-[1380px] px-5 sm:px-8">
        <div className="rounded-3xl bg-[#ddeffc] px-6 py-12 sm:px-10 sm:py-16 lg:px-14 lg:py-20">
          <Reveal className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end mb-12">
            <div className="lg:col-span-7">
              <h2 className="font-serif text-[38px] sm:text-[46px] lg:text-[56px] leading-[1.05] tracking-[-0.02em] text-[#0e1c33]">
                Send it ahead. Pick it up ready.
              </h2>
              <p className="mt-2 font-script text-[26px] sm:text-[30px] text-[#e4682c] leading-none">
                four simple steps
              </p>
            </div>

            <div className="lg:col-span-5 flex flex-col items-start lg:items-end lg:text-right">
              <p className="text-[15px] sm:text-[16px] leading-[1.6] text-[#5a6a80] max-w-md">
                From your request to collection, our pharmacy team keeps you
                informed at every step.
              </p>
              <div className="mt-5">
                <PillButton href="/prescriptions" variant="navy">
                  Prescription Information
                </PillButton>
              </div>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {PRESCRIPTION_STEPS.map((item, idx) => (
              <Reveal
                key={item.step}
                delay={(idx % 2) * 0.08}
                className="rounded-2xl bg-white p-7 sm:p-8 flex flex-col justify-between"
              >
                <div className="flex items-start justify-between">
                  <span className="font-serif text-[48px] leading-none tracking-[-0.02em] text-[#e4682c]">
                    {item.step}
                  </span>
                  <span
                    aria-hidden="true"
                    className="flex h-10 w-10 items-center justify-center rounded-full bg-[#e2f0fb] font-serif text-[17px] font-medium text-[#0b1f3f]"
                  >
                    Rx
                  </span>
                </div>

                <div className="mt-8">
                  <h3 className="font-serif text-[26px] sm:text-[28px] leading-[1.15] tracking-[-0.01em] text-[#0e1c33]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-[15px] leading-[1.6] text-[#5a6a80]">
                    {item.description}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
