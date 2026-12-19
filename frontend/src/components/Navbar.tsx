"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Menu, ShieldPlus, X } from "lucide-react";
import type { PublicPharmacyPayload } from "@/lib/api";
import { getDict, type Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";

interface NavbarProps {
  context: PublicPharmacyPayload;
  locale: Locale;
}

export function Navbar({ context, locale }: NavbarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const t = getDict(locale);

  const { pharmacy, settings } = context;
  const showPriceList =
    pharmacy.pharmacyType === "HOSPITAL" || Boolean(settings?.showPtrPtcPublicly);

  const navLinks = [
    { href: "/", label: locale === "hi" ? "होम" : "Home" },
    {
      href: "/drug-license",
      label: locale === "hi" ? "लाइसेंस विवरण" : "License Details",
    },
    {
      href: "/drug-license#pharmacists",
      label: locale === "hi" ? "पंजीकृत फार्मासिस्ट" : "Registered Pharmacists",
    },
    {
      href: "/medicine-stock",
      label: locale === "hi" ? "दवाएं" : "Medicines",
    },
    ...(showPriceList ? [{ href: "/price-list", label: t.nav.priceList }] : []),
    {
      href: "/contact",
      label: locale === "hi" ? "संपर्क" : "Contact",
    },
  ];

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    if (href.includes("#")) return false;
    return pathname.startsWith(href);
  };

  const switchLanguage = (nextLang: Locale) => {
    document.cookie = `upfsda_lang=${nextLang}; path=/; max-age=31536000; samesite=lax`;
    router.refresh();
  };

  const displayName =
    locale === "hi" && pharmacy.nameHi ? pharmacy.nameHi : pharmacy.name;

  return (
    <header className="no-print sticky top-0 z-50 w-full border-b border-[#e1e7ef] bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-[74px] max-w-[1280px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-3 min-w-0 group">
          {pharmacy.logoUrl ? (
            <img
              src={pharmacy.logoUrl}
              alt={displayName}
              className="h-11 w-11 shrink-0 rounded-[10px] border border-[#e1e7ef] object-cover"
            />
          ) : (
            <span
              aria-hidden="true"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[10px] bg-gradient-to-br from-[#1769aa] to-[#16865b] text-white shadow-sm transition-transform duration-200 group-hover:scale-[1.03]"
            >
              <ShieldPlus className="h-5 w-5" />
            </span>
          )}
          <div className="min-w-0">
            <span className="block truncate text-[16px] sm:text-[17px] font-bold leading-tight text-[#172b4d]">
              {displayName}
            </span>
            <span className="block truncate text-[12px] font-medium text-[#5e6c84]">
              {pharmacy.city}, {pharmacy.state}
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-1"
        >
          {navLinks.map((link) => {
            const active = isActive(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "rounded-[10px] px-3.5 py-2 text-[14px] transition-colors whitespace-nowrap",
                  active
                    ? "bg-[#e8f1fa] font-semibold text-[#1769aa]"
                    : "font-medium text-[#172b4d] hover:bg-[#f5f8fc] hover:text-[#1769aa]"
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Right Controls: Language Switcher + Mobile Menu */}
        <div className="flex items-center gap-2.5 shrink-0">
          <div
            role="group"
            aria-label="Language switcher"
            className="inline-flex items-center rounded-[10px] border border-[#e1e7ef] bg-[#f5f8fc] p-0.5"
          >
            <button
              type="button"
              onClick={() => switchLanguage("en")}
              className={cn(
                "rounded-[8px] px-2.5 py-1 text-[12px] font-semibold transition-colors",
                locale === "en"
                  ? "bg-[#1769aa] text-white"
                  : "text-[#5e6c84] hover:text-[#172b4d]"
              )}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => switchLanguage("hi")}
              className={cn(
                "rounded-[8px] px-2.5 py-1 text-[12px] font-semibold transition-colors",
                locale === "hi"
                  ? "bg-[#1769aa] text-white"
                  : "text-[#5e6c84] hover:text-[#172b4d]"
              )}
            >
              हिन्दी
            </button>
          </div>

          <button
            type="button"
            onClick={() => setDrawerOpen((prev) => !prev)}
            aria-expanded={drawerOpen}
            aria-label={drawerOpen ? "Close navigation menu" : "Open navigation menu"}
            className="flex h-10 w-10 items-center justify-center rounded-[10px] border border-[#e1e7ef] bg-[#f5f8fc] text-[#172b4d] transition-colors hover:bg-[#e8f1fa] hover:text-[#1769aa] lg:hidden"
          >
            {drawerOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Collapse Nav */}
      {drawerOpen && (
        <div className="border-t border-[#e1e7ef] bg-white lg:hidden">
          <nav
            aria-label="Mobile navigation"
            className="mx-auto max-w-[1280px] px-4 sm:px-6 py-4 space-y-1"
          >
            {navLinks.map((link) => {
              const active = isActive(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setDrawerOpen(false)}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "block rounded-[10px] px-3.5 py-2.5 text-[15px] transition-colors",
                    active
                      ? "bg-[#e8f1fa] font-semibold text-[#1769aa]"
                      : "font-medium text-[#172b4d] hover:bg-[#f5f8fc] hover:text-[#1769aa]"
                  )}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>
        </div>
      )}
    </header>
  );
}
