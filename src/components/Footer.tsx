import Link from "next/link";
import { LOCATIONS } from "@/data/medivanta";
import { BrandLogo } from "@/components/BrandLogo";
import { PillButton } from "@/components/PillButton";

const SOCIAL_LINKS = [
  {
    name: "Instagram",
    href: "https://instagram.com",
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
        <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
        <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
        <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
      </svg>
    ),
  },
  {
    name: "Facebook",
    href: "https://facebook.com",
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
        <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
      </svg>
    ),
  },
  {
    name: "X",
    href: "https://x.com",
    icon: (
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 4l11.733 16h4.267l-11.733 -16z" />
        <path d="M4 20l6.768 -6.768m2.46 -2.46l6.772 -6.772" />
      </svg>
    ),
  },
  {
    name: "TikTok",
    href: "https://tiktok.com",
    icon: (
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
        <path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5" />
      </svg>
    ),
  },
];

export function Footer() {
  return (
    <footer className="bg-[#0b1f3f] text-white pt-16 sm:pt-20 overflow-hidden">
      <div className="mx-auto max-w-[1380px] px-5 sm:px-8">
        {/* Top 4 Link Columns */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-10 pb-14 border-b border-white/15">
          <div>
            <h3 className="text-[13px] font-medium uppercase tracking-wider text-white/50 mb-4">
              Pages
            </h3>
            <ul className="space-y-2.5 text-[15px] text-white/70">
              <li>
                <Link href="/" className="hover:text-white transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/categories" className="hover:text-white transition-colors">
                  Categories
                </Link>
              </li>
              <li>
                <Link href="/locations" className="hover:text-white transition-colors">
                  Locations
                </Link>
              </li>
              <li>
                <Link href="/prescriptions" className="hover:text-white transition-colors">
                  Prescriptions
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-[13px] font-medium uppercase tracking-wider text-white/50 mb-4">
              Company
            </h3>
            <ul className="space-y-2.5 text-[15px] text-white/70">
              <li>
                <Link href="/about" className="hover:text-white transition-colors">
                  About
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-white transition-colors">
                  Contact
                </Link>
              </li>
              <li>
                <Link href="/drug-license" className="hover:text-white transition-colors">
                  Drug License
                </Link>
              </li>
              <li>
                <Link href="/privacy-policy" className="hover:text-white transition-colors">
                  Privacy Policy
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-[13px] font-medium uppercase tracking-wider text-white/50 mb-4">
              Visit
            </h3>
            <ul className="space-y-2.5 text-[15px] text-white/70">
              {LOCATIONS.map((loc) => (
                <li key={loc.id}>
                  <Link href="/locations" className="hover:text-white transition-colors">
                    {loc.city}, {loc.state}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-[13px] font-medium uppercase tracking-wider text-white/50 mb-4">
              Contact
            </h3>
            <ul className="space-y-2.5 text-[15px] text-white/70">
              <li>
                <a href="tel:+15125550147" className="hover:text-white transition-colors">
                  +1 (512) 555-0147
                </a>
              </li>
              <li>
                <a
                  href="mailto:hello@medivanta.example"
                  className="hover:text-white transition-colors"
                >
                  hello@medivanta.example
                </a>
              </li>
              <li>Daily, 8:00 AM–11:00 PM</li>
            </ul>
          </div>
        </div>

        {/* Middle White Callout Card */}
        <div className="my-12 rounded-2xl bg-white p-6 sm:p-8 md:p-10 text-[#0e1c33] flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div className="max-w-xl">
            <p className="font-script text-[26px] sm:text-[28px] text-[#e4682c] leading-none mb-2">
              We’re happy to help
            </p>
            <h4 className="font-serif text-[26px] sm:text-[32px] leading-[1.15] tracking-[-0.01em] text-[#0e1c33]">
              Need help before your visit?
            </h4>
            <p className="mt-2 text-[15px] leading-[1.6] text-[#5a6a80]">
              Call your nearest store to ask about product availability, prescription
              requests, or accessibility information.
            </p>
          </div>
          <div className="shrink-0">
            <PillButton href="/locations" variant="navy">
              Find a Store
            </PillButton>
          </div>
        </div>

        {/* Bottom Utility Bar */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 py-8 border-t border-white/15">
          <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-6">
            <BrandLogo variant="dark" />
            <p className="text-[13px] text-white/65">
              © 2026 Medivanta Pharmacy. All rights reserved.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6">
            <div className="flex items-center gap-2.5">
              {SOCIAL_LINKS.map((social) => (
                <a
                  key={social.name}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={social.name}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-white/20 text-white/80 hover:border-white hover:text-white transition-colors"
                >
                  {social.icon}
                </a>
              ))}
            </div>

            <div className="flex items-center gap-5 text-[13px] text-white/65">
              <Link href="/privacy-policy" className="hover:text-white transition-colors">
                Privacy Policy
              </Link>
              <Link href="/drug-license" className="hover:text-white transition-colors">
                Drug License
              </Link>
              <Link href="/contact" className="hover:text-white transition-colors">
                Contact
              </Link>
            </div>
          </div>
        </div>

        {/* Giant Low-Contrast Watermark */}
        <div
          aria-hidden="true"
          className="select-none pointer-events-none pt-2 pb-4 text-center overflow-hidden"
        >
          <span className="block font-sans font-bold uppercase tracking-[0.14em] text-[13vw] leading-[0.82] text-white/[0.045]">
            MEDIVANTA
          </span>
        </div>
      </div>
    </footer>
  );
}
