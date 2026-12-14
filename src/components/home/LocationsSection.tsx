import Link from "next/link";
import { MapPin, Clock } from "lucide-react";
import { LOCATIONS } from "@/data/medivanta";
import { PillButton } from "@/components/PillButton";
import { Reveal } from "@/components/MotionProvider";

export function LocationsSection() {
  return (
    <section className="py-20 sm:py-24 bg-white">
      <div className="mx-auto max-w-[1380px] px-5 sm:px-8">
        <Reveal className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end mb-12 sm:mb-14">
          <div className="lg:col-span-7">
            <h2 className="font-serif text-[38px] sm:text-[46px] lg:text-[56px] leading-[1.05] tracking-[-0.02em] text-[#0e1c33]">
              One of us is nearby.
            </h2>
            <p className="mt-2 font-script text-[26px] sm:text-[30px] text-[#e4682c] leading-none">
              four friendly stores
            </p>
          </div>

          <div className="lg:col-span-5 flex flex-col items-start lg:items-end lg:text-right">
            <p className="text-[15px] sm:text-[16px] leading-[1.6] text-[#5a6a80] max-w-md">
              Visit a Medivanta location, check the opening hours, or contact
              the store before travelling.
            </p>
            <div className="mt-5">
              <PillButton href="/locations" variant="navy">
                Explore All Locations
              </PillButton>
            </div>
          </div>
        </Reveal>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {LOCATIONS.map((loc, idx) => (
            <Reveal key={loc.id} delay={(idx % 2) * 0.08}>
              <Link
                href="/locations"
                className="group block overflow-hidden rounded-3xl border border-[#dae3ee] bg-white transition-shadow duration-300 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0b1f3f]"
              >
                <div className="relative h-[220px] sm:h-[250px] w-full overflow-hidden">
                  <img
                    src={loc.image}
                    alt={`${loc.city}, ${loc.state} skyline`}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                  <div className="absolute top-4 left-4 inline-flex items-center gap-2 rounded-full bg-white/95 px-3.5 py-1.5 text-[12px] font-medium text-[#0e1c33] shadow-sm">
                    <span className="h-2 w-2 rounded-full bg-emerald-500" />
                    <span>Open daily</span>
                  </div>
                </div>

                <div className="p-6 sm:p-7">
                  <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-[#e4682c]">
                    {loc.eyebrow}
                  </p>
                  <h3 className="mt-1.5 font-serif text-[32px] sm:text-[36px] leading-[1.1] tracking-[-0.01em] text-[#0e1c33]">
                    {loc.city}
                  </h3>

                  <div className="mt-4 space-y-2 text-[14px] sm:text-[15px] text-[#5a6a80]">
                    <p className="flex items-start gap-2.5">
                      <MapPin
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#0b1f3f]"
                        aria-hidden="true"
                      />
                      <span>{loc.address}</span>
                    </p>
                    <p className="flex items-center gap-2.5">
                      <Clock
                        className="h-4 w-4 shrink-0 text-[#0b1f3f]"
                        aria-hidden="true"
                      />
                      <span>{loc.hours}</span>
                    </p>
                  </div>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
