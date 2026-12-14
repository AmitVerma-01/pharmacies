import { STATS } from "@/data/medivanta";
import { Reveal } from "@/components/MotionProvider";
import { cn } from "@/lib/utils";

export function StatsSection() {
  return (
    <section className="py-12 sm:py-16 bg-white">
      <div className="mx-auto max-w-[1380px] px-5 sm:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-stretch">
          {STATS.map((stat, idx) => (
            <Reveal
              key={stat.value}
              delay={idx * 0.08}
              className={cn(
                "flex flex-col justify-center rounded-2xl px-8 py-9 text-center md:text-left",
                stat.boxed
                  ? "bg-[#5a6a80] text-white"
                  : "bg-white text-[#0e1c33]"
              )}
            >
              <div
                className={cn(
                  "font-serif text-[48px] sm:text-[56px] lg:text-[64px] leading-none tracking-[-0.02em]",
                  stat.boxed
                    ? "text-white"
                    : stat.muted
                      ? "text-[#9aa7b8]"
                      : "text-[#0e1c33]"
                )}
              >
                {stat.value}
              </div>
              <p
                className={cn(
                  "mt-3 text-[15px] leading-[1.5]",
                  stat.boxed ? "text-white/90" : "text-[#5a6a80]"
                )}
              >
                {stat.label}
              </p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
