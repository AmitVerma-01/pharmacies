"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Building2, Globe, Menu, ShieldCheck, Store, X } from "lucide-react";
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

  const { pharmacy, settings, allPharmacies } = context;
  const showPriceList =
    pharmacy.pharmacyType === "HOSPITAL" || Boolean(settings?.showPtrPtcPublicly);

  const navLinks = [
    { href: "/", label: t.nav.home },
    { href: "/drug-license", label: t.nav.drugLicence },
    { href: "/pharmacists", label: t.nav.pharmacists },
    { href: "/medicine-stock", label: t.nav.medicineStock },
    ...(showPriceList
      ? [{ href: "/price-list", label: t.nav.priceList }]
      : []),
    { href: "/mandatory-disclosures", label: t.nav.disclosures },
    { href: "/contact", label: t.nav.contact },
  ];

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  const switchLanguage = (nextLang: Locale) => {
    document.cookie = `upfsda_lang=${nextLang}; path=/; max-age=31536000; samesite=lax`;
    router.refresh();
  };

  const switchPharmacy = (slug: string) => {
    document.cookie = `active_pharmacy=${encodeURIComponent(slug)}; path=/; max-age=2592000; samesite=lax`;
    router.refresh();
  };

  const displayName =
    locale === "hi" && pharmacy.nameHi ? pharmacy.nameHi : pharmacy.name;

  return (
    <header className="no-print sticky top-0 z-50 w-full bg-white border-b border-[#dbe4ee]">
      {/* Top Utility Bar: Tenant Switcher, Language Switcher, Admin Portals */}
      <div className="bg-[#0b1f3f] text-white text-xs">
        <div className="mx-auto flex max-w-[1360px] flex-wrap items-center justify-between gap-2 px-4 sm:px-8 py-2">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="inline-flex items-center gap-1.5 text-emerald-300 font-medium">
              {pharmacy.pharmacyType === "HOSPITAL" ? (
                <Building2 className="h-3.5 w-3.5" />
              ) : (
                <Store className="h-3.5 w-3.5" />
              )}
              {pharmacy.pharmacyType === "HOSPITAL"
                ? t.hospitalBadge
                : t.retailBadge}
            </span>
            <span className="text-slate-400 hidden sm:inline">|</span>
            <label htmlFor="pharmacy-switcher" className="sr-only">
              Select Pharmacy Website
            </label>
            <select
              id="pharmacy-switcher"
              value={pharmacy.slug}
              onChange={(e) => switchPharmacy(e.target.value)}
              className="rounded bg-[#162f59] border border-slate-600 px-2 py-1 text-xs text-white focus:outline-none focus:ring-1 focus:ring-emerald-400"
            >
              {allPharmacies.map((p) => (
                <option key={p.id} value={p.slug}>
                  {p.name} ({p.city} — {p.pharmacyType})
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-3">
            <div className="inline-flex items-center rounded border border-slate-600 overflow-hidden">
              <button
                type="button"
                onClick={() => switchLanguage("en")}
                className={cn(
                  "px-2 py-0.5 text-xs font-medium transition-colors",
                  locale === "en"
                    ? "bg-[#0f766e] text-white"
                    : "bg-transparent text-slate-200 hover:bg-slate-800"
                )}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => switchLanguage("hi")}
                className={cn(
                  "px-2 py-0.5 text-xs font-medium transition-colors",
                  locale === "hi"
                    ? "bg-[#0f766e] text-white"
                    : "bg-transparent text-slate-200 hover:bg-slate-800"
                )}
              >
                हिन्दी
              </button>
            </div>

            <Link
              href="/admin"
              className="text-slate-200 hover:text-emerald-300 transition-colors font-medium"
            >
              {t.nav.adminPortal}
            </Link>
            <span className="text-slate-500">·</span>
            <Link
              href="/super-admin"
              className="text-slate-200 hover:text-emerald-300 transition-colors font-medium"
            >
              {t.nav.superAdmin}
            </Link>
          </div>
        </div>
      </div>

      {/* Main Navigation Bar */}
      <div className="mx-auto flex h-[72px] max-w-[1360px] items-center justify-between px-4 sm:px-8">
        <Link href="/" className="flex items-center gap-3 min-w-0">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0f766e] text-white font-semibold">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <p className="truncate font-serif text-lg sm:text-xl font-medium text-[#0e1c33] leading-tight">
              {displayName}
            </p>
            <p className="truncate text-[11px] text-[#475569]">
              {pharmacy.city}, {pharmacy.state} · {t.brandTagline}
            </p>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-5"
        >
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "text-[13.5px] font-medium transition-colors whitespace-nowrap",
                isActive(link.href)
                  ? "text-[#0f766e] underline underline-offset-8 decoration-2"
                  : "text-[#0e1c33] hover:text-[#0f766e]"
              )}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Mobile Hamburger */}
        <button
          type="button"
          onClick={() => setDrawerOpen((p) => !p)}
          aria-expanded={drawerOpen}
          aria-label={drawerOpen ? "Close menu" : "Open menu"}
          className="lg:hidden flex h-10 w-10 items-center justify-center rounded-lg border border-[#dbe4ee] text-[#0e1c33] hover:bg-slate-50"
        >
          {drawerOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {drawerOpen && (
        <nav
          aria-label="Mobile navigation"
          className="lg:hidden border-t border-[#dbe4ee] bg-white px-4 py-4 shadow-md"
        >
          <ul className="space-y-1">
            {navLinks.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  onClick={() => setDrawerOpen(false)}
                  className={cn(
                    "block rounded-lg px-3 py-2.5 text-sm font-medium",
                    isActive(link.href)
                      ? "bg-[#ecfdf5] text-[#0f766e]"
                      : "text-[#0e1c33] hover:bg-slate-50"
                  )}
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-4 pt-3 border-t border-[#dbe4ee] flex items-center justify-between text-xs text-[#475569]">
            <span className="inline-flex items-center gap-1">
              <Globe className="h-3.5 w-3.5" />
              {locale === "hi" ? "भाषा: हिन्दी" : "Language: English"}
            </span>
            <Link
              href="/medicine-stock"
              onClick={() => setDrawerOpen(false)}
              className="rounded-lg bg-[#0f766e] px-3 py-1.5 font-medium text-white"
            >
              {t.nav.medicineStock}
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}
