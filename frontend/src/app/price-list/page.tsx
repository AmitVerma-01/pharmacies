import type { Metadata } from "next";
import { fetchPublicPharmacyContext, resolveServerLocale } from "@/lib/api";
import { getDict } from "@/lib/i18n";
import { SubpageHero } from "@/components/SubpageHero";
import { PriceListExplorer } from "@/components/PriceListExplorer";

export const metadata: Metadata = {
  title: "Medicine Price List (PTR / PTC / MRP) — UPFSDA Pharmacy",
};

export default async function PriceListPage() {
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
        badge="DPCO 2013 Price Transparency"
        scriptSubtitle="ptr · ptc · mrp"
        title={t.priceList.title}
        description={`${pharmacyName} · ${t.priceList.subtitle}`}
      />
      <section className="py-10 sm:py-14 bg-white">
        <div className="mx-auto max-w-[1380px] px-5 sm:px-8">
          <PriceListExplorer
            pharmacySlug={ctx.pharmacy.slug}
            pharmacyName={pharmacyName}
            pharmacyType={ctx.pharmacy.pharmacyType}
            showPtrPtcPublicly={Boolean(ctx.settings?.showPtrPtcPublicly)}
            locale={locale}
          />
        </div>
      </section>
    </>
  );
}
