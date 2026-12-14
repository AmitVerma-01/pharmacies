import { Star, Heart } from "lucide-react";
import { TESTIMONIALS } from "@/data/medivanta";
import { Reveal } from "@/components/MotionProvider";

export function TestimonialsSection() {
  return (
    <section className="py-20 sm:py-24 bg-white">
      <div className="mx-auto max-w-[1380px] px-5 sm:px-8">
        <Reveal className="max-w-2xl mb-12 sm:mb-14">
          <h2 className="font-serif text-[38px] sm:text-[46px] lg:text-[56px] leading-[1.05] tracking-[-0.02em] text-[#0e1c33]">
            Neighbours first. Customers always.
          </h2>
          <p className="mt-2 font-script text-[26px] sm:text-[30px] text-[#e4682c] leading-none">
            kind words from our stores
          </p>
        </Reveal>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {TESTIMONIALS.map((item, idx) => (
            <Reveal
              key={item.author}
              delay={idx * 0.08}
              className="flex flex-col justify-between rounded-3xl border border-[#dae3ee] bg-white p-7 sm:p-8"
            >
              <div>
                <div className="flex items-center gap-1 text-[#e4682c]" aria-label="5 out of 5 stars">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className="h-4 w-4 stroke-[1.75]" />
                  ))}
                </div>

                <blockquote className="mt-6 font-serif text-[26px] sm:text-[28px] leading-[1.2] tracking-[-0.01em] text-[#0e1c33]">
                  {item.quote}
                </blockquote>
              </div>

              <div className="mt-8 pt-5 border-t border-[#dae3ee] flex items-center gap-3.5">
                <span
                  aria-hidden="true"
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#e2f0fb] text-[#0b1f3f]"
                >
                  <Heart className="h-4 w-4" />
                </span>
                <div>
                  <div className="text-[15px] font-medium text-[#0e1c33]">
                    {item.author}
                  </div>
                  <div className="text-[13px] text-[#5a6a80]">{item.role}</div>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
