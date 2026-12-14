import type { Metadata } from "next";
import { fetchPublicPharmacyContext, resolveServerLocale } from "@/lib/api";
import { StockExplorer } from "@/components/StockExplorer";

export const metadata: Metadata = {
  title: "Medicine Stock Disclosure — UPFSDA Pharmacy",
};

export default async function MedicineStockPage() {
  const ctx = await fetchPublicPharmacyContext();
  const locale = await resolveServerLocale(ctx.settings?.defaultLanguage || "en");

  return (
    <div className="mx-auto max-w-[1360px] px-4 sm:px-8 py-10 sm:py-14">
      <StockExplorer
        pharmacySlug={ctx.pharmacy.slug}
        pharmacyName={
          locale === "hi" && ctx.pharmacy.nameHi
            ? ctx.pharmacy.nameHi
            : ctx.pharmacy.name
        }
        locale={locale}
      />
    </div>
  );
}
