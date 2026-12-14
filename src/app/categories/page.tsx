import type { Metadata } from "next";
import Link from "next/link";
import { Check, Plus } from "lucide-react";
import { CATEGORIES } from "@/data/medivanta";
import { SubpageHero } from "@/components/SubpageHero";
import { PillButton } from "@/components/PillButton";
import { Reveal } from "@/components/MotionProvider";

export const metadata: Metadata = {
  title: "Categories — Medivanta Pharmacy",
  description:
    "Everyday essentials, organised around your health and wellbeing.",
};

export default function CategoriesPage() {
  return (
    <>
      <SubpageHero
        scriptSubtitle="what we carry"
        title="Everyday essentials, organised around your health and wellbeing."
        description="Explore our pharmacy categories below. If you are looking for a specific medicine, strength, or wellness item, contact your nearest Medivanta store."
        primaryCta={{ label: "Contact a Store", href: "/contact" }}
        secondaryCta={{ label: "Find a Location", href: "/locations" }}
      />

      <section className="py-16 sm:py-20 bg-white">
        <div className="mx-auto max-w-[1380px] px-5 sm:px-8 space-y-10">
          {CATEGORIES.map((category, idx) => (
            <Reveal
              key={category.slug}
              className="grid grid-cols-1 lg:grid-cols-12 overflow-hidden rounded-3xl border border-[#dae3ee] bg-white"
            >
              <div
                className={`lg:col-span-5 relative min-h-[280px] sm:min-h-[340px] ${
                  idx % 2 === 1 ? "lg:order-2" : ""
                }`}
              >
                <img
                  src={category.image}
                  alt={category.title}
                  loading="lazy"
                  className="absolute inset-0 h-full w-full object-cover"
                />
              </div>

              <div
                style={{ backgroundColor: category.bgColor }}
                className={`lg:col-span-7 p-8 sm:p-10 lg:p-12 flex flex-col justify-between ${
                  idx % 2 === 1 ? "lg:order-1" : ""
                }`}
              >
                <div>
                  <h2 className="font-serif text-[32px] sm:text-[40px] leading-[1.1] tracking-[-0.015em] text-[#0e1c33]">
                    {category.title}
                  </h2>
                  <p className="mt-3 text-[15px] sm:text-[16px] leading-[1.6] text-[#5a6a80] max-w-xl">
                    {category.fullDescription}
                  </p>

                  <ul className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {category.items.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2.5 text-[14px] sm:text-[15px] text-[#0e1c33]"
                      >
                        <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white text-[#0b1f3f]">
                          <Check className="h-3 w-3 stroke-[2.5]" />
                        </span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>

                  {category.note && (
                    <p className="mt-5 rounded-xl bg-white/75 px-4 py-3 text-[13px] leading-[1.5] text-[#5a6a80]">
                      {category.note}
                    </p>
                  )}
                </div>

                <div className="mt-8 flex flex-wrap items-center gap-3">
                  <Link
                    href={`/categories/${category.slug}`}
                    className="group inline-flex items-center gap-3 rounded-full bg-[#0b1f3f] pl-5 pr-1.5 py-1.5 text-[14px] font-medium text-white hover:bg-[#1d3661] transition-colors"
                  >
                    <span>View Details</span>
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/15 transition-transform duration-200 group-hover:rotate-90">
                      <Plus className="h-4 w-4" />
                    </span>
                  </Link>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="py-12 sm:py-16 bg-white">
        <div className="mx-auto max-w-[1380px] px-5 sm:px-8">
          <Reveal className="grid grid-cols-1 lg:grid-cols-12 overflow-hidden rounded-3xl bg-[#f3f7fb] border border-[#dae3ee]">
            <div className="lg:col-span-7 p-8 sm:p-12 lg:p-16 flex flex-col justify-center">
              <p className="font-script text-[28px] text-[#e4682c] leading-none">
                we’re here to help
              </p>
              <h2 className="mt-3 font-serif text-[36px] sm:text-[46px] leading-[1.08] tracking-[-0.02em] text-[#0e1c33]">
                Looking for something specific?
              </h2>
              <p className="mt-4 text-[15px] sm:text-[16px] leading-[1.6] text-[#5a6a80] max-w-lg">
                Stock varies slightly by store. Call or message your nearest
                Medivanta pharmacy and our team will check availability for you.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <PillButton href="/contact" variant="navy">
                  Ask About Availability
                </PillButton>
                <PillButton href="/locations" variant="white">
                  View Stores
                </PillButton>
              </div>
            </div>

            <div className="lg:col-span-5 relative min-h-[280px] sm:min-h-[340px]">
              <img
                src="/images/categories-bottom.jpg"
                alt="Medivanta pharmacy care"
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover"
              />
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
