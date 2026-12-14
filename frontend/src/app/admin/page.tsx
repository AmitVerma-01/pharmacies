"use client";

import { useCallback, useEffect, useState } from "react";
import {
  AlertTriangle,
  Building2,
  CheckCircle2,
  ClipboardCheck,
  Download,
  FileBadge2,
  FileSpreadsheet,
  Globe,
  HelpCircle,
  LayoutDashboard,
  LogOut,
  Pill,
  Plus,
  Printer,
  QrCode,
  RefreshCw,
  RotateCcw,
  Tag,
  Trash2,
  Upload,
  UserCheck,
} from "lucide-react";
import { AdminLoginCard } from "@/components/AdminLoginCard";
import { formatIST } from "@/lib/time";

type TabId =
  | "overview"
  | "profile"
  | "licences"
  | "pharmacists"
  | "inventory"
  | "prices"
  | "import"
  | "weekly"
  | "qr"
  | "settings"
  | "checklist"
  | "support";

interface AdminOverview {
  session: { name: string; email: string; role: string };
  pharmacy: Record<string, unknown>;
  stats: {
    totalMedicines: number;
    availableMedicines: number;
    outOfStockMedicines: number;
    draftChanges: number;
    registeredPharmacists: number;
    activeLicences: number;
    freshness: { status: string; daysSinceUpdate: number | null };
  };
  licences: Array<Record<string, unknown>>;
  pharmacists: Array<Record<string, unknown>>;
  inventory: Array<Record<string, unknown>>;
  snapshots: Array<Record<string, unknown>>;
  priceHistory: Array<Record<string, unknown>>;
  importJobs: Array<Record<string, unknown>>;
  settings: Record<string, unknown> | null;
  domains: Array<Record<string, unknown>>;
  qrCode: Record<string, unknown> | null;
  tickets: Array<Record<string, unknown>>;
  notifications: Array<Record<string, unknown>>;
  readiness: {
    readinessPercent: number;
    completeCount: number;
    applicableCount: number;
    disclaimer: string;
    disclaimerHi: string;
    items: Array<{
      ruleCode: string;
      title: string;
      titleHi: string;
      status: string;
      detail: string;
    }>;
  };
}

export default function PharmacyAdminPage() {
  const [data, setData] = useState<AdminOverview | null>(null);
  const [authRequired, setAuthRequired] = useState(false);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<TabId>("overview");
  const [lang, setLang] = useState<"en" | "hi">("en");
  const [toast, setToast] = useState<string>("");

  // Forms state
  const [medForm, setMedForm] = useState({
    medicineName: "",
    brandName: "",
    genericName: "",
    saltComposition: "",
    manufacturer: "",
    strength: "",
    dosageForm: "Tablet",
    packSize: "10 Tablets / Strip",
    category: "General",
    quantity: 50,
    availabilityStatus: "IN_STOCK",
    mrp: 100,
    sellingPrice: 95,
    ptr: 70,
    ptc: 95,
    unitType: "Strip",
  });

  const [licForm, setLicForm] = useState({
    firmName: "",
    holderName: "",
    licenceNumber: "",
    formType: "Form 20 (Retail Sale)",
    issuingAuthority: "Assistant Commissioner (Drugs), UPFSDA",
    issueDate: "2024-01-01",
    validUntil: "2029-01-01",
    premisesAddress: "",
  });

  const [phForm, setPhForm] = useState({
    fullName: "",
    registrationNumber: "",
    qualification: "B.Pharm",
    designation: "Registered Pharmacist",
    workingHours: "9:00 AM – 6:00 PM",
    consentGranted: true,
    consentPhotoGranted: true,
  });

  const [importFile, setImportFile] = useState<File | null>(null);
  const [importStrategy, setImportStrategy] = useState<"MERGE" | "REPLACE">("MERGE");
  const [importPreview, setImportPreview] = useState<{
    totalRows: number;
    validRows: Array<Record<string, unknown>>;
    errors: Array<{ rowNumber: number; field: string; message: string }>;
  } | null>(null);

  const [ticketForm, setTicketForm] = useState({
    subject: "",
    message: "",
    priority: "NORMAL",
  });

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 4000);
  };

  const loadOverview = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/overview");
      if (res.status === 401 || res.status === 403) {
        setAuthRequired(true);
        setData(null);
        return;
      }
      if (!res.ok) throw new Error("Failed to load overview");
      const json = (await res.json()) as AdminOverview;
      setData(json);
      setAuthRequired(false);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/admin/overview")
      .then(async (res) => {
        if (!active) return;
        if (res.status === 401 || res.status === 403) {
          setAuthRequired(true);
          setData(null);
          return;
        }
        if (res.ok) {
          setData((await res.json()) as AdminOverview);
          setAuthRequired(false);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setData(null);
    setAuthRequired(true);
  };

  if (loading && !data && !authRequired) {
    return (
      <div className="p-12 text-center text-sm text-[#475569]">
        Loading Pharmacy Admin Dashboard...
      </div>
    );
  }

  if (authRequired || !data) {
    return (
      <div className="px-4 py-8 bg-[#f8fafc] min-h-[70vh]">
        <AdminLoginCard
          title="Pharmacy Admin Portal"
          subtitle="Manage drug licences, pharmacists, medicine stock, and UPFSDA disclosures."
          onSuccess={loadOverview}
          defaultRole="RETAIL"
        />
      </div>
    );
  }

  const p = data.pharmacy;
  const s = data.settings || {};

  const navItems: Array<{ id: TabId; labelEn: string; labelHi: string; icon: React.ReactNode }> = [
    { id: "overview", labelEn: "Overview", labelHi: "अवलोकन", icon: <LayoutDashboard className="h-4 w-4" /> },
    { id: "profile", labelEn: "Pharmacy Profile", labelHi: "फार्मेसी प्रोफ़ाइल", icon: <Building2 className="h-4 w-4" /> },
    { id: "licences", labelEn: "Drug Licences", labelHi: "ड्रग लाइसेंस", icon: <FileBadge2 className="h-4 w-4" /> },
    { id: "pharmacists", labelEn: "Pharmacists", labelHi: "फार्मासिस्ट", icon: <UserCheck className="h-4 w-4" /> },
    { id: "inventory", labelEn: "Medicine Inventory", labelHi: "दवा इन्वेंट्री", icon: <Pill className="h-4 w-4" /> },
    { id: "prices", labelEn: "Price Management", labelHi: "मूल्य प्रबंधन", icon: <Tag className="h-4 w-4" /> },
    { id: "import", labelEn: "Bulk Import", labelHi: "बल्क इम्पोर्ट", icon: <FileSpreadsheet className="h-4 w-4" /> },
    { id: "weekly", labelEn: "Weekly Updates", labelHi: "साप्ताहिक अपडेट", icon: <RefreshCw className="h-4 w-4" /> },
    { id: "qr", labelEn: "QR Code & Poster", labelHi: "QR कोड एवं पोस्टर", icon: <QrCode className="h-4 w-4" /> },
    { id: "settings", labelEn: "Website Settings", labelHi: "वेबसाइट सेटिंग्स", icon: <Globe className="h-4 w-4" /> },
    { id: "checklist", labelEn: "Disclosure Checklist", labelHi: "प्रकटीकरण जांच", icon: <ClipboardCheck className="h-4 w-4" /> },
    { id: "support", labelEn: "Support", labelHi: "सहायता", icon: <HelpCircle className="h-4 w-4" /> },
  ];

  const handlePublishAction = async (
    action: "PUBLISH" | "CONFIRM_UNCHANGED" | "ROLLBACK",
    rollbackSnapshotId?: string
  ) => {
    const res = await fetch("/api/admin/inventory/publish", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action, rollbackSnapshotId }),
    });
    if (res.ok) {
      showToast(
        action === "PUBLISH"
          ? "Weekly inventory snapshot published to public website!"
          : action === "CONFIRM_UNCHANGED"
            ? "Inventory review confirmed (IST)."
            : "Rolled back to selected snapshot!"
      );
      loadOverview();
    }
  };

  const handleAddMedicine = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/inventory", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...medForm,
        quantity: Number(medForm.quantity),
        mrp: Number(medForm.mrp),
        sellingPrice: Number(medForm.sellingPrice),
        ptr: p.pharmacyType === "HOSPITAL" ? Number(medForm.ptr) : undefined,
        ptc: p.pharmacyType === "HOSPITAL" ? Number(medForm.ptc) : undefined,
      }),
    });
    if (res.ok) {
      showToast("Medicine saved to draft inventory. Publish snapshot to update public site.");
      setMedForm((f) => ({ ...f, medicineName: "", brandName: "", genericName: "" }));
      loadOverview();
    } else {
      showToast("Failed to save medicine. Check required fields.");
    }
  };

  const handleBulkPreview = async () => {
    if (!importFile) return;
    const fd = new FormData();
    fd.append("file", importFile);
    fd.append("mode", "preview");
    fd.append("strategy", importStrategy);
    const res = await fetch("/api/admin/inventory/import", {
      method: "POST",
      body: fd,
    });
    const json = await res.json();
    if (res.ok) {
      setImportPreview(json);
    } else {
      showToast(json.error || "Failed to parse file");
    }
  };

  const handleBulkCommit = async (allowPartial: boolean) => {
    if (!importFile) return;
    const fd = new FormData();
    fd.append("file", importFile);
    fd.append("mode", "commit");
    fd.append("strategy", importStrategy);
    fd.append("allowPartial", String(allowPartial));
    const res = await fetch("/api/admin/inventory/import", {
      method: "POST",
      body: fd,
    });
    const json = await res.json();
    if (res.ok) {
      showToast(`Imported ${json.importedCount} medicines into draft inventory!`);
      setImportPreview(null);
      setImportFile(null);
      loadOverview();
    } else {
      showToast(json.message || json.error || "Import failed");
    }
  };

  return (
    <div className="min-h-screen bg-[#f8fafc]">
      {/* Top Bar */}
      <div className="no-print bg-white border-b border-[#dbe4ee] px-4 sm:px-8 py-3 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#0f766e]">
            {lang === "hi" ? "फार्मेसी एडमिन डैशबोर्ड" : "Pharmacy Admin Dashboard"}
          </p>
          <h1 className="font-serif text-xl sm:text-2xl text-[#0e1c33]">
            {String(p.name)}
          </h1>
        </div>

        <div className="flex items-center gap-3 text-xs">
          <div className="inline-flex rounded-lg border border-[#dbe4ee] overflow-hidden">
            <button
              type="button"
              onClick={() => setLang("en")}
              className={`px-2.5 py-1 font-medium ${lang === "en" ? "bg-[#0f766e] text-white" : "bg-white"}`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => setLang("hi")}
              className={`px-2.5 py-1 font-medium ${lang === "hi" ? "bg-[#0f766e] text-white" : "bg-white"}`}
            >
              हिन्दी
            </button>
          </div>
          <span className="hidden sm:inline text-[#475569]">
            {data.session.name} ({data.session.role})
          </span>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#dbe4ee] px-3 py-1.5 font-medium hover:bg-slate-50"
          >
            <LogOut className="h-3.5 w-3.5" />
            Logout
          </button>
        </div>
      </div>

      {toast && (
        <div className="no-print mx-4 sm:mx-8 mt-4 rounded-xl bg-[#0f766e] text-white px-4 py-3 text-sm font-medium shadow-sm">
          {toast}
        </div>
      )}

      <div className="mx-auto max-w-[1440px] px-4 sm:px-8 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Sidebar */}
        <aside className="no-print lg:col-span-3">
          <nav className="rounded-2xl border border-[#dbe4ee] bg-white p-2 space-y-1">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`w-full flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                  tab === item.id
                    ? "bg-[#ecfdf5] text-[#0f766e]"
                    : "text-[#0e1c33] hover:bg-slate-50"
                }`}
              >
                {item.icon}
                <span>{lang === "hi" ? item.labelHi : item.labelEn}</span>
              </button>
            ))}
          </nav>
        </aside>

        {/* Main Panel */}
        <section className="lg:col-span-9 space-y-6">
          {tab === "overview" && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="rounded-2xl border border-[#dbe4ee] bg-white p-4">
                  <p className="text-xs text-[#475569]">Total Medicines</p>
                  <p className="mt-1 text-2xl font-bold text-[#0e1c33]">
                    {data.stats.totalMedicines}
                  </p>
                </div>
                <div className="rounded-2xl border border-[#dbe4ee] bg-white p-4">
                  <p className="text-xs text-[#475569]">Available</p>
                  <p className="mt-1 text-2xl font-bold text-[#0f766e]">
                    {data.stats.availableMedicines}
                  </p>
                </div>
                <div className="rounded-2xl border border-[#dbe4ee] bg-white p-4">
                  <p className="text-xs text-[#475569]">Out of Stock</p>
                  <p className="mt-1 text-2xl font-bold text-red-600">
                    {data.stats.outOfStockMedicines}
                  </p>
                </div>
                <div className="rounded-2xl border border-[#dbe4ee] bg-white p-4">
                  <p className="text-xs text-[#475569]">Disclosure Readiness</p>
                  <p className="mt-1 text-2xl font-bold text-[#0b4f8a]">
                    {data.readiness.readinessPercent}%
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="rounded-2xl border border-[#dbe4ee] bg-white p-5 space-y-2 text-sm">
                  <h2 className="font-serif text-xl text-[#0e1c33]">
                    Weekly Stock Publication Status
                  </h2>
                  <p className="text-[#475569]">
                    Last Published:{" "}
                    <strong className="text-[#0e1c33]">
                      {formatIST(p.lastStockPublishedAt as string | null, lang)}
                    </strong>
                  </p>
                  <p className="text-[#475569]">
                    Next Recommended Update:{" "}
                    <strong className="text-[#0b4f8a]">
                      {formatIST(p.nextRecommendedUpdateAt as string | null, lang)}
                    </strong>
                  </p>
                  <p className="text-xs font-semibold text-[#0f766e]">
                    Freshness: {data.stats.freshness.status} · Draft Changes:{" "}
                    {data.stats.draftChanges}
                  </p>
                  <div className="pt-2 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => handlePublishAction("PUBLISH")}
                      className="rounded-xl bg-[#0f766e] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0d655e]"
                    >
                      Publish Weekly Snapshot
                    </button>
                    <button
                      type="button"
                      onClick={() => handlePublishAction("CONFIRM_UNCHANGED")}
                      className="rounded-xl border border-[#dbe4ee] px-4 py-2 text-xs font-semibold text-[#0e1c33] hover:bg-slate-50"
                    >
                      Confirm Unchanged
                    </button>
                  </div>
                </div>

                <div className="rounded-2xl border border-[#dbe4ee] bg-white p-5 space-y-2 text-sm">
                  <h2 className="font-serif text-xl text-[#0e1c33]">
                    Statutory & Website Summary
                  </h2>
                  <p>
                    Registered Pharmacists: <strong>{data.stats.registeredPharmacists}</strong>
                  </p>
                  <p>
                    Active Drug Licences: <strong>{data.stats.activeLicences}</strong>
                  </p>
                  <p>
                    Website Status:{" "}
                    <strong className="text-[#0f766e]">
                      {s.isPublished ? "Published (Public)" : "Unpublished"}
                    </strong>
                  </p>
                  <p className="text-xs text-[#475569]">
                    Primary Domain: {String(data.domains[0]?.domainName || "")}
                  </p>
                </div>
              </div>
            </div>
          )}

          {tab === "profile" && (
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                const fd = new FormData(e.currentTarget);
                const payload = Object.fromEntries(fd.entries());
                const res = await fetch("/api/admin/profile", {
                  method: "PUT",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify(payload),
                });
                if (res.ok) {
                  showToast("Pharmacy profile updated.");
                  loadOverview();
                } else {
                  showToast("Failed to update profile. Check 6-digit PIN code.");
                }
              }}
              className="rounded-2xl border border-[#dbe4ee] bg-white p-6 space-y-4"
            >
              <h2 className="font-serif text-2xl text-[#0e1c33]">
                Pharmacy & Licensed Premises Profile
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div>
                  <label className="block text-xs text-[#475569] mb-1">Registered Firm Name</label>
                  <input name="name" defaultValue={String(p.name || "")} required className="w-full rounded-lg border border-[#dbe4ee] px-3 py-2" />
                </div>
                <div>
                  <label className="block text-xs text-[#475569] mb-1">Hindi Name (Optional)</label>
                  <input name="nameHi" defaultValue={String(p.nameHi || "")} className="w-full rounded-lg border border-[#dbe4ee] px-3 py-2" />
                </div>
                <div>
                  <label className="block text-xs text-[#475569] mb-1">Pharmacy Type</label>
                  <select name="pharmacyType" defaultValue={String(p.pharmacyType)} className="w-full rounded-lg border border-[#dbe4ee] px-3 py-2 bg-white">
                    <option value="RETAIL">Standalone Retail Pharmacy</option>
                    <option value="HOSPITAL">Hospital-Based Pharmacy</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-[#475569] mb-1">Licence Holder Name</label>
                  <input name="licenceHolderName" defaultValue={String(p.licenceHolderName || "")} required className="w-full rounded-lg border border-[#dbe4ee] px-3 py-2" />
                </div>
                <div>
                  <label className="block text-xs text-[#475569] mb-1">Phone</label>
                  <input name="phone" defaultValue={String(p.phone || "")} required className="w-full rounded-lg border border-[#dbe4ee] px-3 py-2" />
                </div>
                <div>
                  <label className="block text-xs text-[#475569] mb-1">Email</label>
                  <input name="email" type="email" defaultValue={String(p.email || "")} required className="w-full rounded-lg border border-[#dbe4ee] px-3 py-2" />
                </div>
                <div>
                  <label className="block text-xs text-[#475569] mb-1">Opening Hours</label>
                  <input name="openingHours" defaultValue={String(p.openingHours || "")} required className="w-full rounded-lg border border-[#dbe4ee] px-3 py-2" />
                </div>
                <div>
                  <label className="block text-xs text-[#475569] mb-1">Shop / Building No.</label>
                  <input name="shopBuildingNo" defaultValue={String(p.shopBuildingNo || "")} required className="w-full rounded-lg border border-[#dbe4ee] px-3 py-2" />
                </div>
                <div>
                  <label className="block text-xs text-[#475569] mb-1">Street</label>
                  <input name="street" defaultValue={String(p.street || "")} required className="w-full rounded-lg border border-[#dbe4ee] px-3 py-2" />
                </div>
                <div>
                  <label className="block text-xs text-[#475569] mb-1">Locality</label>
                  <input name="locality" defaultValue={String(p.locality || "")} required className="w-full rounded-lg border border-[#dbe4ee] px-3 py-2" />
                </div>
                <div>
                  <label className="block text-xs text-[#475569] mb-1">City</label>
                  <input name="city" defaultValue={String(p.city || "")} required className="w-full rounded-lg border border-[#dbe4ee] px-3 py-2" />
                </div>
                <div>
                  <label className="block text-xs text-[#475569] mb-1">District</label>
                  <input name="district" defaultValue={String(p.district || "")} required className="w-full rounded-lg border border-[#dbe4ee] px-3 py-2" />
                </div>
                <div>
                  <label className="block text-xs text-[#475569] mb-1">State</label>
                  <input name="state" defaultValue={String(p.state || "Uttar Pradesh")} required className="w-full rounded-lg border border-[#dbe4ee] px-3 py-2" />
                </div>
                <div>
                  <label className="block text-xs text-[#475569] mb-1">PIN Code (6 digits)</label>
                  <input name="pinCode" defaultValue={String(p.pinCode || "")} required className="w-full rounded-lg border border-[#dbe4ee] px-3 py-2" />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs text-[#475569] mb-1">Google Maps URL</label>
                  <input name="googleMapsUrl" defaultValue={String(p.googleMapsUrl || "")} className="w-full rounded-lg border border-[#dbe4ee] px-3 py-2" />
                </div>
              </div>
              <button
                type="submit"
                className="rounded-xl bg-[#0f766e] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0d655e]"
              >
                Save Premises Profile
              </button>
            </form>
          )}

          {tab === "licences" && (
            <div className="space-y-6">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const res = await fetch("/api/admin/licences", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                      ...licForm,
                      firmName: licForm.firmName || String(p.name),
                      holderName: licForm.holderName || String(p.licenceHolderName),
                      premisesAddress: licForm.premisesAddress || String(p.fullAddress),
                    }),
                  });
                  if (res.ok) {
                    showToast("Drug licence added.");
                    setLicForm((f) => ({ ...f, licenceNumber: "" }));
                    loadOverview();
                  }
                }}
                className="rounded-2xl border border-[#dbe4ee] bg-white p-6 space-y-4"
              >
                <h2 className="font-serif text-2xl text-[#0e1c33]">Add Drug Licence</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                  <input
                    placeholder="Licence Number (e.g. UP-LKO-20-2026-001)"
                    required
                    value={licForm.licenceNumber}
                    onChange={(e) => setLicForm({ ...licForm, licenceNumber: e.target.value })}
                    className="rounded-lg border border-[#dbe4ee] px-3 py-2"
                  />
                  <input
                    placeholder="Form Type (e.g. Form 20 / Form 21)"
                    required
                    value={licForm.formType}
                    onChange={(e) => setLicForm({ ...licForm, formType: e.target.value })}
                    className="rounded-lg border border-[#dbe4ee] px-3 py-2"
                  />
                  <input
                    placeholder="Issuing Authority"
                    required
                    value={licForm.issuingAuthority}
                    onChange={(e) => setLicForm({ ...licForm, issuingAuthority: e.target.value })}
                    className="rounded-lg border border-[#dbe4ee] px-3 py-2"
                  />
                  <input
                    type="date"
                    value={licForm.validUntil}
                    onChange={(e) => setLicForm({ ...licForm, validUntil: e.target.value })}
                    className="rounded-lg border border-[#dbe4ee] px-3 py-2"
                  />
                </div>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#0f766e] px-4 py-2 text-sm font-semibold text-white"
                >
                  <Plus className="h-4 w-4" />
                  Add Licence
                </button>
              </form>

              <div className="space-y-3">
                {data.licences.map((lic) => (
                  <div
                    key={String(lic.id)}
                    className="rounded-2xl border border-[#dbe4ee] bg-white p-4 flex items-center justify-between gap-4"
                  >
                    <div>
                      <p className="font-semibold text-[#0e1c33]">{String(lic.licenceNumber)}</p>
                      <p className="text-xs text-[#475569]">
                        {String(lic.formType)} · {String(lic.issuingAuthority)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        await fetch(`/api/admin/licences?id=${lic.id}`, { method: "DELETE" });
                        loadOverview();
                      }}
                      className="text-red-600 hover:bg-red-50 p-2 rounded-lg"
                      aria-label="Delete licence"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === "pharmacists" && (
            <div className="space-y-6">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const res = await fetch("/api/admin/pharmacists", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(phForm),
                  });
                  if (res.ok) {
                    showToast("Registered pharmacist added with publication consent.");
                    setPhForm((f) => ({ ...f, fullName: "", registrationNumber: "" }));
                    loadOverview();
                  }
                }}
                className="rounded-2xl border border-[#dbe4ee] bg-white p-6 space-y-4"
              >
                <h2 className="font-serif text-2xl text-[#0e1c33]">
                  Add Appointed Pharmacist
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                  <input
                    placeholder="Full Name"
                    required
                    value={phForm.fullName}
                    onChange={(e) => setPhForm({ ...phForm, fullName: e.target.value })}
                    className="rounded-lg border border-[#dbe4ee] px-3 py-2"
                  />
                  <input
                    placeholder="UPPC Registration No. (e.g. UPPC-54321)"
                    required
                    value={phForm.registrationNumber}
                    onChange={(e) => setPhForm({ ...phForm, registrationNumber: e.target.value })}
                    className="rounded-lg border border-[#dbe4ee] px-3 py-2"
                  />
                  <input
                    placeholder="Qualification (e.g. B.Pharm)"
                    required
                    value={phForm.qualification}
                    onChange={(e) => setPhForm({ ...phForm, qualification: e.target.value })}
                    className="rounded-lg border border-[#dbe4ee] px-3 py-2"
                  />
                  <input
                    placeholder="Working Hours"
                    required
                    value={phForm.workingHours}
                    onChange={(e) => setPhForm({ ...phForm, workingHours: e.target.value })}
                    className="rounded-lg border border-[#dbe4ee] px-3 py-2"
                  />
                </div>
                <label className="flex items-center gap-2 text-xs text-[#475569]">
                  <input
                    type="checkbox"
                    checked={phForm.consentGranted}
                    onChange={(e) =>
                      setPhForm({
                        ...phForm,
                        consentGranted: e.target.checked,
                        consentPhotoGranted: e.target.checked,
                      })
                    }
                  />
                  Publication consent recorded (never collect Aadhaar/PAN/residential address)
                </label>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#0f766e] px-4 py-2 text-sm font-semibold text-white"
                >
                  <Plus className="h-4 w-4" />
                  Add Pharmacist
                </button>
              </form>

              <div className="space-y-3">
                {data.pharmacists.map((ph) => (
                  <div
                    key={String(ph.id)}
                    className="rounded-2xl border border-[#dbe4ee] bg-white p-4 flex items-center justify-between gap-4"
                  >
                    <div>
                      <p className="font-semibold text-[#0e1c33]">{String(ph.fullName)}</p>
                      <p className="text-xs text-[#475569]">
                        {String(ph.registrationNumber)} · {String(ph.qualification)} ·{" "}
                        {String(ph.workingHours)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        await fetch(`/api/admin/pharmacists?id=${ph.id}`, { method: "DELETE" });
                        loadOverview();
                      }}
                      className="text-red-600 hover:bg-red-50 p-2 rounded-lg"
                      aria-label="Remove pharmacist"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {(tab === "inventory" || tab === "prices") && (
            <div className="space-y-6">
              <form
                onSubmit={handleAddMedicine}
                className="rounded-2xl border border-[#dbe4ee] bg-white p-6 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="font-serif text-2xl text-[#0e1c33]">
                    {tab === "prices" ? "Manage Medicine PTR / PTC / MRP" : "Add / Update Medicine Stock"}
                  </h2>
                  <button
                    type="button"
                    onClick={() => handlePublishAction("PUBLISH")}
                    className="rounded-xl bg-[#0b4f8a] px-4 py-2 text-xs font-semibold text-white hover:bg-[#093f6e]"
                  >
                    Publish Draft Changes Now
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
                  <input
                    placeholder="Medicine Name *"
                    required
                    value={medForm.medicineName}
                    onChange={(e) => setMedForm({ ...medForm, medicineName: e.target.value })}
                    className="rounded-lg border border-[#dbe4ee] px-3 py-2"
                  />
                  <input
                    placeholder="Brand Name *"
                    required
                    value={medForm.brandName}
                    onChange={(e) => setMedForm({ ...medForm, brandName: e.target.value })}
                    className="rounded-lg border border-[#dbe4ee] px-3 py-2"
                  />
                  <input
                    placeholder="Generic Name *"
                    required
                    value={medForm.genericName}
                    onChange={(e) => setMedForm({ ...medForm, genericName: e.target.value })}
                    className="rounded-lg border border-[#dbe4ee] px-3 py-2"
                  />
                  <input
                    placeholder="Salt / Composition *"
                    required
                    value={medForm.saltComposition}
                    onChange={(e) => setMedForm({ ...medForm, saltComposition: e.target.value })}
                    className="rounded-lg border border-[#dbe4ee] px-3 py-2"
                  />
                  <input
                    placeholder="Manufacturer *"
                    required
                    value={medForm.manufacturer}
                    onChange={(e) => setMedForm({ ...medForm, manufacturer: e.target.value })}
                    className="rounded-lg border border-[#dbe4ee] px-3 py-2"
                  />
                  <input
                    placeholder="Strength (e.g. 500 mg) *"
                    required
                    value={medForm.strength}
                    onChange={(e) => setMedForm({ ...medForm, strength: e.target.value })}
                    className="rounded-lg border border-[#dbe4ee] px-3 py-2"
                  />
                  <input
                    type="number"
                    placeholder="Quantity"
                    min={0}
                    required
                    value={medForm.quantity}
                    onChange={(e) => setMedForm({ ...medForm, quantity: Number(e.target.value) })}
                    className="rounded-lg border border-[#dbe4ee] px-3 py-2"
                  />
                  <input
                    type="number"
                    step="0.01"
                    placeholder="MRP (INR)"
                    required
                    value={medForm.mrp}
                    onChange={(e) => setMedForm({ ...medForm, mrp: Number(e.target.value) })}
                    className="rounded-lg border border-[#dbe4ee] px-3 py-2"
                  />
                  <input
                    type="number"
                    step="0.01"
                    placeholder="Selling Price (INR)"
                    required
                    value={medForm.sellingPrice}
                    onChange={(e) => setMedForm({ ...medForm, sellingPrice: Number(e.target.value) })}
                    className="rounded-lg border border-[#dbe4ee] px-3 py-2"
                  />
                  {p.pharmacyType === "HOSPITAL" && (
                    <>
                      <input
                        type="number"
                        step="0.01"
                        placeholder="PTR (INR)"
                        value={medForm.ptr}
                        onChange={(e) => setMedForm({ ...medForm, ptr: Number(e.target.value) })}
                        className="rounded-lg border border-[#dbe4ee] px-3 py-2"
                      />
                      <input
                        type="number"
                        step="0.01"
                        placeholder="PTC (INR)"
                        value={medForm.ptc}
                        onChange={(e) => setMedForm({ ...medForm, ptc: Number(e.target.value) })}
                        className="rounded-lg border border-[#dbe4ee] px-3 py-2"
                      />
                      <input
                        placeholder="Unit (Strip / Vial / Bottle)"
                        value={medForm.unitType}
                        onChange={(e) => setMedForm({ ...medForm, unitType: e.target.value })}
                        className="rounded-lg border border-[#dbe4ee] px-3 py-2"
                      />
                    </>
                  )}
                </div>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#0f766e] px-4 py-2 text-sm font-semibold text-white"
                >
                  <Plus className="h-4 w-4" />
                  Save to Draft Inventory
                </button>
              </form>

              <div className="overflow-x-auto rounded-2xl border border-[#dbe4ee] bg-white">
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead className="bg-[#f8fafc] border-b border-[#dbe4ee] text-xs uppercase text-[#475569]">
                    <tr>
                      <th className="px-4 py-3">Medicine</th>
                      <th className="px-4 py-3">Generic</th>
                      <th className="px-4 py-3 text-right">Qty</th>
                      <th className="px-4 py-3 text-right">MRP (₹)</th>
                      {p.pharmacyType === "HOSPITAL" && (
                        <>
                          <th className="px-4 py-3 text-right">PTR (₹)</th>
                          <th className="px-4 py-3 text-right">PTC (₹)</th>
                        </>
                      )}
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#dbe4ee]">
                    {data.inventory.map((m) => (
                      <tr key={String(m.id)}>
                        <td className="px-4 py-3 font-medium">
                          {String(m.medicineName)}
                          {Boolean(m.isDraft) && (
                            <span className="ml-2 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-900">
                              Draft
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-[#475569]">{String(m.genericName)}</td>
                        <td className="px-4 py-3 text-right font-mono">{String(m.quantity)}</td>
                        <td className="px-4 py-3 text-right">₹{Number(m.mrp).toFixed(2)}</td>
                        {p.pharmacyType === "HOSPITAL" && (
                          <>
                            <td className="px-4 py-3 text-right">
                              {m.ptr ? `₹${Number(m.ptr).toFixed(2)}` : "—"}
                            </td>
                            <td className="px-4 py-3 text-right">
                              {m.ptc ? `₹${Number(m.ptc).toFixed(2)}` : "—"}
                            </td>
                          </>
                        )}
                        <td className="px-4 py-3 text-xs">{String(m.availabilityStatus)}</td>
                        <td className="px-4 py-3 text-right">
                          <button
                            type="button"
                            onClick={async () => {
                              await fetch(`/api/admin/inventory?id=${m.id}`, { method: "DELETE" });
                              loadOverview();
                            }}
                            className="text-red-600 hover:underline text-xs"
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === "import" && (
            <div className="rounded-2xl border border-[#dbe4ee] bg-white p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-serif text-2xl text-[#0e1c33]">
                    Bulk Inventory Import (CSV / XLSX)
                  </h2>
                  <p className="text-xs text-[#475569]">
                    Download a sample template, upload your file, preview validation errors, and import transactionally.
                  </p>
                </div>
                <div className="flex gap-2">
                  <a
                    href="/api/admin/inventory/import?template=csv"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#dbe4ee] px-3 py-1.5 text-xs font-medium hover:bg-slate-50"
                  >
                    <Download className="h-3.5 w-3.5" />
                    CSV Template
                  </a>
                  <a
                    href="/api/admin/inventory/import?template=xlsx"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#dbe4ee] px-3 py-1.5 text-xs font-medium hover:bg-slate-50"
                  >
                    <Download className="h-3.5 w-3.5" />
                    XLSX Template
                  </a>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-center">
                <input
                  type="file"
                  accept=".csv,.xlsx,.xls"
                  onChange={(e) => {
                    setImportFile(e.target.files?.[0] || null);
                    setImportPreview(null);
                  }}
                  className="sm:col-span-2 text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-[#ecfdf5] file:px-3 file:py-2 file:text-xs file:font-semibold file:text-[#0f766e]"
                />
                <select
                  value={importStrategy}
                  onChange={(e) => setImportStrategy(e.target.value as "MERGE" | "REPLACE")}
                  className="rounded-lg border border-[#dbe4ee] px-3 py-2 text-sm bg-white"
                >
                  <option value="MERGE">Mode: Merge / Update</option>
                  <option value="REPLACE">Mode: Replace All</option>
                </select>
              </div>

              <button
                type="button"
                disabled={!importFile}
                onClick={handleBulkPreview}
                className="inline-flex items-center gap-2 rounded-xl bg-[#0b4f8a] px-4 py-2 text-sm font-semibold text-white disabled:opacity-40"
              >
                <Upload className="h-4 w-4" />
                Preview & Validate File
              </button>

              {importPreview && (
                <div className="rounded-xl border border-[#dbe4ee] bg-[#f8fafc] p-4 space-y-3 text-sm">
                  <p>
                    Total Rows: <strong>{importPreview.totalRows}</strong> · Valid:{" "}
                    <strong className="text-[#0f766e]">{importPreview.validRows.length}</strong> ·
                    Errors: <strong className="text-red-600">{importPreview.errors.length}</strong>
                  </p>

                  {importPreview.errors.length > 0 && (
                    <ul className="max-h-40 overflow-y-auto space-y-1 text-xs text-red-700 bg-red-50 p-3 rounded-lg">
                      {importPreview.errors.map((err, i) => (
                        <li key={i}>
                          Row {err.rowNumber} ({err.field}): {err.message}
                        </li>
                      ))}
                    </ul>
                  )}

                  <div className="flex flex-wrap gap-2">
                    {importPreview.errors.length === 0 ? (
                      <button
                        type="button"
                        onClick={() => handleBulkCommit(false)}
                        className="rounded-xl bg-[#0f766e] px-4 py-2 text-xs font-semibold text-white"
                      >
                        Commit {importPreview.validRows.length} Valid Rows to Draft
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleBulkCommit(true)}
                        className="rounded-xl bg-amber-600 px-4 py-2 text-xs font-semibold text-white"
                      >
                        Partial Import ({importPreview.validRows.length} Valid Rows Only)
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {tab === "weekly" && (
            <div className="rounded-2xl border border-[#dbe4ee] bg-white p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-serif text-2xl text-[#0e1c33]">
                  Weekly Stock Snapshots & Rollback
                </h2>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => handlePublishAction("CONFIRM_UNCHANGED")}
                    className="rounded-xl border border-[#dbe4ee] px-4 py-2 text-xs font-semibold"
                  >
                    Confirm Unchanged Inventory
                  </button>
                  <button
                    type="button"
                    onClick={() => handlePublishAction("PUBLISH")}
                    className="rounded-xl bg-[#0f766e] px-4 py-2 text-xs font-semibold text-white"
                  >
                    Publish New Snapshot
                  </button>
                </div>
              </div>

              <div className="space-y-3">
                {data.snapshots.map((snap) => (
                  <div
                    key={String(snap.id)}
                    className="rounded-xl border border-[#dbe4ee] bg-[#f8fafc] p-4 flex flex-wrap items-center justify-between gap-3 text-sm"
                  >
                    <div>
                      <p className="font-semibold text-[#0e1c33]">
                        Snapshot v{String(snap.versionNumber)} · {String(snap.totalItems)} items
                      </p>
                      <p className="text-xs text-[#475569]">
                        Published {formatIST(String(snap.publishedAt), lang)} by{" "}
                        {String(snap.publishedBy)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handlePublishAction("ROLLBACK", String(snap.id))}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#dbe4ee] bg-white px-3 py-1.5 text-xs font-medium hover:bg-slate-50"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      Rollback to v{String(snap.versionNumber)}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === "qr" && (
            <div className="rounded-2xl border border-[#dbe4ee] bg-white p-6 space-y-6">
              <div className="no-print flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-serif text-2xl text-[#0e1c33]">
                    QR Code & Counter Display Poster
                  </h2>
                  <p className="text-xs text-[#475569]">
                    Download SVG/PNG or print A4/A5 counter poster in Hindi & English.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <a
                    href={`/api/public/qr?pharmacy=${p.slug}&format=png&download=1`}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#dbe4ee] px-3 py-1.5 text-xs font-medium"
                  >
                    <Download className="h-3.5 w-3.5" />
                    PNG QR
                  </a>
                  <a
                    href={`/api/public/qr?pharmacy=${p.slug}&format=svg&download=1`}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#dbe4ee] px-3 py-1.5 text-xs font-medium"
                  >
                    <Download className="h-3.5 w-3.5" />
                    SVG QR
                  </a>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#0f766e] px-3 py-1.5 text-xs font-semibold text-white"
                  >
                    <Printer className="h-3.5 w-3.5" />
                    Print A4/A5 Poster
                  </button>
                </div>
              </div>

              {/* Printable Counter Poster */}
              <div className="mx-auto max-w-lg rounded-2xl border-2 border-[#0b1f3f] bg-white p-8 text-center space-y-4">
                <p className="text-xs font-semibold uppercase tracking-widest text-[#0f766e]">
                  Public Information & Medicine Stock
                </p>
                <h3 className="font-serif text-2xl text-[#0e1c33]">{String(p.name)}</h3>
                <p className="text-xs text-[#475569]">{String(p.fullAddress)}</p>
                <div className="flex justify-center py-2">
                  <img
                    src={`/api/public/qr?pharmacy=${p.slug}&format=svg`}
                    alt="Pharmacy QR Code"
                    className="h-52 w-52 border border-[#dbe4ee] rounded-xl p-2"
                  />
                </div>
                <p className="text-base font-bold text-[#0e1c33]">
                  दवाओं का स्टॉक एवं फार्मेसी की जानकारी देखने के लिए QR Code स्कैन करें।
                </p>
                <p className="text-sm font-medium text-[#0b4f8a]">
                  Scan the QR code to view pharmacy details and medicine stock.
                </p>
                <p className="text-xs font-mono text-[#475569]">
                  {String(data.domains[0]?.domainName || "")}
                </p>
              </div>
            </div>
          )}

          {tab === "settings" && (
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                const fd = new FormData(e.currentTarget);
                const res = await fetch("/api/admin/settings", {
                  method: "PUT",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({
                    defaultLanguage: fd.get("defaultLanguage"),
                    showPtrPtcPublicly: fd.get("showPtrPtcPublicly") === "on",
                    isPublished: fd.get("isPublished") === "on",
                    counterDisplayConfirmed: fd.get("counterDisplayConfirmed") === "on",
                  }),
                });
                if (res.ok) {
                  showToast("Website settings updated.");
                  loadOverview();
                }
              }}
              className="rounded-2xl border border-[#dbe4ee] bg-white p-6 space-y-4 text-sm"
            >
              <h2 className="font-serif text-2xl text-[#0e1c33]">Website & Disclosure Settings</h2>
              <div>
                <label className="block text-xs text-[#475569] mb-1">Default Public Language</label>
                <select
                  name="defaultLanguage"
                  defaultValue={String(s.defaultLanguage || "en")}
                  className="rounded-lg border border-[#dbe4ee] px-3 py-2 bg-white"
                >
                  <option value="en">English</option>
                  <option value="hi">Hindi (हिन्दी)</option>
                </select>
              </div>
              <label className="flex items-center gap-2">
                <input type="checkbox" name="isPublished" defaultChecked={Boolean(s.isPublished)} />
                Public website is live and accessible without login
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  name="showPtrPtcPublicly"
                  defaultChecked={Boolean(s.showPtrPtcPublicly)}
                />
                Publish PTR & PTC Medicine Price List publicly
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  name="counterDisplayConfirmed"
                  defaultChecked={Boolean(p.counterDisplayConfirmed)}
                />
                Confirm A4/A5 QR counter poster is displayed at the pharmacy
              </label>
              <button
                type="submit"
                className="rounded-xl bg-[#0f766e] px-5 py-2.5 text-sm font-semibold text-white"
              >
                Save Settings
              </button>
            </form>
          )}

          {tab === "checklist" && (
            <div className="rounded-2xl border border-[#dbe4ee] bg-white p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-serif text-2xl text-[#0e1c33]">
                    Disclosure Readiness Checklist ({data.readiness.readinessPercent}%)
                  </h2>
                  <p className="text-xs text-[#475569]">
                    {data.readiness.completeCount} of {data.readiness.applicableCount} applicable
                    checks complete.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="no-print inline-flex items-center gap-1.5 rounded-xl border border-[#dbe4ee] px-4 py-2 text-xs font-semibold"
                >
                  <Printer className="h-4 w-4" />
                  Print Readiness Report
                </button>
              </div>

              <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 flex items-start gap-2.5 text-xs text-amber-950">
                <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5 text-amber-700" />
                <p>
                  {lang === "hi" ? data.readiness.disclaimerHi : data.readiness.disclaimer}
                </p>
              </div>

              <div className="divide-y divide-[#dbe4ee] border border-[#dbe4ee] rounded-xl">
                {data.readiness.items.map((item) => (
                  <div
                    key={item.ruleCode}
                    className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-sm"
                  >
                    <div>
                      <p className="font-medium text-[#0e1c33]">
                        {lang === "hi" ? item.titleHi : item.title}
                      </p>
                      <p className="text-xs text-[#475569]">{item.detail}</p>
                    </div>
                    <span
                      className={`self-start sm:self-center inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        item.status === "COMPLETE"
                          ? "bg-emerald-50 text-[#0f766e]"
                          : item.status === "NOT_APPLICABLE"
                            ? "bg-slate-100 text-slate-600"
                            : "bg-amber-50 text-amber-800"
                      }`}
                    >
                      {item.status === "COMPLETE" && <CheckCircle2 className="h-3 w-3" />}
                      {item.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === "support" && (
            <div className="space-y-6">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const res = await fetch("/api/admin/tickets", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(ticketForm),
                  });
                  if (res.ok) {
                    showToast("Support ticket submitted to Kodees Labs.");
                    setTicketForm({ subject: "", message: "", priority: "NORMAL" });
                    loadOverview();
                  }
                }}
                className="rounded-2xl border border-[#dbe4ee] bg-white p-6 space-y-4"
              >
                <h2 className="font-serif text-2xl text-[#0e1c33]">Kodees Labs Support</h2>
                <input
                  placeholder="Subject"
                  required
                  value={ticketForm.subject}
                  onChange={(e) => setTicketForm({ ...ticketForm, subject: e.target.value })}
                  className="w-full rounded-lg border border-[#dbe4ee] px-3 py-2 text-sm"
                />
                <textarea
                  placeholder="Describe your request..."
                  required
                  rows={3}
                  value={ticketForm.message}
                  onChange={(e) => setTicketForm({ ...ticketForm, message: e.target.value })}
                  className="w-full rounded-lg border border-[#dbe4ee] px-3 py-2 text-sm"
                />
                <button
                  type="submit"
                  className="rounded-xl bg-[#0f766e] px-4 py-2 text-sm font-semibold text-white"
                >
                  Submit Ticket
                </button>
              </form>

              <div className="space-y-3">
                {data.tickets.map((tkt) => (
                  <div
                    key={String(tkt.id)}
                    className="rounded-xl border border-[#dbe4ee] bg-white p-4 text-sm flex justify-between gap-4"
                  >
                    <div>
                      <p className="font-semibold text-[#0e1c33]">{String(tkt.subject)}</p>
                      <p className="text-xs text-[#475569] mt-1">{String(tkt.message)}</p>
                    </div>
                    <span className="self-start rounded-full bg-blue-50 text-[#0b4f8a] px-2.5 py-0.5 text-xs font-semibold">
                      {String(tkt.status)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
