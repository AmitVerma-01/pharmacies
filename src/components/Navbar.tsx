"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, X } from "lucide-react";
import { NAV_LINKS } from "@/data/medivanta";
import { BrandLogo } from "@/components/BrandLogo";
import { PillButton } from "@/components/PillButton";
import { cn } from "@/lib/utils";

export function Navbar() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [drawerPath, setDrawerPath] = useState<string | null>(null);
  const drawerOpen = drawerPath === pathname;

  const setDrawerOpen = (open: boolean | ((prev: boolean) => boolean)) => {
    const next = typeof open === "function" ? open(drawerOpen) : open;
    setDrawerPath(next ? pathname : null);
  };

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 40);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  };

  return (
    <header
      className={cn(
        "sticky top-0 z-50 w-full transition-colors duration-300",
        scrolled
          ? "bg-white/85 backdrop-blur-md border-b border-[#dae3ee]/70"
          : "bg-white border-b border-[#dae3ee]/60"
      )}
    >
      <div className="mx-auto flex h-[76px] max-w-[1380px] items-center justify-between px-5 sm:px-8">
        <BrandLogo />

        {/* Desktop Full Nav (hidden when scrolled or on smaller screens) */}
        {!scrolled && (
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-7"
          >
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "text-[14px] font-medium transition-colors hover:text-[#e4682c]",
                  isActive(link.href) ? "text-[#e4682c]" : "text-[#0e1c33]"
                )}
              >
                {link.label}
              </Link>
            ))}
          </nav>
        )}

        {/* Desktop Right CTAs (shown when not scrolled) */}
        {!scrolled && (
          <div className="hidden lg:flex items-center gap-2.5">
            <PillButton href="/prescriptions" variant="outline">
              Send a Prescription
            </PillButton>
            <PillButton href="/categories" variant="navy">
              Order Online
            </PillButton>
          </div>
        )}

        {/* Hamburger / Drawer Toggle (shown on mobile OR when scrolled on desktop) */}
        <button
          type="button"
          onClick={() => setDrawerOpen((prev) => !prev)}
          aria-expanded={drawerOpen}
          aria-label={drawerOpen ? "Close navigation menu" : "Open navigation menu"}
          className={cn(
            "flex h-10 w-10 items-center justify-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0b1f3f]",
            scrolled ? "flex" : "lg:hidden",
            drawerOpen
              ? "bg-[#0b1f3f] text-white"
              : "bg-[#ddeffc] text-[#0b1f3f] hover:bg-[#a9d4f5]"
          )}
        >
          {drawerOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Frosted Slide-Down Drawer */}
      <AnimatePresence>
        {drawerOpen && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-x-0 top-[76px] z-40 border-b border-[#dae3ee] bg-white/95 backdrop-blur-lg shadow-lg"
          >
            <nav
              aria-label="Mobile and scrolled navigation"
              className="mx-auto max-w-[1380px] px-5 sm:px-8 py-6"
            >
              <ul className="divide-y divide-[#dae3ee]">
                {NAV_LINKS.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      onClick={() => setDrawerOpen(false)}
                      className={cn(
                        "block py-3.5 font-serif text-[28px] leading-tight transition-colors hover:text-[#e4682c]",
                        isActive(link.href) ? "text-[#e4682c]" : "text-[#0e1c33]"
                      )}
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
              <div className="mt-6 flex flex-wrap gap-3">
                <PillButton href="/prescriptions" variant="outline">
                  Send a Prescription
                </PillButton>
                <PillButton href="/categories" variant="navy">
                  Order Online
                </PillButton>
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
