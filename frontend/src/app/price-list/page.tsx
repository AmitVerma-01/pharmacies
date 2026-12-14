import type { Metadata } from "next";
import { fetchPublicPharmacyContext, resolveServerLocale } from "@/lib/api";
import { PriceListExplorer } from "@/components/PriceListExplorer";

export const metadata: Metadata = {
  title: "Medicine Price List (PTR / PTC / MRP) — UPFSDA Pharmacy",
};

export default async function PriceListPage() {
  const ctx = await fetchPublicPharmacyContext();
  const locale = await resolveServerLocale(ctx.settings?.defaultLanguage || "en");

  return (
    <div className="mx-auto max-w-[1360px] px-4 sm:px-8 py-10 sm:py-14">
      <PriceListExplorer
        pharmacySlug={ctx.pharmacy.slug}
        pharmacyName={
          locale === "hi" && ctx.pharmacy.nameHi
            ? ctx.pharmacy.nameHi
            : ctx.pharmacy.name
        }
        pharmacyType={ctx.pharmacy.pharmacyType}
        showPtrPtcPublicly={Boolean(ctx.settings?.showPtrPtcPublicly)}
        locale={locale}
      />
    </div>
  );
}
