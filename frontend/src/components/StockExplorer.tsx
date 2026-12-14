"use client";

import { useEffect, useState } from "react";
import { Download, Printer, Search } from "lucide-react";
import { getDict, type Locale } from "@/lib/i18n";
import { formatIST } from "@/lib/time";

interface StockItem {
  id: string;
  medicineName: string;
  brandName: string;
  genericName: string;
  saltComposition: string;
  manufacturer: string;
  strength: string;
  dosageForm: string;
  packSize: string;
  category: string;
  quantity: number;
  availabilityStatus: string;
  mrp: number;
  sellingPrice: number;
}

interface StockExplorerProps {
  pharmacySlug: string;
  pharmacyName: string;
  locale: Locale;
}

export function StockExplorer({
  pharmacySlug,
  pharmacyName,
  locale,
}: StockExplorerProps) {
  const t = getDict(locale);
  const [q, setQ] = useState("");
  const [category, setCategory] = useState("");
  const [status, setStatus] = useState("");
  const [sort, setSort] = useState("name_asc");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [items, setItems] = useState<StockItem[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [total, setTotal] = useState(0);
  const [lastPublishedAt, setLastPublishedAt] = useState<string | null>(null);
  const [nextRecommended, setNextRecommended] = useState<string | null>(null);

  const pageSize = 15;

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      const params = new URLSearchParams({
        pharmacy: pharmacySlug,
        q,
        category,
        status,
        sort,
        page: String(page),
        pageSize: String(pageSize),
      });
      try {
        const res = await fetch(`/api/public/stock?${params.toString()}`);
        if (!res.ok) throw new Error("Failed to load stock");
        const data = await res.json();
        if (!active) return;
        setItems(data.items || []);
        setCategories(data.categories || []);
        setTotal(data.total || 0);
        setLastPublishedAt(data.pharmacy?.lastStockPublishedAt || null);
        setNextRecommended(data.pharmacy?.nextRecommendedUpdateAt || null);
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [pharmacySlug, q, category, status, sort, page]);

  const csvParams = new URLSearchParams({
    pharmacy: pharmacySlug,
    q,
    category,
    status,
    sort,
    format: "csv",
  });

  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  return (
    <div className="space-y-6">
      {/* Header & Actions */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl sm:text-4xl text-[#0e1c33]">
            {t.stock.title}
          </h1>
          <p className="mt-1 text-sm text-[#475569]">
            {pharmacyName} · {t.stock.subtitle}
          </p>
        </div>
        <div className="no-print flex flex-wrap gap-2.5">
          <a
            href={`/api/public/stock?${csvParams.toString()}`}
            className="inline-flex items-center gap-2 rounded-xl border border-[#dbe4ee] bg-white px-4 py-2 text-xs sm:text-sm font-medium text-[#0e1c33] hover:bg-slate-50"
          >
            <Download className="h-4 w-4 text-[#0f766e]" />
            {t.cta.downloadCsv}
          </a>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 rounded-xl border border-[#dbe4ee] bg-white px-4 py-2 text-xs sm:text-sm font-medium text-[#0e1c33] hover:bg-slate-50"
          >
            <Printer className="h-4 w-4 text-[#0b4f8a]" />
            {t.cta.printList}
          </button>
        </div>
      </div>

      {/* Publication Timestamps */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-xl border border-[#dbe4ee] bg-[#f8fafc] p-4">
          <p className="text-xs text-[#475569]">{t.stock.lastPublished}</p>
          <p className="mt-1 text-sm font-semibold text-[#0e1c33]">
            {formatIST(lastPublishedAt, locale)}
          </p>
        </div>
        <div className="rounded-xl border border-[#dbe4ee] bg-[#f8fafc] p-4">
          <p className="text-xs text-[#475569]">{t.stock.nextRecommended}</p>
          <p className="mt-1 text-sm font-semibold text-[#0b4f8a]">
            {formatIST(nextRecommended, locale)}
          </p>
        </div>
        <div className="rounded-xl border border-[#dbe4ee] bg-[#f8fafc] p-4">
          <p className="text-xs text-[#475569]">{t.stock.totalMedicines}</p>
          <p className="mt-1 text-sm font-semibold text-[#0f766e]">{total}</p>
        </div>
      </div>

      {/* Filters */}
      <div className="no-print grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 rounded-2xl border border-[#dbe4ee] bg-white p-4">
        <div className="relative sm:col-span-2 lg:col-span-1">
          <Search className="h-4 w-4 text-[#475569] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setPage(1);
            }}
            placeholder={t.stock.searchPlaceholder}
            className="w-full rounded-lg border border-[#dbe4ee] pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0f766e]"
          />
        </div>

        <select
          value={category}
          onChange={(e) => {
            setCategory(e.target.value);
            setPage(1);
          }}
          className="rounded-lg border border-[#dbe4ee] px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#0f766e]"
        >
          <option value="">{t.stock.allCategories}</option>
          {categories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>

        <select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
          className="rounded-lg border border-[#dbe4ee] px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#0f766e]"
        >
          <option value="">{t.stock.allStatuses}</option>
          <option value="IN_STOCK">{t.stock.statuses.IN_STOCK}</option>
          <option value="LOW_STOCK">{t.stock.statuses.LOW_STOCK}</option>
          <option value="OUT_OF_STOCK">{t.stock.statuses.OUT_OF_STOCK}</option>
          <option value="NOT_CONFIRMED">{t.stock.statuses.NOT_CONFIRMED}</option>
        </select>

        <select
          value={sort}
          onChange={(e) => setSort(e.target.value)}
          className="rounded-lg border border-[#dbe4ee] px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#0f766e]"
        >
          <option value="name_asc">Name (A → Z)</option>
          <option value="name_desc">Name (Z → A)</option>
          <option value="mrp_asc">MRP (Low → High)</option>
          <option value="mrp_desc">MRP (High → Low)</option>
          <option value="qty_desc">Quantity (High → Low)</option>
        </select>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-2xl border border-[#dbe4ee] bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-[#f8fafc] border-b border-[#dbe4ee] text-xs uppercase text-[#475569]">
            <tr>
              <th className="px-4 py-3 font-semibold">Medicine & Strength</th>
              <th className="px-4 py-3 font-semibold">Generic / Salt</th>
              <th className="px-4 py-3 font-semibold">Manufacturer</th>
              <th className="px-4 py-3 font-semibold">Form / Pack</th>
              <th className="px-4 py-3 font-semibold">Category</th>
              <th className="px-4 py-3 font-semibold text-right">Qty</th>
              <th className="px-4 py-3 font-semibold text-right">MRP (₹)</th>
              <th className="px-4 py-3 font-semibold text-right">Selling (₹)</th>
              <th className="px-4 py-3 font-semibold">Availability</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#dbe4ee]">
            {loading ? (
              <tr>
                <td colSpan={9} className="px-4 py-10 text-center text-[#475569]">
                  Loading published stock...
                </td>
              </tr>
            ) : items.length === 0 ? (
              <tr>
                <td colSpan={9} className="px-4 py-10 text-center text-[#475569]">
                  {t.stock.noResults}
                </td>
              </tr>
            ) : (
              items.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3 font-medium text-[#0e1c33]">
                    {item.medicineName}
                    <span className="block text-xs text-[#475569] font-normal">
                      {item.brandName} · {item.strength}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-[#475569]">
                    <span className="font-medium text-[#0e1c33]">
                      {item.genericName}
                    </span>
                    <span className="block text-xs">{item.saltComposition}</span>
                  </td>
                  <td className="px-4 py-3 text-[#475569]">{item.manufacturer}</td>
                  <td className="px-4 py-3 text-xs text-[#475569]">
                    {item.dosageForm}
                    <span className="block">{item.packSize}</span>
                  </td>
                  <td className="px-4 py-3 text-xs text-[#475569]">{item.category}</td>
                  <td className="px-4 py-3 text-right font-mono text-[#0e1c33]">
                    {item.quantity}
                  </td>
                  <td className="px-4 py-3 text-right font-medium text-[#0e1c33]">
                    ₹{item.mrp.toFixed(2)}
                  </td>
                  <td className="px-4 py-3 text-right font-medium text-[#0f766e]">
                    ₹{item.sellingPrice.toFixed(2)}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        item.availabilityStatus === "IN_STOCK"
                          ? "bg-emerald-50 text-[#0f766e]"
                          : item.availabilityStatus === "LOW_STOCK"
                            ? "bg-amber-50 text-amber-800"
                            : "bg-red-50 text-red-700"
                      }`}
                    >
                      {t.stock.statuses[
                        item.availabilityStatus as keyof typeof t.stock.statuses
                      ] || item.availabilityStatus}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="no-print flex items-center justify-between text-xs text-[#475569]">
          <span>
            Page {page} of {totalPages} ({total} items)
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="rounded-lg border border-[#dbe4ee] px-3 py-1.5 disabled:opacity-40"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="rounded-lg border border-[#dbe4ee] px-3 py-1.5 disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      )}

      {/* Disclaimer */}
      <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-4 text-xs text-amber-900">
        {t.stock.disclaimer}
      </div>
    </div>
  );
}
