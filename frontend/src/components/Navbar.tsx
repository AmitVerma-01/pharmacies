"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, Plus, X } from "lucide-react";
import type { PublicPharmacyPayload } from "@/lib/api";
import { getDict, type Locale } from "@/lib/i18n";
import { PillButton } from "@/components/PillButton";
import { cn } from "@/lib/utils";

interface NavbarProps {
  context: PublicPharmacyPayload;
  locale: Locale;
}

export function Navbar({ context, locale }: NavbarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [scrolled, setScrolled] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const t = getDict(locale);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const { pharmacy, settings } = context;
  const showPriceList =
    pharmacy.pharmacyType === "HOSPITAL" || Boolean(settings?.showPtrPtcPublicly);

  const navLinks = [
    { href: "/", label: t.nav.home },
    { href: "/drug-license", label: t.nav.drugLicence },
    { href: "/medicine-stock", label: t.nav.medicineStock },
    ...(showPriceList ? [{ href: "/price-list", label: t.nav.priceList }] : []),
    { href: "/mandatory-disclosures", label: t.nav.disclosures },
    { href: "/contact", label: t.nav.contact },
  ];

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  const switchLanguage = (nextLang: Locale) => {
    document.cookie = `upfsda_lang=${nextLang}; path=/; max-age=31536000; samesite=lax`;
    router.refresh();
  };

  const displayName =
    locale === "hi" && pharmacy.nameHi ? pharmacy.nameHi : pharmacy.name;

  return (
    <header
      className={cn(
        "no-print sticky top-0 z-50 w-full transition-colors duration-300",
        scrolled
          ? "bg-white/85 backdrop-blur-md border-b border-[#dae3ee]/70"
          : "bg-white border-b border-[#dae3ee]/60"
      )}
    >
      <div className="mx-auto flex h-[76px] max-w-[1380px] items-center justify-between gap-4 px-5 sm:px-8">
        <Link href="/" className="flex items-center gap-2.5 min-w-0 group">
          <span
            aria-hidden="true"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#0b1f3f] text-white transition-transform duration-200 group-hover:scale-105"
          >
            <Plus className="h-4 w-4 stroke-[2.2]" />
          </span>
          <div className="min-w-0">
            <span className="block truncate font-serif text-[22px] sm:text-[25px] leading-none text-[#0e1c33] tracking-[-0.02em]">
              {displayName}
            </span>
            <span className="block truncate text-[11px] text-[#5a6a80] mt-0.5">
              {pharmacy.city}, {pharmacy.state}
            </span>
          </div>
        </Link>

        {/* Desktop Full Nav */}
        {!scrolled && (
          <nav
            aria-label="Primary navigation"
            className="hidden xl:flex items-center gap-6"
          >
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "text-[13.5px] font-medium transition-colors hover:text-[#e4682c] whitespace-nowrap",
                  isActive(link.href) ? "text-[#e4682c]" : "text-[#0e1c33]"
                )}
              >
                {link.label}
              </Link>
            ))}
          </nav>
        )}

        {/* Right Controls: Language Switcher + CTA + Mobile Menu */}
        <div className="flex items-center gap-2.5 shrink-0">
          <div
            role="group"
            aria-label="Language switcher"
            className="inline-flex items-center rounded-full border border-[#dae3ee] bg-[#f3f7fb] p-0.5"
          >
            <button
              type="button"
              onClick={() => switchLanguage("en")}
              className={cn(
                "rounded-full px-2.5 py-1 text-[12px] font-medium transition-colors",
                locale === "en"
                  ? "bg-[#0b1f3f] text-white"
                  : "text-[#5a6a80] hover:text-[#0e1c33]"
              )}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => switchLanguage("hi")}
              className={cn(
                "rounded-full px-2.5 py-1 text-[12px] font-medium transition-colors",
                locale === "hi"
                  ? "bg-[#0b1f3f] text-white"
                  : "text-[#5a6a80] hover:text-[#0e1c33]"
              )}
            >
              हिन्दी
            </button>
          </div>

          {!scrolled && (
            <div className="hidden lg:flex items-center">
              <PillButton href="/medicine-stock" variant="navy">
                {locale === "hi" ? "स्टॉक देखें" : "Medicine Stock"}
              </PillButton>
            </div>
          )}

          <button
            type="button"
            onClick={() => setDrawerOpen((prev) => !prev)}
            aria-expanded={drawerOpen}
            aria-label={drawerOpen ? "Close navigation menu" : "Open navigation menu"}
            className={cn(
              "flex h-10 w-10 items-center justify-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0b1f3f]",
              scrolled ? "flex" : "xl:hidden",
              drawerOpen
                ? "bg-[#0b1f3f] text-white"
                : "bg-[#ddeffc] text-[#0b1f3f] hover:bg-[#a9d4f5]"
            )}
          >
            {drawerOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Frosted Slide-Down Drawer */}
      <AnimatePresence>
        {drawerOpen && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-x-0 top-full z-40 border-b border-[#dae3ee] bg-white/95 backdrop-blur-lg shadow-lg"
          >
            <nav
              aria-label="Mobile and scrolled navigation"
              className="mx-auto max-w-[1380px] px-5 sm:px-8 py-6"
            >
              <ul className="divide-y divide-[#dae3ee]">
                {navLinks.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      onClick={() => setDrawerOpen(false)}
                      className={cn(
                        "flex items-center justify-between py-3 text-[16px] font-medium transition-colors",
                        isActive(link.href)
                          ? "text-[#e4682c]"
                          : "text-[#0e1c33] hover:text-[#e4682c]"
                      )}
                    >
                      <span>{link.label}</span>
                      <span className="text-[12px] text-[#5a6a80]">→</span>
                    </Link>
                  </li>
                ))}
              </ul>
              <div className="mt-5 flex flex-wrap gap-3">
                <PillButton href="/medicine-stock" variant="navy">
                  {t.cta.viewStock}
                </PillButton>
                <PillButton href="/mandatory-disclosures" variant="outline">
                  {t.cta.viewDisclosures}
                </PillButton>
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
