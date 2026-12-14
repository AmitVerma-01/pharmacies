"use client";

import { useEffect, useState } from "react";
import { Download, History, Info, Printer, Search } from "lucide-react";
import { getDict, type Locale } from "@/lib/i18n";
import { formatIST } from "@/lib/time";

interface PriceItem {
  id: string;
  medicineName: string;
  genericName: string;
  manufacturer: string;
  strength: string;
  packSize: string;
  unitType: string;
  ptr: number;
  ptc: number;
  mrp: number;
  isIllustrativeDemo: boolean;
  lastUpdatedAt: string;
}

interface PriceHistoryRow {
  id: string;
  medicineName: string;
  oldPtr: number | null;
  newPtr: number;
  oldPtc: number | null;
  newPtc: number;
  oldMrp: number | null;
  newMrp: number;
  changedBy: string;
  changedAt: string;
}

export function PriceListExplorer({
  pharmacySlug,
  pharmacyName,
  pharmacyType,
  showPtrPtcPublicly,
  locale,
}: {
  pharmacySlug: string;
  pharmacyName: string;
  pharmacyType: "RETAIL" | "HOSPITAL";
  showPtrPtcPublicly: boolean;
  locale: Locale;
}) {
  const t = getDict(locale);
  const [q, setQ] = useState("");
  const [items, setItems] = useState<PriceItem[]>([]);
  const [history, setHistory] = useState<PriceHistoryRow[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams({ pharmacy: pharmacySlug, q });
        const res = await fetch(`/api/public/price-list?${params.toString()}`);
        if (!res.ok) return;
        const data = await res.json();
        if (!active) return;
        setItems(data.items || []);
        setHistory(data.history || []);
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [pharmacySlug, q]);

  if (pharmacyType !== "HOSPITAL" && !showPtrPtcPublicly) {
    return (
      <div className="rounded-2xl border border-[#dbe4ee] bg-[#f8fafc] p-8 text-center space-y-3">
        <h1 className="font-serif text-3xl text-[#0e1c33]">{t.priceList.title}</h1>
        <p className="text-sm text-[#475569] max-w-xl mx-auto">
          {t.priceList.notApplicableRetail}
        </p>
      </div>
    );
  }

  const csvUrl = `/api/public/price-list?${new URLSearchParams({
    pharmacy: pharmacySlug,
    q,
    format: "csv",
  }).toString()}`;

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl sm:text-4xl text-[#0e1c33]">
            {t.priceList.title}
          </h1>
          <p className="mt-1 text-sm text-[#475569]">
            {pharmacyName} · {t.priceList.subtitle}
          </p>
        </div>
        <div className="no-print flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() => setShowHistory((s) => !s)}
            className="inline-flex items-center gap-2 rounded-xl border border-[#dbe4ee] bg-white px-4 py-2 text-xs sm:text-sm font-medium text-[#0e1c33] hover:bg-slate-50"
          >
            <History className="h-4 w-4 text-[#0b4f8a]" />
            {t.priceList.history} ({history.length})
          </button>
          <a
            href={csvUrl}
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

      <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-4 flex items-start gap-2.5 text-xs text-[#0b4f8a]">
        <Info className="h-4 w-4 shrink-0 mt-0.5" />
        <p>{t.priceList.demoNotice}</p>
      </div>

      <div className="no-print relative max-w-md">
        <Search className="h-4 w-4 text-[#475569] absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={t.priceList.searchPlaceholder}
          className="w-full rounded-xl border border-[#dbe4ee] pl-9 pr-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#0b4f8a]"
        />
      </div>

      <div className="overflow-x-auto rounded-2xl border border-[#dbe4ee] bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-[#f8fafc] border-b border-[#dbe4ee] text-xs uppercase text-[#475569]">
            <tr>
              <th className="px-4 py-3 font-semibold">Medicine</th>
              <th className="px-4 py-3 font-semibold">Generic Name</th>
              <th className="px-4 py-3 font-semibold">Manufacturer</th>
              <th className="px-4 py-3 font-semibold">{t.priceList.unitLabel}</th>
              <th className="px-4 py-3 font-semibold text-right">{t.priceList.ptr}</th>
              <th className="px-4 py-3 font-semibold text-right">{t.priceList.ptc}</th>
              <th className="px-4 py-3 font-semibold text-right">{t.priceList.mrp}</th>
              <th className="px-4 py-3 font-semibold">Updated (IST)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#dbe4ee]">
            {loading ? (
              <tr>
                <td colSpan={8} className="px-4 py-10 text-center text-[#475569]">
                  Loading price transparency list...
                </td>
              </tr>
            ) : items.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-4 py-10 text-center text-[#475569]">
                  No price disclosures found.
                </td>
              </tr>
            ) : (
              items.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3 font-medium text-[#0e1c33]">
                    {item.medicineName}
                    {item.isIllustrativeDemo && (
                      <span className="ml-2 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-900">
                        Illustrative Demo
                      </span>
                    )}
                    <span className="block text-xs text-[#475569] font-normal">
                      {item.strength}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-[#475569]">{item.genericName}</td>
                  <td className="px-4 py-3 text-[#475569]">{item.manufacturer}</td>
                  <td className="px-4 py-3 text-xs text-[#475569]">
                    Per {item.unitType}
                    <span className="block">{item.packSize}</span>
                  </td>
                  <td className="px-4 py-3 text-right font-mono text-[#475569]">
                    ₹{item.ptr.toFixed(2)}
                  </td>
                  <td className="px-4 py-3 text-right font-mono font-semibold text-[#0b4f8a]">
                    ₹{item.ptc.toFixed(2)}
                  </td>
                  <td className="px-4 py-3 text-right font-mono font-semibold text-[#0e1c33]">
                    ₹{item.mrp.toFixed(2)}
                  </td>
                  <td className="px-4 py-3 text-xs text-[#475569]">
                    {formatIST(item.lastUpdatedAt, locale)}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {showHistory && (
        <div className="rounded-2xl border border-[#dbe4ee] bg-[#f8fafc] p-6 space-y-4">
          <h2 className="font-serif text-xl text-[#0e1c33]">
            {t.priceList.history}
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#dbe4ee] text-[#475569] uppercase">
                <tr>
                  <th className="py-2 pr-4">Medicine</th>
                  <th className="py-2 pr-4">PTR Change</th>
                  <th className="py-2 pr-4">PTC Change</th>
                  <th className="py-2 pr-4">MRP Change</th>
                  <th className="py-2 pr-4">Updated By</th>
                  <th className="py-2">Timestamp (IST)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#dbe4ee]">
                {history.map((h) => (
                  <tr key={h.id}>
                    <td className="py-2 pr-4 font-medium">{h.medicineName}</td>
                    <td className="py-2 pr-4">
                      {h.oldPtr !== null ? `₹${h.oldPtr.toFixed(2)} → ` : ""}₹
                      {h.newPtr.toFixed(2)}
                    </td>
                    <td className="py-2 pr-4">
                      {h.oldPtc !== null ? `₹${h.oldPtc.toFixed(2)} → ` : ""}₹
                      {h.newPtc.toFixed(2)}
                    </td>
                    <td className="py-2 pr-4">
                      {h.oldMrp !== null ? `₹${h.oldMrp.toFixed(2)} → ` : ""}₹
                      {h.newMrp.toFixed(2)}
                    </td>
                    <td className="py-2 pr-4">{h.changedBy}</td>
                    <td className="py-2">{formatIST(h.changedAt, locale)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
