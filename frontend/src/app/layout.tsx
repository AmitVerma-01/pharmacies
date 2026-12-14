import type { Metadata } from "next";
import {
  Instrument_Serif,
  Inter,
  Caveat,
  Noto_Sans_Devanagari,
} from "next/font/google";
import "./globals.css";
import { MotionProvider } from "@/components/MotionProvider";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { PublicOnly } from "@/components/PublicChrome";
import { fetchPublicPharmacyContext, resolveServerLocale } from "@/lib/api";

const instrumentSerif = Instrument_Serif({
  variable: "--font-instrument-serif",
  subsets: ["latin"],
  weight: ["400"],
  display: "swap",
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const caveat = Caveat({
  variable: "--font-caveat",
  subsets: ["latin"],
  weight: ["500", "600"],
  display: "swap",
});

const devanagari = Noto_Sans_Devanagari({
  variable: "--font-devanagari",
  subsets: ["devanagari"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  try {
    const ctx = await fetchPublicPharmacyContext();
    const title =
      ctx.settings?.seoTitle ||
      `${ctx.pharmacy.name} — UPFSDA Public Disclosure & Medicine Stock`;
    const description =
      ctx.settings?.seoDescription ||
      `Official drug licence, registered pharmacist, and weekly medicine stock disclosure for ${ctx.pharmacy.name}, ${ctx.pharmacy.city}, Uttar Pradesh.`;

    return {
      title,
      description,
      openGraph: {
        title,
        description,
        images: ["/images/og-image.png"],
        type: "website",
        locale: "en_IN",
      },
    };
  } catch {
    return {
      title: "Kodees Labs — UPFSDA Pharmacy Public Disclosure Platform",
      description:
        "Public drug licence, registered pharmacist, and weekly medicine stock disclosure platform for pharmacies in Uttar Pradesh.",
    };
  }
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  let ctx = null;
  let locale: "en" | "hi" = "en";
  try {
    ctx = await fetchPublicPharmacyContext();
    locale = await resolveServerLocale(ctx.settings?.defaultLanguage || "en");
  } catch {
    locale = await resolveServerLocale("en");
  }

  return (
    <html
      lang={locale}
      className={`${instrumentSerif.variable} ${inter.variable} ${caveat.variable} ${devanagari.variable} h-full`}
    >
      <body className="min-h-full flex flex-col bg-white text-[#0e1c33]">
        <MotionProvider>
          <PublicOnly>{ctx && <Navbar context={ctx} locale={locale} />}</PublicOnly>
          <main className="flex-1">{children}</main>
          <PublicOnly>
            <Footer locale={locale} pharmacy={ctx?.pharmacy} />
          </PublicOnly>
        </MotionProvider>
      </body>
    </html>
  );
}
