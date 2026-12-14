"use client";

import { useState } from "react";
import { PackagePlus, Plus, Search, Trash2 } from "lucide-react";
import { formatIST } from "@/lib/time";

interface PurchaseLineDraft {
  medicineId: string;
  medicineName: string;
  batchNumber: string;
  expiryDate: string;
  quantity: number;
  ptr: number;
  mrp: number;
  sellingPrice: number;
}

interface PurchaseRecord {
  id: string;
  supplierName: string;
  supplierGstin: string | null;
  invoiceNumber: string;
  invoiceDate: string;
  paymentStatus: string;
  totalAmount: number;
  createdAt: string;
  items: Array<{
    id: string;
    medicineName: string;
    batchNumber: string | null;
    expiryDate: string | null;
    quantity: number;
    ptr: number;
    mrp: number;
    lineTotal: number;
  }>;
}

export function AdminPurchasesTab({
  inventory,
  purchases,
  onCreated,
  showToast,
}: {
  inventory: Array<Record<string, unknown>>;
  purchases: PurchaseRecord[];
  onCreated: () => void;
  showToast: (msg: string) => void;
}) {
  const [supplierName, setSupplierName] = useState("");
  const [supplierGstin, setSupplierGstin] = useState("");
  const [supplierDlNo, setSupplierDlNo] = useState("");
  const [invoiceNumber, setInvoiceNumber] = useState("");
  const [invoiceDate, setInvoiceDate] = useState(
    new Date().toISOString().slice(0, 10)
  );
  const [paymentStatus, setPaymentStatus] = useState<"PAID" | "CREDIT">("PAID");
  const [notes, setNotes] = useState("");
  const [medSearch, setMedSearch] = useState("");
  const [lines, setLines] = useState<PurchaseLineDraft[]>([]);
  const [submitting, setSubmitting] = useState(false);

  const matchingMeds = inventory
    .filter((m) => {
      const q = medSearch.trim().toLowerCase();
      if (!q) return true;
      return `${m.medicineName} ${m.brandName} ${m.genericName}`.toLowerCase().includes(q);
    })
    .slice(0, 6);

  const addPurchaseLine = (m: Record<string, unknown>) => {
    const medId = String(m.id);
    if (lines.some((l) => l.medicineId === medId)) return;
    setLines((prev) => [
      ...prev,
      {
        medicineId: medId,
        medicineName: String(m.medicineName),
        batchNumber: "",
        expiryDate: "",
        quantity: 20,
        ptr: Number(m.ptr ?? Number(m.mrp || 100) * 0.72),
        mrp: Number(m.mrp || 100),
        sellingPrice: Number(m.sellingPrice || m.mrp || 95),
      },
    ]);
  };

  const totalPurchase = lines.reduce((acc, l) => acc + l.quantity * l.ptr, 0);

  const handleSavePurchase = async (e: React.FormEvent) => {
    e.preventDefault();
    if (lines.length === 0) {
      showToast("Add at least one medicine to record a purchase.");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/admin/purchases", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          supplierName,
          supplierGstin: supplierGstin || undefined,
          supplierDlNo: supplierDlNo || undefined,
          invoiceNumber,
          invoiceDate,
          paymentStatus,
          notes: notes || undefined,
          items: lines.map((l) => ({
            medicineId: l.medicineId,
            batchNumber: l.batchNumber || undefined,
            expiryDate: l.expiryDate || undefined,
            quantity: Number(l.quantity),
            ptr: Number(l.ptr),
            mrp: Number(l.mrp),
            sellingPrice: Number(l.sellingPrice),
          })),
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        showToast(json.message || "Failed to record purchase.");
        return;
      }
      showToast(
        `Purchase ${invoiceNumber} saved and stock quantities added to draft inventory!`
      );
      setSupplierName("");
      setSupplierGstin("");
      setSupplierDlNo("");
      setInvoiceNumber("");
      setNotes("");
      setLines([]);
      onCreated();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleSavePurchase}
        className="rounded-3xl border border-[#dae3ee] bg-white p-6 sm:p-8 space-y-6"
      >
        <div>
          <p className="font-script text-[22px] text-[#e4682c] leading-none">
            supplier stock-in
          </p>
          <h2 className="font-serif text-[28px] text-[#0e1c33]">
            Record Purchase Invoice & Auto-Update Stock
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
          <div>
            <label className="block text-xs text-[#5a6a80] mb-1">
              Supplier / Distributor Name *
            </label>
            <input
              required
              value={supplierName}
              onChange={(e) => setSupplierName(e.target.value)}
              placeholder="e.g. Lucknow Pharma Distributors"
              className="w-full rounded-xl border border-[#dae3ee] px-3 py-2"
            />
          </div>
          <div>
            <label className="block text-xs text-[#5a6a80] mb-1">
              Supplier Invoice No. *
            </label>
            <input
              required
              value={invoiceNumber}
              onChange={(e) => setInvoiceNumber(e.target.value)}
              placeholder="e.g. SUP-2026-8821"
              className="w-full rounded-xl border border-[#dae3ee] px-3 py-2"
            />
          </div>
          <div>
            <label className="block text-xs text-[#5a6a80] mb-1">Invoice Date *</label>
            <input
              type="date"
              required
              value={invoiceDate}
              onChange={(e) => setInvoiceDate(e.target.value)}
              className="w-full rounded-xl border border-[#dae3ee] px-3 py-2"
            />
          </div>
          <div>
            <label className="block text-xs text-[#5a6a80] mb-1">Supplier GSTIN</label>
            <input
              value={supplierGstin}
              onChange={(e) => setSupplierGstin(e.target.value)}
              placeholder="09AAAAA0000A1Z5"
              className="w-full rounded-xl border border-[#dae3ee] px-3 py-2"
            />
          </div>
          <div>
            <label className="block text-xs text-[#5a6a80] mb-1">Supplier DL No.</label>
            <input
              value={supplierDlNo}
              onChange={(e) => setSupplierDlNo(e.target.value)}
              placeholder="UP-LKO-20B-..."
              className="w-full rounded-xl border border-[#dae3ee] px-3 py-2"
            />
          </div>
          <div>
            <label className="block text-xs text-[#5a6a80] mb-1">Payment Status</label>
            <select
              value={paymentStatus}
              onChange={(e) => setPaymentStatus(e.target.value as "PAID" | "CREDIT")}
              className="w-full rounded-xl border border-[#dae3ee] bg-white py-2"
            >
              <option value="PAID">Paid</option>
              <option value="CREDIT">Credit</option>
            </select>
          </div>
        </div>

        {/* Medicine Picker */}
        <div className="rounded-2xl bg-[#f3f7fb] border border-[#dae3ee] p-4 space-y-3">
          <div className="relative">
            <Search className="h-4 w-4 text-[#5a6a80] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={medSearch}
              onChange={(e) => setMedSearch(e.target.value)}
              placeholder="Search inventory to add purchased medicine..."
              className="w-full rounded-xl border border-[#dae3ee] bg-white pl-10 pr-3 py-2 text-sm"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
            {matchingMeds.map((m) => (
              <button
                key={String(m.id)}
                type="button"
                onClick={() => addPurchaseLine(m)}
                className="text-left rounded-xl border border-[#dae3ee] bg-white px-3.5 py-2.5 hover:bg-[#e1f4eb] transition-colors flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-[#0e1c33]">
                    {String(m.medicineName)}
                  </p>
                  <p className="text-[11px] text-[#5a6a80]">
                    Current Stock: {String(m.quantity)}
                  </p>
                </div>
                <Plus className="h-4 w-4 shrink-0 text-[#0b1f3f]" />
              </button>
            ))}
          </div>
        </div>

        {lines.length > 0 && (
          <div className="overflow-x-auto rounded-2xl border border-[#dae3ee]">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#f3f7fb] border-b border-[#dae3ee] uppercase text-[#5a6a80]">
                <tr>
                  <th className="px-3 py-2.5">Medicine</th>
                  <th className="px-3 py-2.5">Batch</th>
                  <th className="px-3 py-2.5">Expiry</th>
                  <th className="px-3 py-2.5">Qty</th>
                  <th className="px-3 py-2.5">PTR (₹)</th>
                  <th className="px-3 py-2.5">MRP (₹)</th>
                  <th className="px-3 py-2.5">Selling (₹)</th>
                  <th className="px-3 py-2.5 text-right">Line Total</th>
                  <th className="px-3 py-2.5"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#dae3ee]">
                {lines.map((l, idx) => (
                  <tr key={l.medicineId}>
                    <td className="px-3 py-2.5 font-medium">{l.medicineName}</td>
                    <td className="px-3 py-2.5">
                      <input
                        value={l.batchNumber}
                        onChange={(e) =>
                          setLines((prev) =>
                            prev.map((x, i) =>
                              i === idx ? { ...x, batchNumber: e.target.value } : x
                            )
                          )
                        }
                        placeholder="Batch"
                        className="w-20 rounded-lg border border-[#dae3ee] px-2 py-1"
                      />
                    </td>
                    <td className="px-3 py-2.5">
                      <input
                        value={l.expiryDate}
                        onChange={(e) =>
                          setLines((prev) =>
                            prev.map((x, i) =>
                              i === idx ? { ...x, expiryDate: e.target.value } : x
                            )
                          )
                        }
                        placeholder="MM/YY"
                        className="w-20 rounded-lg border border-[#dae3ee] px-2 py-1"
                      />
                    </td>
                    <td className="px-3 py-2.5">
                      <input
                        type="number"
                        min={1}
                        value={l.quantity}
                        onChange={(e) =>
                          setLines((prev) =>
                            prev.map((x, i) =>
                              i === idx
                                ? { ...x, quantity: Math.max(1, Number(e.target.value)) }
                                : x
                            )
                          )
                        }
                        className="w-16 rounded-lg border border-[#dae3ee] px-2 py-1"
                      />
                    </td>
                    <td className="px-3 py-2.5">
                      <input
                        type="number"
                        step="0.01"
                        value={l.ptr}
                        onChange={(e) =>
                          setLines((prev) =>
                            prev.map((x, i) =>
                              i === idx ? { ...x, ptr: Number(e.target.value) } : x
                            )
                          )
                        }
                        className="w-20 rounded-lg border border-[#dae3ee] px-2 py-1"
                      />
                    </td>
                    <td className="px-3 py-2.5">
                      <input
                        type="number"
                        step="0.01"
                        value={l.mrp}
                        onChange={(e) =>
                          setLines((prev) =>
                            prev.map((x, i) =>
                              i === idx ? { ...x, mrp: Number(e.target.value) } : x
                            )
                          )
                        }
                        className="w-20 rounded-lg border border-[#dae3ee] px-2 py-1"
                      />
                    </td>
                    <td className="px-3 py-2.5">
                      <input
                        type="number"
                        step="0.01"
                        value={l.sellingPrice}
                        onChange={(e) =>
                          setLines((prev) =>
                            prev.map((x, i) =>
                              i === idx ? { ...x, sellingPrice: Number(e.target.value) } : x
                            )
                          )
                        }
                        className="w-20 rounded-lg border border-[#dae3ee] px-2 py-1"
                      />
                    </td>
                    <td className="px-3 py-2.5 text-right font-semibold">
                      ₹{(l.quantity * l.ptr).toFixed(2)}
                    </td>
                    <td className="px-3 py-2.5 text-right">
                      <button
                        type="button"
                        onClick={() =>
                          setLines((prev) => prev.filter((_, i) => i !== idx))
                        }
                        className="text-red-600 hover:bg-red-50 p-1 rounded-full"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#dae3ee] pt-4">
          <input
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Optional purchase notes..."
            className="flex-1 min-w-[200px] rounded-xl border border-[#dae3ee] px-3 py-2 text-xs"
          />
          <div className="flex items-center gap-4">
            <span className="font-serif text-[26px] text-[#0e1c33]">
              Total: ₹{totalPurchase.toFixed(2)}
            </span>
            <button
              type="submit"
              disabled={submitting || lines.length === 0}
              className="inline-flex items-center gap-2 rounded-full bg-[#0b1f3f] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#1d3661] disabled:opacity-40"
            >
              <PackagePlus className="h-4 w-4" />
              {submitting ? "Saving..." : "Save Purchase & Add Stock"}
            </button>
          </div>
        </div>
      </form>

      {/* Purchase Register */}
      <div className="rounded-3xl border border-[#dae3ee] bg-white p-6 space-y-4">
        <h3 className="font-serif text-[24px] text-[#0e1c33]">
          Purchase Register ({purchases.length})
        </h3>
        {purchases.length === 0 ? (
          <p className="text-sm text-[#5a6a80]">No supplier purchases recorded yet.</p>
        ) : (
          <div className="space-y-3">
            {purchases.map((pur) => (
              <div
                key={pur.id}
                className="rounded-2xl border border-[#dae3ee] bg-[#f3f7fb] p-4 space-y-2 text-xs sm:text-sm"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="font-semibold text-[#0e1c33]">{pur.supplierName}</span>
                    <span className="ml-2 font-mono text-xs text-[#0b1f3f]">
                      #{pur.invoiceNumber}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="rounded-full bg-[#e1f4eb] px-2.5 py-0.5 text-[11px] font-semibold">
                      {pur.paymentStatus}
                    </span>
                    <span className="font-semibold text-[#0e1c33]">
                      ₹{pur.totalAmount.toFixed(2)}
                    </span>
                  </div>
                </div>
                <p className="text-xs text-[#5a6a80]">
                  Invoice Date: {pur.invoiceDate} · Recorded: {formatIST(pur.createdAt, "en")} ·{" "}
                  {pur.items.length} item(s):{" "}
                  {pur.items.map((i) => `${i.medicineName} (+${i.quantity})`).join(", ")}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
