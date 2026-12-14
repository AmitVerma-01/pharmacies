import type { Metadata } from "next";
import { fetchPublicPharmacyContext, resolveServerLocale } from "@/lib/api";
import { getDict } from "@/lib/i18n";
import { SubpageHero } from "@/components/SubpageHero";
import { StockExplorer } from "@/components/StockExplorer";

export const metadata: Metadata = {
  title: "Medicine Stock Disclosure — UPFSDA Pharmacy",
};

export default async function MedicineStockPage() {
  const ctx = await fetchPublicPharmacyContext();
  const locale = await resolveServerLocale(ctx.settings?.defaultLanguage || "en");
  const t = getDict(locale);
  const pharmacyName =
    locale === "hi" && ctx.pharmacy.nameHi
      ? ctx.pharmacy.nameHi
      : ctx.pharmacy.name;

  return (
    <>
      <SubpageHero
        badge="Weekly Public Inventory"
        scriptSubtitle="medicine availability"
        title={t.stock.title}
        description={`${pharmacyName} · ${t.stock.subtitle}`}
      />
      <section className="py-10 sm:py-14 bg-white">
        <div className="mx-auto max-w-[1380px] px-5 sm:px-8">
          <StockExplorer
            pharmacySlug={ctx.pharmacy.slug}
            pharmacyName={pharmacyName}
            locale={locale}
          />
        </div>
      </section>
    </>
  );
}
