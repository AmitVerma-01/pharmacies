import type { Metadata } from "next";
import { MapPin, Clock, Phone } from "lucide-react";
import { LOCATIONS } from "@/data/medivanta";
import { SubpageHero } from "@/components/SubpageHero";
import { PillButton } from "@/components/PillButton";
import { Reveal } from "@/components/MotionProvider";

export const metadata: Metadata = {
  title: "Locations — Medivanta Pharmacy",
  description: "Four stores. One standard of care.",
};

export default function LocationsPage() {
  return (
    <>
      <SubpageHero
        scriptSubtitle="our stores"
        title="Four stores. One standard of care."
        description="Visit your nearest Medivanta pharmacy, check opening hours, or call ahead to confirm product availability."
      />

      <section className="py-14 sm:py-20 bg-white">
        <div className="mx-auto max-w-[1380px] px-5 sm:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-7">
            {LOCATIONS.map((loc, idx) => (
              <Reveal
                key={loc.id}
                delay={(idx % 2) * 0.08}
                className="overflow-hidden rounded-3xl border border-[#dae3ee] bg-white flex flex-col"
              >
                <div className="relative h-[240px] sm:h-[270px] w-full overflow-hidden">
                  <img
                    src={loc.image}
                    alt={`${loc.city}, ${loc.state}`}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute top-4 left-4 inline-flex items-center gap-2 rounded-full bg-white/95 px-3.5 py-1.5 text-[12px] font-medium text-[#0e1c33] shadow-sm">
                    <span className="h-2 w-2 rounded-full bg-emerald-500" />
                    <span>Open daily</span>
                  </div>
                </div>

                <div className="p-7 sm:p-8 flex-1 flex flex-col justify-between">
                  <div>
                    <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-[#e4682c]">
                      {loc.eyebrow}
                    </p>
                    <h2 className="mt-1.5 font-serif text-[34px] sm:text-[38px] leading-[1.1] tracking-[-0.01em] text-[#0e1c33]">
                      {loc.city}
                    </h2>

                    <div className="mt-5 space-y-3 text-[15px] text-[#5a6a80]">
                      <p className="flex items-start gap-2.5">
                        <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#0b1f3f]" />
                        <span>{loc.address}</span>
                      </p>
                      <p className="flex items-center gap-2.5">
                        <Clock className="h-4 w-4 shrink-0 text-[#0b1f3f]" />
                        <span>{loc.hours}</span>
                      </p>
                      <p className="flex items-center gap-2.5">
                        <Phone className="h-4 w-4 shrink-0 text-[#0b1f3f]" />
                        <a
                          href={`tel:${loc.phone.replace(/[^+\d]/g, "")}`}
                          className="hover:text-[#0e1c33] transition-colors"
                        >
                          {loc.phone}
                        </a>
                      </p>
                    </div>
                  </div>

                  <div className="mt-7 flex flex-wrap gap-3">
                    <a
                      href={loc.mapUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center rounded-full bg-[#0b1f3f] px-5 py-2.5 text-[14px] font-medium text-white hover:bg-[#1d3661] transition-colors"
                    >
                      Get Directions
                    </a>
                    <a
                      href={`tel:${loc.phone.replace(/[^+\d]/g, "")}`}
                      className="inline-flex items-center justify-center rounded-full border border-[#dae3ee] bg-white px-5 py-2.5 text-[14px] font-medium text-[#0e1c33] hover:border-[#0b1f3f] transition-colors"
                    >
                      Call Store
                    </a>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Plan Your Visit CTA */}
      <section className="py-12 sm:py-16 bg-white">
        <div className="mx-auto max-w-[1380px] px-5 sm:px-8">
          <Reveal className="rounded-3xl bg-[#ddeffc] p-8 sm:p-12 lg:p-14 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-8">
            <div className="max-w-xl">
              <p className="font-script text-[28px] text-[#e4682c] leading-none">
                plan your visit
              </p>
              <h2 className="mt-2 font-serif text-[36px] sm:text-[46px] leading-[1.08] tracking-[-0.02em] text-[#0e1c33]">
                Want to confirm stock before you travel?
              </h2>
              <p className="mt-3 text-[15px] sm:text-[16px] leading-[1.6] text-[#5a6a80]">
                Call your nearest store or send a general inquiry and our team
                will help you plan your visit.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <PillButton href="tel:+15125550147" variant="navy">
                Call Our Austin Store
              </PillButton>
              <PillButton href="/contact" variant="white">
                Contact Us
              </PillButton>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
