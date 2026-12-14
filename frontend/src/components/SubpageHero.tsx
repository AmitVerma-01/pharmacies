import { PillButton } from "@/components/PillButton";
import { Reveal } from "@/components/MotionProvider";

interface SubpageHeroProps {
  badge?: string;
  scriptSubtitle?: string;
  title: string;
  description: string;
  primaryCta?: { label: string; href: string };
  secondaryCta?: { label: string; href: string };
}

export function SubpageHero({
  badge,
  scriptSubtitle,
  title,
  description,
  primaryCta,
  secondaryCta,
}: SubpageHeroProps) {
  return (
    <section className="relative overflow-hidden py-20 sm:py-24 lg:py-28">
      <img
        src="/images/indian-hero-bg.jpg"
        alt=""
        aria-hidden="true"
        fetchPriority="high"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white/35 via-white/25 to-white"
      />

      <div className="relative z-10 mx-auto max-w-[960px] px-5 sm:px-8 text-center">
        <Reveal>
          {badge && (
            <div className="mb-5 inline-flex items-center gap-2 rounded-full bg-white/95 px-4 py-1.5 text-[13px] font-medium text-[#0e1c33] shadow-sm">
              <span className="h-2 w-2 rounded-full bg-[#e4682c]" />
              {badge}
            </div>
          )}

          {scriptSubtitle && (
            <p className="font-script text-[28px] sm:text-[32px] text-[#e4682c] leading-none mb-3">
              {scriptSubtitle}
            </p>
          )}

          <h1 className="font-serif text-[46px] sm:text-[64px] lg:text-[78px] leading-[1.02] tracking-[-0.025em] text-[#0e1c33]">
            {title}
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-[16px] sm:text-[18px] leading-[1.6] tracking-[-0.01em] text-[#5a6a80]">
            {description}
          </p>

          {(primaryCta || secondaryCta) && (
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              {primaryCta && (
                <PillButton href={primaryCta.href} variant="navy">
                  {primaryCta.label}
                </PillButton>
              )}
              {secondaryCta && (
                <PillButton href={secondaryCta.href} variant="white">
                  {secondaryCta.label}
                </PillButton>
              )}
            </div>
          )}
        </Reveal>
      </div>
    </section>
  );
}
