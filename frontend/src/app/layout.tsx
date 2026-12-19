import type { Metadata } from "next";
import { Inter, Noto_Sans_Devanagari } from "next/font/google";
import "./globals.css";
import { MotionProvider } from "@/components/MotionProvider";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { PublicOnly } from "@/components/PublicChrome";
import { fetchPublicPharmacyContext, resolveServerLocale } from "@/lib/api";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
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
      `${ctx.pharmacy.name} — License, Registered Pharmacists & Medicine Stock`;
    const description =
      ctx.settings?.seoDescription ||
      `Official pharmacy license details, registered pharmacist credentials, and medicine stock disclosure for ${ctx.pharmacy.name}, ${ctx.pharmacy.city}, Uttar Pradesh.`;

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
      title: "Pharmacy License & Registered Pharmacist Information",
      description:
        "Official pharmacy license details, registered pharmacist credentials, and medicine stock disclosure.",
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
    <html lang={locale} className={`${inter.variable} ${devanagari.variable} h-full`}>
      <body className="min-h-full flex flex-col bg-white text-[#172b4d]">
        <MotionProvider>
          <PublicOnly>{ctx && <Navbar context={ctx} locale={locale} />}</PublicOnly>
          <main className="flex-1">{children}</main>
          <PublicOnly>
            <Footer locale={locale} pharmacy={ctx?.pharmacy} licences={ctx?.licences} />
          </PublicOnly>
        </MotionProvider>
      </body>
    </html>
  );
}
