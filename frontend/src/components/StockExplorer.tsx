"use client";

import { useEffect, useState } from "react";
import { Download, Printer, RotateCcw, Search } from "lucide-react";
import { DUMMY_MEDICINES, DUMMY_PHARMACY_CONTEXT } from "@/data/dummy-pharmacy";
import { getDict, type Locale } from "@/lib/i18n";
import { formatIST } from "@/lib/time";
import { PaginationBar } from "@/components/PaginationBar";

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
  locale,
}: StockExplorerProps) {
  const t = getDict(locale);
  const [q, setQ] = useState("");
  const [category, setCategory] = useState("");
  const [status, setStatus] = useState("");
  const [sort, setSort] = useState("name_asc");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(50);
  const [loading, setLoading] = useState(true);
  const [items, setItems] = useState<StockItem[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [total, setTotal] = useState(0);
  const [lastPublishedAt, setLastPublishedAt] = useState<string | null>(null);
  const [nextRecommended, setNextRecommended] = useState<string | null>(null);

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
      } catch {
        if (!active) return;
        const query = q.trim().toLowerCase();
        const filtered = DUMMY_MEDICINES.filter((item) => {
          if (query) {
            const hay =
              `${item.medicineName} ${item.brandName} ${item.genericName} ${item.saltComposition} ${item.manufacturer}`.toLowerCase();
            if (!hay.includes(query)) return false;
          }
          if (category && item.category !== category) return false;
          if (status && item.availabilityStatus !== status) return false;
          return true;
        });

        filtered.sort((a, b) => {
          if (sort === "name_desc") return b.medicineName.localeCompare(a.medicineName);
          if (sort === "qty_desc") return b.quantity - a.quantity;
          if (sort === "mrp_asc") return a.mrp - b.mrp;
          if (sort === "mrp_desc") return b.mrp - a.mrp;
          return a.medicineName.localeCompare(b.medicineName);
        });

        const start = (page - 1) * pageSize;
        const uniqueCategories = Array.from(
          new Set(DUMMY_MEDICINES.map((m) => m.category))
        ).sort();
        setItems(filtered.slice(start, start + pageSize));
        setCategories(uniqueCategories);
        setTotal(filtered.length);
        setLastPublishedAt(DUMMY_PHARMACY_CONTEXT.pharmacy.lastStockPublishedAt);
        setNextRecommended(DUMMY_PHARMACY_CONTEXT.pharmacy.nextRecommendedUpdateAt);
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [pharmacySlug, q, category, status, sort, page, pageSize]);

  const hasActiveFilters = Boolean(q || category || status || sort !== "name_asc");

  const clearFilters = () => {
    setQ("");
    setCategory("");
    setStatus("");
    setSort("name_asc");
    setPage(1);
  };

  const csvParams = new URLSearchParams({
    pharmacy: pharmacySlug,
    q,
    category,
    status,
    sort,
    format: "csv",
  });

  return (
    <div className="space-y-6">
      {/* Top Info & Actions */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-[16px] border border-[#e1e7ef] bg-[#f5f8fc] p-5">
          <p className="text-[12.5px] font-medium text-[#5e6c84]">{t.stock.lastPublished}</p>
          <p className="mt-1 text-[15px] font-bold text-[#172b4d]">
            {formatIST(lastPublishedAt, locale)}
          </p>
        </div>
        <div className="rounded-[16px] border border-[#e1e7ef] bg-[#e8f1fa] p-5">
          <p className="text-[12.5px] font-medium text-[#5e6c84]">{t.stock.nextRecommended}</p>
          <p className="mt-1 text-[15px] font-bold text-[#1769aa]">
            {formatIST(nextRecommended, locale)}
          </p>
        </div>
        <div className="rounded-[16px] border border-[#e1e7ef] bg-[#e6f4ee] p-5">
          <p className="text-[12.5px] font-medium text-[#5e6c84]">{t.stock.totalMedicines}</p>
          <p className="mt-1 text-[28px] font-bold leading-none text-[#16865b] tabular-nums">
            {total}
          </p>
        </div>
      </div>

      {/* Filters & Export Bar */}
      <div className="no-print rounded-[16px] border border-[#e1e7ef] bg-white p-4 sm:p-5 card-elevated space-y-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5e6c84]" />
            <input
              type="search"
              value={q}
              onChange={(e) => {
                setQ(e.target.value);
                setPage(1);
              }}
              placeholder={t.stock.searchPlaceholder}
              className="w-full rounded-[10px] border border-[#e1e7ef] bg-white pl-10 pr-3 py-2.5 text-[14px] text-[#172b4d] focus:border-[#1769aa] focus:outline-none focus:ring-2 focus:ring-[#1769aa]/20"
            />
          </div>

          <select
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);
              setPage(1);
            }}
            aria-label={t.stock.allCategories}
            className="rounded-[10px] border border-[#e1e7ef] bg-white py-2.5 text-[14px] text-[#172b4d] focus:border-[#1769aa] focus:outline-none focus:ring-2 focus:ring-[#1769aa]/20"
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
            aria-label={t.stock.allStatuses}
            className="rounded-[10px] border border-[#e1e7ef] bg-white py-2.5 text-[14px] text-[#172b4d] focus:border-[#1769aa] focus:outline-none focus:ring-2 focus:ring-[#1769aa]/20"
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
            aria-label="Sort medicines"
            className="rounded-[10px] border border-[#e1e7ef] bg-white py-2.5 text-[14px] text-[#172b4d] focus:border-[#1769aa] focus:outline-none focus:ring-2 focus:ring-[#1769aa]/20"
          >
            <option value="name_asc">Name (A–Z)</option>
            <option value="name_desc">Name (Z–A)</option>
            <option value="qty_desc">Quantity (high first)</option>
            <option value="mrp_asc">MRP (low first)</option>
            <option value="mrp_desc">MRP (high first)</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#e1e7ef] pt-3">
          <div className="flex items-center gap-3 text-[13.5px] text-[#5e6c84]">
            <span>
              <strong className="font-semibold text-[#172b4d] tabular-nums">
                {items.length}
              </strong>{" "}
              of{" "}
              <strong className="font-semibold text-[#172b4d] tabular-nums">{total}</strong>{" "}
              medicines
            </span>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="inline-flex items-center gap-1 rounded-[8px] px-2.5 py-1 text-[12.5px] font-semibold text-[#1769aa] hover:bg-[#e8f1fa] transition-colors"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Clear
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <a
              href={`/api/public/stock?${csvParams.toString()}`}
              className="inline-flex items-center gap-2 rounded-[10px] border border-[#e1e7ef] bg-white px-3.5 py-2 text-[13px] font-semibold text-[#172b4d] hover:bg-[#f5f8fc] transition-colors"
            >
              <Download className="h-4 w-4 text-[#1769aa]" aria-hidden="true" />
              {t.cta.downloadCsv}
            </a>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 rounded-[10px] bg-[#1769aa] px-3.5 py-2 text-[13px] font-semibold text-white hover:bg-[#105283] transition-colors"
            >
              <Printer className="h-4 w-4" aria-hidden="true" />
              {t.cta.printList}
            </button>
          </div>
        </div>
      </div>

      {/* Responsive Table */}
      <div className="overflow-hidden rounded-[16px] border border-[#e1e7ef] bg-white card-elevated">
        <div className="overflow-x-auto">
          <table className="medicine-list w-full text-left text-[14px]">
            <thead className="border-b border-[#e1e7ef] bg-[#f5f8fc] text-[12px] font-semibold uppercase tracking-wider text-[#5e6c84]">
              <tr>
                <th className="px-5 py-3.5">Medicine</th>
                <th className="px-5 py-3.5">Generic / Salt</th>
                <th className="px-5 py-3.5">Availability</th>
                <th className="px-5 py-3.5 text-right">Quantity</th>
                <th className="px-5 py-3.5 text-right">MRP (₹)</th>
                <th className="px-5 py-3.5 text-right">Selling (₹)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e1e7ef]">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-5 py-10 text-center text-[#5e6c84]">
                    Loading published stock...
                  </td>
                </tr>
              ) : items.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-10 text-center text-[#5e6c84]">
                    {t.stock.noResults}
                  </td>
                </tr>
              ) : (
                items.map((item) => (
                  <tr key={item.id} className="hover:bg-[#f5f8fc]/70 transition-colors">
                    <td data-label="Medicine" className="px-5 py-3.5 font-semibold text-[#172b4d]">
                      <div>
                        {item.medicineName}
                        <span className="block text-[12px] font-normal text-[#5e6c84]">
                          {item.brandName} · {item.strength} · {item.dosageForm} ({item.packSize})
                        </span>
                      </div>
                    </td>
                    <td data-label="Generic / Salt" className="px-5 py-3.5 text-[#5e6c84]">
                      <div>
                        <span className="font-medium text-[#172b4d]">{item.genericName}</span>
                        <span className="block text-[12px]">{item.manufacturer}</span>
                      </div>
                    </td>
                    <td data-label="Availability" className="px-5 py-3.5">
                      <span
                        className={`inline-flex rounded-full px-3 py-1 text-[12px] font-semibold ${
                          item.availabilityStatus === "IN_STOCK"
                            ? "bg-[#e3f4ea] text-[#17603a]"
                            : item.availabilityStatus === "LOW_STOCK"
                              ? "bg-[#fff3d6] text-[#7a5200]"
                              : "bg-[#fde8e8] text-[#9b1c1c]"
                        }`}
                      >
                        {t.stock.statuses[
                          item.availabilityStatus as keyof typeof t.stock.statuses
                        ] || item.availabilityStatus}
                      </span>
                    </td>
                    <td
                      data-label="Quantity"
                      className="px-5 py-3.5 text-right font-medium text-[#172b4d] tabular-nums"
                    >
                      {item.quantity}
                    </td>
                    <td
                      data-label="MRP (₹)"
                      className="px-5 py-3.5 text-right font-medium text-[#172b4d] tabular-nums"
                    >
                      ₹{item.mrp.toFixed(2)}
                    </td>
                    <td
                      data-label="Selling (₹)"
                      className="px-5 py-3.5 text-right font-semibold text-[#16865b] tabular-nums"
                    >
                      ₹{item.sellingPrice.toFixed(2)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination */}
      <PaginationBar
        page={page}
        pageSize={pageSize}
        total={total}
        onPageChange={(next) => setPage(next)}
        onPageSizeChange={(nextSize) => {
          setPageSize(nextSize);
          setPage(1);
        }}
        pageSizeOptions={[10, 25, 50]}
        itemLabel={locale === "hi" ? "दवाएं" : "medicines"}
      />

      {/* Disclaimer */}
      <div className="rounded-[12px] border border-[#e1e7ef] bg-[#f5f8fc] p-4 text-[13px] text-[#5e6c84]">
        {t.stock.disclaimer}
      </div>
    </div>
  );
}
