import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Check, Plus } from "lucide-react";
import { CATEGORIES } from "@/data/medivanta";
import { SubpageHero } from "@/components/SubpageHero";
import { PillButton } from "@/components/PillButton";
import { Reveal } from "@/components/MotionProvider";

export function generateStaticParams() {
  return CATEGORIES.map((category) => ({ slug: category.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const category = CATEGORIES.find((c) => c.slug === slug);
  if (!category) return { title: "Category — Medivanta Pharmacy" };

  return {
    title: `${category.title} — Medivanta Pharmacy`,
    description: category.shortDescription,
  };
}

export default async function CategoryDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const category = CATEGORIES.find((c) => c.slug === slug);

  if (!category) {
    notFound();
  }

  const otherCategories = CATEGORIES.filter((c) => c.slug !== slug).slice(
    0,
    4
  );

  return (
    <>
      <SubpageHero
        scriptSubtitle="category overview"
        title={category.title}
        description={category.shortDescription}
        primaryCta={{ label: "Contact a Store", href: "/contact" }}
        secondaryCta={{ label: "All Categories", href: "/categories" }}
      />

      {/* Split Feature Card */}
      <section className="py-14 sm:py-20 bg-white">
        <div className="mx-auto max-w-[1380px] px-5 sm:px-8">
          <Reveal className="grid grid-cols-1 lg:grid-cols-12 overflow-hidden rounded-3xl border border-[#dae3ee] bg-white">
            <div className="lg:col-span-6 relative min-h-[320px] sm:min-h-[420px]">
              <img
                src={category.image}
                alt={category.title}
                className="absolute inset-0 h-full w-full object-cover"
              />
            </div>

            <div
              style={{ backgroundColor: category.bgColor }}
              className="lg:col-span-6 p-8 sm:p-12 flex flex-col justify-between"
            >
              <div>
                <p className="font-script text-[26px] text-[#e4682c] leading-none">
                  what you’ll find
                </p>
                <h2 className="mt-2 font-serif text-[34px] sm:text-[42px] leading-[1.1] tracking-[-0.015em] text-[#0e1c33]">
                  Carefully selected for everyday confidence.
                </h2>
                <p className="mt-4 text-[15px] sm:text-[16px] leading-[1.6] text-[#5a6a80]">
                  {category.fullDescription}
                </p>

                <ul className="mt-6 space-y-3">
                  {category.items.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-3 text-[15px] text-[#0e1c33]"
                    >
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white text-[#0b1f3f]">
                        <Check className="h-3 w-3 stroke-[2.5]" />
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                {category.note && (
                  <p className="mt-6 rounded-xl bg-white/80 px-4 py-3 text-[13px] leading-[1.5] text-[#5a6a80]">
                    {category.note}
                  </p>
                )}
              </div>

              <div className="mt-8">
                <PillButton href="/contact" variant="navy">
                  Ask About Availability
                </PillButton>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Explore More Categories */}
      <section className="py-14 sm:py-20 bg-[#f3f7fb]">
        <div className="mx-auto max-w-[1380px] px-5 sm:px-8">
          <Reveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="font-script text-[26px] text-[#e4682c] leading-none">
                keep browsing
              </p>
              <h2 className="mt-2 font-serif text-[34px] sm:text-[44px] leading-[1.08] tracking-[-0.02em] text-[#0e1c33]">
                Explore more categories.
              </h2>
            </div>
            <PillButton href="/categories" variant="white">
              View All Categories
            </PillButton>
          </Reveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {otherCategories.map((item, idx) => (
              <Reveal key={item.slug} delay={idx * 0.06}>
                <Link
                  href={`/categories/${item.slug}`}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-[#dae3ee] bg-white p-2 hover:shadow-md transition-shadow"
                >
                  <div className="aspect-[4/3] w-full overflow-hidden rounded-xl">
                    <img
                      src={item.image}
                      alt={item.title}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div
                    style={{ backgroundColor: item.bgColor }}
                    className="mt-2 flex-1 rounded-xl p-4 flex items-center justify-between gap-2"
                  >
                    <h3 className="font-serif text-[22px] leading-tight text-[#0e1c33]">
                      {item.title}
                    </h3>
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-[#0b1f3f] transition-transform duration-200 group-hover:rotate-90">
                      <Plus className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
