"use client";

import { useState } from "react";
import { Plus, Printer, Receipt, Search, Trash2, X } from "lucide-react";
import { formatIST } from "@/lib/time";

interface BillLineDraft {
  medicineId: string;
  medicineName: string;
  strength: string;
  availableQty: number;
  batchNumber: string;
  quantity: number;
  unitPrice: number;
  mrp: number;
  gstPercent: number;
}

interface BillRecord {
  id: string;
  billNumber: string;
  customerName: string | null;
  customerPhone: string | null;
  doctorName: string | null;
  paymentMode: string;
  subtotal: number;
  discountAmount: number;
  taxAmount: number;
  grandTotal: number;
  deductedStock: boolean;
  createdAt: string;
  items: Array<{
    id: string;
    medicineName: string;
    strength: string | null;
    batchNumber: string | null;
    quantity: number;
    unitPrice: number;
    mrp: number;
    gstPercent: number;
    lineTotal: number;
  }>;
}

export function AdminBillingTab({
  pharmacy,
  licences,
  inventory,
  bills,
  onCreated,
  showToast,
}: {
  pharmacy: Record<string, unknown>;
  licences: Array<Record<string, unknown>>;
  inventory: Array<Record<string, unknown>>;
  bills: BillRecord[];
  onCreated: () => void;
  showToast: (msg: string) => void;
}) {
  const [medSearch, setMedSearch] = useState("");
  const [lines, setLines] = useState<BillLineDraft[]>([]);
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [doctorName, setDoctorName] = useState("");
  const [paymentMode, setPaymentMode] = useState<"CASH" | "UPI" | "CARD">("CASH");
  const [discountPercent, setDiscountPercent] = useState(0);
  const [deductStock, setDeductStock] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [activeInvoice, setActiveInvoice] = useState<BillRecord | null>(null);

  const matchingMeds = inventory
    .filter((m) => {
      const q = medSearch.trim().toLowerCase();
      if (!q) return true;
      return `${m.medicineName} ${m.brandName} ${m.genericName}`.toLowerCase().includes(q);
    })
    .slice(0, 6);

  const addMedicineLine = (m: Record<string, unknown>) => {
    const medId = String(m.id);
    if (lines.some((l) => l.medicineId === medId)) {
      setLines((prev) =>
        prev.map((l) =>
          l.medicineId === medId ? { ...l, quantity: l.quantity + 1 } : l
        )
      );
      return;
    }
    setLines((prev) => [
      ...prev,
      {
        medicineId: medId,
        medicineName: String(m.medicineName),
        strength: String(m.strength || ""),
        availableQty: Number(m.quantity || 0),
        batchNumber: "",
        quantity: 1,
        unitPrice: Number(m.sellingPrice || m.mrp || 0),
        mrp: Number(m.mrp || 0),
        gstPercent: 5,
      },
    ]);
  };

  const subtotal = lines.reduce((acc, l) => acc + l.quantity * l.unitPrice, 0);
  const discountAmount = (subtotal * Math.min(100, Math.max(0, discountPercent))) / 100;
  const taxAmount = lines.reduce(
    (acc, l) => acc + (l.quantity * l.unitPrice * l.gstPercent) / 100,
    0
  );
  const grandTotal = subtotal - discountAmount + taxAmount;

  const handleGenerateBill = async (e: React.FormEvent) => {
    e.preventDefault();
    if (lines.length === 0) {
      showToast("Add at least one medicine to generate a bill.");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/admin/bills", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: customerName || undefined,
          customerPhone: customerPhone || undefined,
          doctorName: doctorName || undefined,
          paymentMode,
          discountPercent,
          deductStock,
          items: lines.map((l) => ({
            medicineId: l.medicineId,
            batchNumber: l.batchNumber || undefined,
            quantity: Number(l.quantity),
            unitPrice: Number(l.unitPrice),
            gstPercent: Number(l.gstPercent),
          })),
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        showToast(json.message || "Failed to generate bill.");
        return;
      }
      showToast(`Bill ${json.billNumber} generated!`);
      setLines([]);
      setCustomerName("");
      setCustomerPhone("");
      setDoctorName("");
      setDiscountPercent(0);
      setActiveInvoice(json);
      onCreated();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Printable Invoice Preview */}
      {activeInvoice && (
        <div className="rounded-3xl border-2 border-[#0b1f3f] bg-white p-6 sm:p-8 space-y-5">
          <div className="no-print flex items-center justify-between gap-3 border-b border-[#dae3ee] pb-4">
            <h3 className="font-serif text-[24px] text-[#0e1c33]">
              Invoice Preview: {activeInvoice.billNumber}
            </h3>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#0b1f3f] px-4 py-1.5 text-xs font-semibold text-white"
              >
                <Printer className="h-3.5 w-3.5" />
                Print Invoice
              </button>
              <button
                type="button"
                onClick={() => setActiveInvoice(null)}
                className="rounded-full border border-[#dae3ee] p-1.5 text-[#5a6a80] hover:text-[#0e1c33]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row justify-between gap-4 text-sm">
            <div>
              <h4 className="font-serif text-[26px] text-[#0e1c33]">
                {String(pharmacy.name)}
              </h4>
              <p className="text-xs text-[#5a6a80] max-w-md">
                {String(pharmacy.fullAddress)}
              </p>
              <p className="text-xs text-[#5a6a80] mt-1">
                Ph: {String(pharmacy.phone)} · DL:{" "}
                {licences.map((l) => String(l.licenceNumber)).join(", ")}
              </p>
            </div>
            <div className="sm:text-right text-xs space-y-1">
              <p className="font-mono font-bold text-sm text-[#0b1f3f]">
                {activeInvoice.billNumber}
              </p>
              <p className="text-[#5a6a80]">
                Date: {formatIST(activeInvoice.createdAt, "en")}
              </p>
              {activeInvoice.customerName && (
                <p>Patient/Customer: {activeInvoice.customerName}</p>
              )}
              {activeInvoice.doctorName && <p>Doctor: {activeInvoice.doctorName}</p>}
              <p>Payment: {activeInvoice.paymentMode}</p>
            </div>
          </div>

          <div className="overflow-x-auto border border-[#dae3ee] rounded-2xl">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#f3f7fb] border-b border-[#dae3ee] uppercase text-[#5a6a80]">
                <tr>
                  <th className="px-4 py-2.5">Medicine</th>
                  <th className="px-4 py-2.5">Batch</th>
                  <th className="px-4 py-2.5 text-right">Qty</th>
                  <th className="px-4 py-2.5 text-right">Rate (₹)</th>
                  <th className="px-4 py-2.5 text-right">GST %</th>
                  <th className="px-4 py-2.5 text-right">Total (₹)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#dae3ee]">
                {activeInvoice.items.map((item) => (
                  <tr key={item.id}>
                    <td className="px-4 py-2.5 font-medium">
                      {item.medicineName} {item.strength || ""}
                    </td>
                    <td className="px-4 py-2.5">{item.batchNumber || "—"}</td>
                    <td className="px-4 py-2.5 text-right">{item.quantity}</td>
                    <td className="px-4 py-2.5 text-right">₹{item.unitPrice.toFixed(2)}</td>
                    <td className="px-4 py-2.5 text-right">{item.gstPercent}%</td>
                    <td className="px-4 py-2.5 text-right font-semibold">
                      ₹{item.lineTotal.toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex justify-end text-sm">
            <div className="w-64 space-y-1.5 text-xs">
              <div className="flex justify-between">
                <span className="text-[#5a6a80]">Subtotal</span>
                <span>₹{activeInvoice.subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#5a6a80]">Discount</span>
                <span>-₹{activeInvoice.discountAmount.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#5a6a80]">GST (CGST + SGST)</span>
                <span>₹{activeInvoice.taxAmount.toFixed(2)}</span>
              </div>
              <div className="flex justify-between border-t border-[#dae3ee] pt-2 text-base font-bold text-[#0e1c33]">
                <span>Grand Total</span>
                <span>₹{activeInvoice.grandTotal.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Bill Builder */}
      <form
        onSubmit={handleGenerateBill}
        className="no-print rounded-3xl border border-[#dae3ee] bg-white p-6 sm:p-8 space-y-6"
      >
        <div>
          <p className="font-script text-[22px] text-[#e4682c] leading-none">
            counter gst billing
          </p>
          <h2 className="font-serif text-[28px] text-[#0e1c33]">
            Generate Counter Bill / Tax Invoice
          </h2>
        </div>

        {/* Customer & Payment Details */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-sm">
          <div>
            <label className="block text-xs text-[#5a6a80] mb-1">Customer / Patient Name</label>
            <input
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="Walk-in Customer"
              className="w-full rounded-xl border border-[#dae3ee] px-3 py-2"
            />
          </div>
          <div>
            <label className="block text-xs text-[#5a6a80] mb-1">Phone (Optional)</label>
            <input
              value={customerPhone}
              onChange={(e) => setCustomerPhone(e.target.value)}
              placeholder="+91 ..."
              className="w-full rounded-xl border border-[#dae3ee] px-3 py-2"
            />
          </div>
          <div>
            <label className="block text-xs text-[#5a6a80] mb-1">Prescribing Doctor</label>
            <input
              value={doctorName}
              onChange={(e) => setDoctorName(e.target.value)}
              placeholder="Dr. ..."
              className="w-full rounded-xl border border-[#dae3ee] px-3 py-2"
            />
          </div>
          <div>
            <label className="block text-xs text-[#5a6a80] mb-1">Payment Mode</label>
            <select
              value={paymentMode}
              onChange={(e) => setPaymentMode(e.target.value as "CASH" | "UPI" | "CARD")}
              className="w-full rounded-xl border border-[#dae3ee] bg-white py-2"
            >
              <option value="CASH">Cash</option>
              <option value="UPI">UPI</option>
              <option value="CARD">Card</option>
            </select>
          </div>
        </div>

        {/* Quick Medicine Picker */}
        <div className="rounded-2xl bg-[#f3f7fb] border border-[#dae3ee] p-4 space-y-3">
          <div className="relative">
            <Search className="h-4 w-4 text-[#5a6a80] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={medSearch}
              onChange={(e) => setMedSearch(e.target.value)}
              placeholder="Search inventory to add medicine to bill..."
              className="w-full rounded-xl border border-[#dae3ee] bg-white pl-10 pr-3 py-2 text-sm"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
            {matchingMeds.map((m) => (
              <button
                key={String(m.id)}
                type="button"
                onClick={() => addMedicineLine(m)}
                className="text-left rounded-xl border border-[#dae3ee] bg-white px-3.5 py-2.5 hover:bg-[#ddeffc] transition-colors flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-[#0e1c33]">
                    {String(m.medicineName)}
                  </p>
                  <p className="text-[11px] text-[#5a6a80]">
                    Stock: {String(m.quantity)} · ₹{Number(m.sellingPrice).toFixed(2)}
                  </p>
                </div>
                <Plus className="h-4 w-4 shrink-0 text-[#0b1f3f]" />
              </button>
            ))}
          </div>
        </div>

        {/* Bill Lines */}
        {lines.length > 0 && (
          <div className="overflow-x-auto rounded-2xl border border-[#dae3ee]">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-[#f3f7fb] border-b border-[#dae3ee] text-xs uppercase text-[#5a6a80]">
                <tr>
                  <th className="px-3 py-2.5">Medicine</th>
                  <th className="px-3 py-2.5">Batch</th>
                  <th className="px-3 py-2.5 w-24">Qty</th>
                  <th className="px-3 py-2.5 w-28">Rate (₹)</th>
                  <th className="px-3 py-2.5 w-28">GST %</th>
                  <th className="px-3 py-2.5 text-right">Total (₹)</th>
                  <th className="px-3 py-2.5"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#dae3ee]">
                {lines.map((l, idx) => {
                  const rowTotal =
                    l.quantity * l.unitPrice * (1 + l.gstPercent / 100);
                  return (
                    <tr key={l.medicineId}>
                      <td className="px-3 py-2.5 font-medium">
                        {l.medicineName}
                        <span className="block text-[11px] text-[#5a6a80]">
                          Avail: {l.availableQty} · MRP ₹{l.mrp.toFixed(2)}
                        </span>
                      </td>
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
                          className="w-24 rounded-lg border border-[#dae3ee] px-2 py-1 text-xs"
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
                          className="w-20 rounded-lg border border-[#dae3ee] px-2 py-1 text-xs"
                        />
                      </td>
                      <td className="px-3 py-2.5">
                        <input
                          type="number"
                          step="0.01"
                          min={0}
                          value={l.unitPrice}
                          onChange={(e) =>
                            setLines((prev) =>
                              prev.map((x, i) =>
                                i === idx
                                  ? { ...x, unitPrice: Number(e.target.value) }
                                  : x
                              )
                            )
                          }
                          className="w-24 rounded-lg border border-[#dae3ee] px-2 py-1 text-xs"
                        />
                      </td>
                      <td className="px-3 py-2.5">
                        <select
                          value={l.gstPercent}
                          onChange={(e) =>
                            setLines((prev) =>
                              prev.map((x, i) =>
                                i === idx
                                  ? { ...x, gstPercent: Number(e.target.value) }
                                  : x
                              )
                            )
                          }
                          className="rounded-lg border border-[#dae3ee] bg-white py-1 text-xs"
                        >
                          <option value={0}>0%</option>
                          <option value={5}>5%</option>
                          <option value={12}>12%</option>
                          <option value={18}>18%</option>
                        </select>
                      </td>
                      <td className="px-3 py-2.5 text-right font-semibold">
                        ₹{rowTotal.toFixed(2)}
                      </td>
                      <td className="px-3 py-2.5 text-right">
                        <button
                          type="button"
                          onClick={() =>
                            setLines((prev) => prev.filter((_, i) => i !== idx))
                          }
                          className="text-red-600 hover:bg-red-50 p-1.5 rounded-full"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-t border-[#dae3ee] pt-4">
          <div className="space-y-2 text-xs">
            <div className="flex items-center gap-2">
              <label className="text-[#5a6a80]">Discount %:</label>
              <input
                type="number"
                min={0}
                max={100}
                value={discountPercent}
                onChange={(e) => setDiscountPercent(Number(e.target.value))}
                className="w-20 rounded-lg border border-[#dae3ee] px-2.5 py-1"
              />
            </div>
            <label className="flex items-center gap-2 text-[#5a6a80]">
              <input
                type="checkbox"
                checked={deductStock}
                onChange={(e) => setDeductStock(e.target.checked)}
              />
              Auto-deduct sold quantities from draft inventory
            </label>
          </div>

          <div className="text-right space-y-1 text-sm">
            <p className="text-xs text-[#5a6a80]">
              Subtotal: ₹{subtotal.toFixed(2)} · GST: ₹{taxAmount.toFixed(2)}
            </p>
            <p className="font-serif text-[28px] text-[#0e1c33]">
              Total: ₹{grandTotal.toFixed(2)}
            </p>
            <button
              type="submit"
              disabled={submitting || lines.length === 0}
              className="inline-flex items-center gap-2 rounded-full bg-[#0b1f3f] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#1d3661] disabled:opacity-40"
            >
              <Receipt className="h-4 w-4" />
              {submitting ? "Generating..." : "Generate Bill"}
            </button>
          </div>
        </div>
      </form>

      {/* Recent Bills Register */}
      <div className="no-print rounded-3xl border border-[#dae3ee] bg-white p-6 space-y-4">
        <h3 className="font-serif text-[24px] text-[#0e1c33]">
          Recent Counter Bills ({bills.length})
        </h3>
        {bills.length === 0 ? (
          <p className="text-sm text-[#5a6a80]">No bills generated yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="border-b border-[#dae3ee] text-xs uppercase text-[#5a6a80]">
                <tr>
                  <th className="py-2.5 pr-4">Invoice No.</th>
                  <th className="py-2.5 pr-4">Customer</th>
                  <th className="py-2.5 pr-4">Items</th>
                  <th className="py-2.5 pr-4">Mode</th>
                  <th className="py-2.5 pr-4 text-right">Total (₹)</th>
                  <th className="py-2.5 pr-4">Date (IST)</th>
                  <th className="py-2.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#dae3ee]">
                {bills.map((b) => (
                  <tr key={b.id}>
                    <td className="py-2.5 pr-4 font-mono font-semibold text-[#0b1f3f]">
                      {b.billNumber}
                    </td>
                    <td className="py-2.5 pr-4">{b.customerName || "Walk-in"}</td>
                    <td className="py-2.5 pr-4">{b.items.length}</td>
                    <td className="py-2.5 pr-4">{b.paymentMode}</td>
                    <td className="py-2.5 pr-4 text-right font-semibold">
                      ₹{b.grandTotal.toFixed(2)}
                    </td>
                    <td className="py-2.5 pr-4 text-xs text-[#5a6a80]">
                      {formatIST(b.createdAt, "en")}
                    </td>
                    <td className="py-2.5 text-right">
                      <button
                        type="button"
                        onClick={() => setActiveInvoice(b)}
                        className="rounded-full border border-[#dae3ee] px-3 py-1 text-xs font-medium hover:bg-[#ddeffc]"
                      >
                        View / Print
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
