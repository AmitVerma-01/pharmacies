import Link from "next/link";
import { ChevronRight } from "lucide-react";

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
  title,
  description,
  primaryCta,
  secondaryCta,
}: SubpageHeroProps) {
  return (
    <section className="page-hero py-10 sm:py-12">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <nav
          aria-label="Breadcrumb"
          className="mb-3 flex items-center gap-1.5 text-[13px] font-medium text-[#5e6c84]"
        >
          <Link href="/" className="hover:text-[#1769aa] transition-colors">
            Home
          </Link>
          <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="text-[#172b4d] font-semibold">{title}</span>
        </nav>

        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            {badge && (
              <span className="mb-2.5 inline-flex items-center rounded-full bg-[#e8f1fa] px-3 py-1 text-[12px] font-semibold text-[#1769aa]">
                {badge}
              </span>
            )}
            <h1 className="text-[clamp(1.6rem,3.5vw,2.3rem)] font-bold leading-tight text-[#172b4d]">
              {title}
            </h1>
            <p className="mt-2 max-w-2xl text-[15px] sm:text-[16px] leading-relaxed text-[#5e6c84]">
              {description}
            </p>
          </div>

          {(primaryCta || secondaryCta) && (
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              {primaryCta && (
                <Link
                  href={primaryCta.href}
                  className="inline-flex items-center justify-center rounded-[10px] bg-[#1769aa] px-5 py-2.5 text-[14px] font-semibold text-white transition-colors hover:bg-[#105283]"
                >
                  {primaryCta.label}
                </Link>
              )}
              {secondaryCta && (
                <Link
                  href={secondaryCta.href}
                  className="inline-flex items-center justify-center rounded-[10px] border border-[#1769aa] bg-white px-5 py-2.5 text-[14px] font-semibold text-[#1769aa] transition-colors hover:bg-[#e8f1fa]"
                >
                  {secondaryCta.label}
                </Link>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
