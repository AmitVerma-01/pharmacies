import Link from "next/link";
import { Plus } from "lucide-react";
import { CATEGORIES } from "@/data/medivanta";
import { PillButton } from "@/components/PillButton";
import { Reveal } from "@/components/MotionProvider";

export function CategoriesSection() {
  return (
    <section className="py-16 sm:py-24 bg-white">
      <div className="mx-auto max-w-[1380px] px-5 sm:px-8">
        {/* Split 2-Column Section Header */}
        <Reveal className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end mb-12 sm:mb-14">
          <div className="lg:col-span-7">
            <h2 className="font-serif text-[38px] sm:text-[46px] lg:text-[56px] leading-[1.05] tracking-[-0.02em] text-[#0e1c33]">
              Not just a catalogue.
              <br />A commitment to care.
            </h2>
            <p className="mt-2 font-script text-[26px] sm:text-[30px] text-[#e4682c] leading-none">
              carefully organised for you
            </p>
          </div>

          <div className="lg:col-span-5 flex flex-col items-start lg:items-end lg:text-right">
            <p className="text-[15px] sm:text-[16px] leading-[1.6] text-[#5a6a80] max-w-md">
              Explore everyday pharmacy essentials across carefully organised
              categories. If you cannot find what you need, ask our team about
              availability.
            </p>
            <div className="mt-5">
              <PillButton href="/categories" variant="navy">
                Browse Categories
              </PillButton>
            </div>
          </div>
        </Reveal>

        {/* 2x4 Category Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {CATEGORIES.map((category, idx) => (
            <Reveal key={category.slug} delay={(idx % 2) * 0.08}>
              <Link
                href={`/categories/${category.slug}`}
                className="group flex flex-col overflow-hidden rounded-3xl border border-[#dae3ee] bg-white p-2.5 transition-shadow duration-300 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0b1f3f]"
              >
                <div className="aspect-[16/10] w-full overflow-hidden rounded-2xl">
                  <img
                    src={category.image}
                    alt={category.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                </div>

                <div
                  style={{ backgroundColor: category.bgColor }}
                  className="mt-2.5 flex flex-1 flex-col justify-between rounded-2xl p-6 sm:p-7"
                >
                  <div>
                    <h3 className="font-serif text-[26px] sm:text-[30px] leading-[1.15] tracking-[-0.01em] text-[#0e1c33]">
                      {category.title}
                    </h3>
                    <p className="mt-2 text-[15px] leading-[1.6] text-[#5a6a80]">
                      {category.shortDescription}
                    </p>
                  </div>

                  <div className="mt-6 flex items-center justify-between">
                    <span className="text-[14px] font-medium text-[#0e1c33]">
                      Explore category
                    </span>
                    <span
                      aria-hidden="true"
                      className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#0b1f3f] shadow-sm transition-transform duration-200 group-hover:rotate-90"
                    >
                      <Plus className="h-4 w-4 stroke-[2]" />
                    </span>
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
