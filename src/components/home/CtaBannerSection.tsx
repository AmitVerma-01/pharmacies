import { PillButton } from "@/components/PillButton";
import { Reveal } from "@/components/MotionProvider";

export function CtaBannerSection() {
  return (
    <section className="py-6 sm:py-10 bg-white">
      <div className="mx-auto max-w-[1380px] px-5 sm:px-8">
        <Reveal className="overflow-hidden rounded-3xl bg-[#1d3661] text-white grid grid-cols-1 lg:grid-cols-2">
          <div className="flex flex-col justify-center p-8 sm:p-12 lg:p-16">
            <p className="font-script text-[26px] sm:text-[30px] text-[#e4682c] leading-none">
              shop from home
            </p>
            <h2 className="mt-3 font-serif text-[38px] sm:text-[46px] lg:text-[56px] leading-[1.05] tracking-[-0.02em] text-white">
              Prefer convenience?
            </h2>
            <p className="mt-4 text-[15px] sm:text-[16px] leading-[1.6] text-white/75 max-w-md">
              Explore selected wellness and personal-care essentials online, or
              contact your nearest Medivanta store for availability.
            </p>
            <div className="mt-8">
              <PillButton href="/categories" variant="white">
                Shop Online
              </PillButton>
            </div>
          </div>

          <div className="relative min-h-[300px] sm:min-h-[380px] lg:min-h-[440px]">
            <img
              src="/images/cta-capsules.jpg"
              alt="Hands pouring probiotic capsules from an amber glass bottle"
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover"
            />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
