"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  Bell,
  Building2,
  CheckCircle2,
  ClipboardCheck,
  Download,
  ExternalLink,
  FileBadge2,
  FileSpreadsheet,
  Globe,
  HelpCircle,
  LayoutDashboard,
  LogOut,
  Minus,
  PackagePlus,
  Pencil,
  Pill,
  Plus,
  Printer,
  QrCode,
  Receipt,
  RefreshCw,
  RotateCcw,
  Save,
  Search,
  Sparkles,
  Tag,
  Trash2,
  Upload,
  UserCheck,
  X,
} from "lucide-react";
import { AdminLoginCard } from "@/components/AdminLoginCard";
import { PaginationBar } from "@/components/PaginationBar";
import { AdminBillingTab } from "@/components/admin/AdminBillingTab";
import { AdminPurchasesTab } from "@/components/admin/AdminPurchasesTab";
import { formatIST } from "@/lib/time";

type TabId =
  | "overview"
  | "profile"
  | "licences"
  | "pharmacists"
  | "inventory"
  | "prices"
  | "purchases"
  | "billing"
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
  purchases?: Array<{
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
  }>;
  bills?: Array<{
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
  }>;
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

const EMPTY_MED_FORM = {
  id: "" as string,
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
};

export default function PharmacyAdminPage() {
  const [data, setData] = useState<AdminOverview | null>(null);
  const [authRequired, setAuthRequired] = useState(false);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<TabId>("overview");
  const [lang, setLang] = useState<"en" | "hi">("en");
  const [toast, setToast] = useState<string>("");

  const [medForm, setMedForm] = useState(EMPTY_MED_FORM);
  const [showMedForm, setShowMedForm] = useState(false);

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

  const [posterSize, setPosterSize] = useState<"A4" | "A5">("A4");

  const [ticketForm, setTicketForm] = useState({
    subject: "",
    message: "",
    priority: "NORMAL",
  });

  const [invSearch, setInvSearch] = useState("");
  const [invStatusFilter, setInvStatusFilter] = useState("");
  const [invDraftOnly, setInvDraftOnly] = useState(false);
  const [inlineQty, setInlineQty] = useState<Record<string, number>>({});
  const [invCategoryFilter, setInvCategoryFilter] = useState("");
  const [invPage, setInvPage] = useState(1);
  const [invPageSize, setInvPageSize] = useState(10);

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
      <div className="min-h-screen bg-[#f3f7fb] flex items-center justify-center p-12 text-sm text-[#5a6a80]">
        Loading Pharmacy Admin Dashboard...
      </div>
    );
  }

  if (authRequired || !data) {
    return (
      <div className="min-h-screen bg-[#f3f7fb] px-5 py-8">
        <div className="mx-auto max-w-md mb-2">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#5a6a80] hover:text-[#0b1f3f]"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Public Website
          </Link>
        </div>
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

  const navItems: Array<{
    id: TabId;
    labelEn: string;
    labelHi: string;
    icon: React.ReactNode;
    badge?: string | number;
  }> = [
    { id: "overview", labelEn: "Overview", labelHi: "अवलोकन", icon: <LayoutDashboard className="h-4 w-4" /> },
    { id: "inventory", labelEn: "Medicine Inventory", labelHi: "दवा इन्वेंट्री", icon: <Pill className="h-4 w-4" />, badge: data.stats.totalMedicines },
    { id: "purchases", labelEn: "Purchases (Stock-In)", labelHi: "खरीद एंट्री", icon: <PackagePlus className="h-4 w-4" />, badge: data.purchases?.length },
    { id: "billing", labelEn: "Generate Bills", labelHi: "बिल बनाएं", icon: <Receipt className="h-4 w-4" />, badge: data.bills?.length },
    { id: "prices", labelEn: "Price Management", labelHi: "मूल्य प्रबंधन", icon: <Tag className="h-4 w-4" /> },
    { id: "import", labelEn: "Bulk Import", labelHi: "बल्क इम्पोर्ट", icon: <FileSpreadsheet className="h-4 w-4" /> },
    { id: "weekly", labelEn: "Weekly Updates", labelHi: "साप्ताहिक अपडेट", icon: <RefreshCw className="h-4 w-4" />, badge: data.stats.draftChanges > 0 ? `${data.stats.draftChanges} draft` : undefined },
    { id: "licences", labelEn: "Drug Licences", labelHi: "ड्रग लाइसेंस", icon: <FileBadge2 className="h-4 w-4" />, badge: data.stats.activeLicences },
    { id: "pharmacists", labelEn: "Pharmacists", labelHi: "फार्मासिस्ट", icon: <UserCheck className="h-4 w-4" />, badge: data.stats.registeredPharmacists },
    { id: "profile", labelEn: "Pharmacy Profile", labelHi: "फार्मेसी प्रोफ़ाइल", icon: <Building2 className="h-4 w-4" /> },
    { id: "qr", labelEn: "QR Code & Poster", labelHi: "QR कोड एवं पोस्टर", icon: <QrCode className="h-4 w-4" /> },
    { id: "checklist", labelEn: "Disclosure Checklist", labelHi: "प्रकटीकरण जांच", icon: <ClipboardCheck className="h-4 w-4" />, badge: `${data.readiness.readinessPercent}%` },
    { id: "settings", labelEn: "Website Settings", labelHi: "वेबसाइट सेटिंग्स", icon: <Globe className="h-4 w-4" /> },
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

  const handleSaveMedicine = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/inventory", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...medForm,
        id: medForm.id || undefined,
        quantity: Number(medForm.quantity),
        mrp: Number(medForm.mrp),
        sellingPrice: Number(medForm.sellingPrice),
        ptr: p.pharmacyType === "HOSPITAL" ? Number(medForm.ptr) : undefined,
        ptc: p.pharmacyType === "HOSPITAL" ? Number(medForm.ptc) : undefined,
      }),
    });
    if (res.ok) {
      showToast(
        medForm.id
          ? "Medicine updated in draft inventory."
          : "Medicine added to draft inventory. Publish snapshot to update public site."
      );
      setMedForm(EMPTY_MED_FORM);
      setShowMedForm(false);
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

  const categories = Array.from(
    new Set(data.inventory.map((i) => String(i.category || "General")))
  ).sort();

  const currentNav = navItems.find((n) => n.id === tab);

  return (
    <div className="min-h-screen bg-[#f3f7fb]">
      {/* Single Unified Sticky Admin Header */}
      <header className="no-print sticky top-0 z-40 h-[72px] bg-white/95 backdrop-blur-md border-b border-[#dae3ee] px-5 sm:px-8 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#0b1f3f] text-white">
            <Plus className="h-4 w-4 stroke-[2.2]" />
          </span>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="truncate font-serif text-[22px] sm:text-[26px] leading-none text-[#0e1c33]">
                {String(p.name)}
              </h1>
              <span className="hidden md:inline-flex rounded-full bg-[#ddeffc] text-[#0b1f3f] px-2.5 py-0.5 text-[11px] font-semibold">
                {String(p.pharmacyType)}
              </span>
            </div>
            <p className="text-[11px] text-[#5a6a80] truncate">
              {lang === "hi" ? currentNav?.labelHi : currentNav?.labelEn} · {String(p.city)},{" "}
              {String(p.state)}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 text-[13px] shrink-0">
          <Link
            href={`/?pharmacy=${p.slug}`}
            target="_blank"
            className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-[#dae3ee] bg-white px-3.5 py-1.5 text-[12px] font-medium text-[#0e1c33] hover:bg-[#f3f7fb]"
          >
            <span>View Public Site</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>

          <div className="inline-flex rounded-full border border-[#dae3ee] bg-[#f3f7fb] p-0.5">
            <button
              type="button"
              onClick={() => setLang("en")}
              className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                lang === "en" ? "bg-[#0b1f3f] text-white" : "text-[#5a6a80]"
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => setLang("hi")}
              className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                lang === "hi" ? "bg-[#0b1f3f] text-white" : "text-[#5a6a80]"
              }`}
            >
              हिन्दी
            </button>
          </div>

          <span className="hidden lg:inline-flex items-center rounded-full bg-[#f3f7fb] border border-[#dae3ee] px-3 py-1 text-[12px] text-[#5a6a80]">
            {data.session.name}
          </span>

          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#dae3ee] bg-white px-3.5 py-1.5 text-[12px] font-medium text-[#0e1c33] hover:bg-[#fce7eb] hover:text-red-700 transition-colors"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </header>

      {toast && (
        <div className="no-print mx-5 sm:mx-8 mt-4 rounded-2xl bg-[#0b1f3f] text-white px-5 py-3 text-sm font-medium shadow-sm flex items-center justify-between">
          <span>{toast}</span>
          <button type="button" onClick={() => setToast("")} className="text-white/70 hover:text-white">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Sidebar */}
        <aside className="no-print lg:col-span-3">
          <nav className="rounded-3xl border border-[#dae3ee] bg-white p-3 space-y-1 lg:sticky lg:top-[92px]">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`w-full flex items-center justify-between gap-2 rounded-2xl px-4 py-2.5 text-[13.5px] font-medium transition-colors ${
                  tab === item.id
                    ? "bg-[#0b1f3f] text-white"
                    : "text-[#0e1c33] hover:bg-[#f3f7fb]"
                }`}
              >
                <span className="flex items-center gap-2.5 truncate">
                  {item.icon}
                  <span className="truncate">{lang === "hi" ? item.labelHi : item.labelEn}</span>
                </span>
                {item.badge !== undefined && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                      tab === item.id
                        ? "bg-white/20 text-white"
                        : "bg-[#f3f7fb] text-[#5a6a80] border border-[#dae3ee]"
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            ))}
          </nav>
        </aside>

        {/* Main Panel */}
        <section className="lg:col-span-9 space-y-6">
          {/* Unpublished Draft Banner */}
          {data.stats.draftChanges > 0 && tab !== "weekly" && (
            <div className="no-print rounded-3xl bg-[#ddeffc] border border-[#a9d4f5] px-6 py-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3 text-sm text-[#0e1c33]">
                <Sparkles className="h-5 w-5 text-[#0b1f3f] shrink-0" />
                <span>
                  You have <strong>{data.stats.draftChanges}</strong> unpublished draft medicine
                  change(s). Publish a snapshot to make them live on your public website.
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setTab("inventory");
                    setInvDraftOnly(true);
                    setInvPage(1);
                  }}
                  className="rounded-full border border-[#0b1f3f] bg-white px-4 py-2 text-xs font-semibold text-[#0b1f3f] hover:bg-[#f3f7fb]"
                >
                  View Drafts ({data.stats.draftChanges})
                </button>
                <button
                  type="button"
                  onClick={() => handlePublishAction("PUBLISH")}
                  className="rounded-full bg-[#0b1f3f] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1d3661]"
                >
                  Publish Snapshot Now
                </button>
              </div>
            </div>
          )}

          {tab === "overview" && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="rounded-3xl border border-[#dae3ee] bg-white p-5">
                  <div className="flex items-center justify-between">
                    <p className="text-[12px] text-[#5a6a80]">Total Medicines</p>
                    <Pill className="h-4 w-4 text-[#0b1f3f]" />
                  </div>
                  <p className="mt-2 font-serif text-[36px] leading-none text-[#0e1c33]">
                    {data.stats.totalMedicines}
                  </p>
                </div>
                <div className="rounded-3xl border border-[#dae3ee] bg-[#e1f4eb] p-5">
                  <div className="flex items-center justify-between">
                    <p className="text-[12px] text-[#5a6a80]">Available</p>
                    <CheckCircle2 className="h-4 w-4 text-[#0b1f3f]" />
                  </div>
                  <p className="mt-2 font-serif text-[36px] leading-none text-[#0e1c33]">
                    {data.stats.availableMedicines}
                  </p>
                </div>
                <div className="rounded-3xl border border-[#dae3ee] bg-[#fce7eb] p-5">
                  <div className="flex items-center justify-between">
                    <p className="text-[12px] text-[#5a6a80]">Out of Stock</p>
                    <AlertTriangle className="h-4 w-4 text-[#9f1239]" />
                  </div>
                  <p className="mt-2 font-serif text-[36px] leading-none text-[#9f1239]">
                    {data.stats.outOfStockMedicines}
                  </p>
                </div>
                <div className="rounded-3xl border border-[#dae3ee] bg-[#ddeffc] p-5">
                  <div className="flex items-center justify-between">
                    <p className="text-[12px] text-[#5a6a80]">Readiness</p>
                    <ClipboardCheck className="h-4 w-4 text-[#0b1f3f]" />
                  </div>
                  <p className="mt-2 font-serif text-[36px] leading-none text-[#0b1f3f]">
                    {data.readiness.readinessPercent}%
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="rounded-3xl border border-[#dae3ee] bg-white p-6 space-y-3 text-sm">
                  <p className="font-script text-[22px] text-[#e4682c] leading-none">
                    weekly disclosure
                  </p>
                  <h2 className="font-serif text-[26px] text-[#0e1c33]">
                    Stock Publication Status
                  </h2>
                  <div className="space-y-1.5 text-[#5a6a80]">
                    <p>
                      Last Published:{" "}
                      <strong className="text-[#0e1c33]">
                        {formatIST(p.lastStockPublishedAt as string | null, lang)}
                      </strong>
                    </p>
                    <p>
                      Next Recommended Update:{" "}
                      <strong className="text-[#0b1f3f]">
                        {formatIST(p.nextRecommendedUpdateAt as string | null, lang)}
                      </strong>
                    </p>
                    <p className="text-xs font-semibold text-[#0b1f3f]">
                      Freshness: {data.stats.freshness.status} · Draft Changes:{" "}
                      {data.stats.draftChanges}
                    </p>
                  </div>
                  <div className="pt-2 flex flex-wrap gap-2.5">
                    <button
                      type="button"
                      onClick={() => handlePublishAction("PUBLISH")}
                      className="rounded-full bg-[#0b1f3f] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1d3661]"
                    >
                      Publish Weekly Snapshot
                    </button>
                    <button
                      type="button"
                      onClick={() => handlePublishAction("CONFIRM_UNCHANGED")}
                      className="rounded-full border border-[#dae3ee] bg-white px-4 py-2 text-xs font-semibold text-[#0e1c33] hover:bg-[#f3f7fb]"
                    >
                      Confirm Unchanged
                    </button>
                  </div>
                </div>

                <div className="rounded-3xl border border-[#dae3ee] bg-white p-6 space-y-3 text-sm">
                  <p className="font-script text-[22px] text-[#e4682c] leading-none">
                    statutory status
                  </p>
                  <h2 className="font-serif text-[26px] text-[#0e1c33]">
                    Pharmacy & Website Summary
                  </h2>
                  <div className="w-full h-2.5 rounded-full bg-[#f3f7fb] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#0b1f3f] transition-all"
                      style={{ width: `${data.readiness.readinessPercent}%` }}
                    />
                  </div>
                  <div className="space-y-1 text-[#5a6a80]">
                    <p>
                      Registered Pharmacists:{" "}
                      <strong className="text-[#0e1c33]">{data.stats.registeredPharmacists}</strong>
                    </p>
                    <p>
                      Active Drug Licences:{" "}
                      <strong className="text-[#0e1c33]">{data.stats.activeLicences}</strong>
                    </p>
                    <p>
                      Website Status:{" "}
                      <strong className="text-[#0b1f3f]">
                        {s.isPublished ? "Published (Public)" : "Unpublished"}
                      </strong>
                    </p>
                    <p className="text-xs">
                      Primary Domain: <span className="font-mono">{String(data.domains[0]?.domainName || "")}</span>
                    </p>
                  </div>
                </div>
              </div>

              {data.notifications.length > 0 && (
                <div className="rounded-3xl border border-[#dae3ee] bg-white p-6 space-y-3">
                  <h3 className="font-serif text-[22px] text-[#0e1c33] flex items-center gap-2">
                    <Bell className="h-4 w-4 text-[#e4682c]" />
                    Platform Announcements
                  </h3>
                  <div className="space-y-2">
                    {data.notifications.slice(0, 3).map((n) => (
                      <div
                        key={String(n.id)}
                        className="rounded-2xl bg-[#f3f7fb] border border-[#dae3ee] px-4 py-3 text-sm"
                      >
                        <p className="font-semibold text-[#0e1c33]">{String(n.title)}</p>
                        <p className="text-xs text-[#5a6a80] mt-0.5">{String(n.message)}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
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
              className="rounded-3xl border border-[#dae3ee] bg-white p-6 sm:p-8 space-y-5"
            >
              <div>
                <p className="font-script text-[22px] text-[#e4682c] leading-none">
                  licensed premises
                </p>
                <h2 className="font-serif text-[28px] text-[#0e1c33]">
                  Pharmacy & Licensed Premises Profile
                </h2>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div>
                  <label className="block text-xs font-medium text-[#5a6a80] mb-1">Registered Firm Name</label>
                  <input name="name" defaultValue={String(p.name || "")} required className="w-full rounded-xl border border-[#dae3ee] px-3.5 py-2" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#5a6a80] mb-1">Hindi Name (Optional)</label>
                  <input name="nameHi" defaultValue={String(p.nameHi || "")} className="w-full rounded-xl border border-[#dae3ee] px-3.5 py-2" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#5a6a80] mb-1">Pharmacy Type</label>
                  <select name="pharmacyType" defaultValue={String(p.pharmacyType)} className="w-full rounded-xl border border-[#dae3ee] px-3.5 py-2 bg-white">
                    <option value="RETAIL">Standalone Retail Pharmacy</option>
                    <option value="HOSPITAL">Hospital-Based Pharmacy</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#5a6a80] mb-1">Licence Holder Name</label>
                  <input name="licenceHolderName" defaultValue={String(p.licenceHolderName || "")} required className="w-full rounded-xl border border-[#dae3ee] px-3.5 py-2" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#5a6a80] mb-1">Phone</label>
                  <input name="phone" defaultValue={String(p.phone || "")} required className="w-full rounded-xl border border-[#dae3ee] px-3.5 py-2" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#5a6a80] mb-1">Email</label>
                  <input name="email" type="email" defaultValue={String(p.email || "")} required className="w-full rounded-xl border border-[#dae3ee] px-3.5 py-2" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#5a6a80] mb-1">Opening Hours</label>
                  <input name="openingHours" defaultValue={String(p.openingHours || "")} required className="w-full rounded-xl border border-[#dae3ee] px-3.5 py-2" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#5a6a80] mb-1">Shop / Building No.</label>
                  <input name="shopBuildingNo" defaultValue={String(p.shopBuildingNo || "")} required className="w-full rounded-xl border border-[#dae3ee] px-3.5 py-2" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#5a6a80] mb-1">Street</label>
                  <input name="street" defaultValue={String(p.street || "")} required className="w-full rounded-xl border border-[#dae3ee] px-3.5 py-2" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#5a6a80] mb-1">Locality</label>
                  <input name="locality" defaultValue={String(p.locality || "")} required className="w-full rounded-xl border border-[#dae3ee] px-3.5 py-2" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#5a6a80] mb-1">City</label>
                  <input name="city" defaultValue={String(p.city || "")} required className="w-full rounded-xl border border-[#dae3ee] px-3.5 py-2" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#5a6a80] mb-1">District</label>
                  <input name="district" defaultValue={String(p.district || "")} required className="w-full rounded-xl border border-[#dae3ee] px-3.5 py-2" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#5a6a80] mb-1">State</label>
                  <input name="state" defaultValue={String(p.state || "Uttar Pradesh")} required className="w-full rounded-xl border border-[#dae3ee] px-3.5 py-2" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#5a6a80] mb-1">PIN Code (6 digits)</label>
                  <input name="pinCode" defaultValue={String(p.pinCode || "")} required className="w-full rounded-xl border border-[#dae3ee] px-3.5 py-2" />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-[#5a6a80] mb-1">Google Maps URL</label>
                  <input name="googleMapsUrl" defaultValue={String(p.googleMapsUrl || "")} className="w-full rounded-xl border border-[#dae3ee] px-3.5 py-2" />
                </div>
              </div>
              <button
                type="submit"
                className="rounded-full bg-[#0b1f3f] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#1d3661]"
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
                className="rounded-3xl border border-[#dae3ee] bg-white p-6 space-y-4"
              >
                <h2 className="font-serif text-[26px] text-[#0e1c33]">Add Drug Licence</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                  <div>
                    <label className="block text-xs text-[#5a6a80] mb-1">Licence Number *</label>
                    <input
                      placeholder="e.g. UP-LKO-20-2026-001"
                      required
                      value={licForm.licenceNumber}
                      onChange={(e) => setLicForm({ ...licForm, licenceNumber: e.target.value })}
                      className="w-full rounded-xl border border-[#dae3ee] px-3.5 py-2"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#5a6a80] mb-1">Form Type *</label>
                    <input
                      placeholder="e.g. Form 20 / Form 21"
                      required
                      value={licForm.formType}
                      onChange={(e) => setLicForm({ ...licForm, formType: e.target.value })}
                      className="w-full rounded-xl border border-[#dae3ee] px-3.5 py-2"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#5a6a80] mb-1">Issuing Authority *</label>
                    <input
                      required
                      value={licForm.issuingAuthority}
                      onChange={(e) => setLicForm({ ...licForm, issuingAuthority: e.target.value })}
                      className="w-full rounded-xl border border-[#dae3ee] px-3.5 py-2"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#5a6a80] mb-1">Valid Until</label>
                    <input
                      type="date"
                      value={licForm.validUntil}
                      onChange={(e) => setLicForm({ ...licForm, validUntil: e.target.value })}
                      className="w-full rounded-xl border border-[#dae3ee] px-3.5 py-2"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#0b1f3f] px-5 py-2 text-sm font-semibold text-white hover:bg-[#1d3661]"
                >
                  <Plus className="h-4 w-4" />
                  Add Licence
                </button>
              </form>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {data.licences.map((lic) => (
                  <div
                    key={String(lic.id)}
                    className="rounded-3xl border border-[#dae3ee] bg-white p-5 flex items-start justify-between gap-4"
                  >
                    <div>
                      <span className="inline-flex rounded-full bg-[#e1f4eb] px-2.5 py-0.5 text-[11px] font-semibold text-[#0e1c33]">
                        {String(lic.status)}
                      </span>
                      <p className="mt-2 font-serif text-[22px] text-[#0e1c33]">
                        {String(lic.licenceNumber)}
                      </p>
                      <p className="text-xs text-[#5a6a80] mt-0.5">{String(lic.formType)}</p>
                      <p className="text-xs text-[#5a6a80] mt-1">{String(lic.issuingAuthority)}</p>
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        await fetch(`/api/admin/licences?id=${lic.id}`, { method: "DELETE" });
                        loadOverview();
                      }}
                      className="text-red-600 hover:bg-red-50 p-2 rounded-full"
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
                className="rounded-3xl border border-[#dae3ee] bg-white p-6 space-y-4"
              >
                <h2 className="font-serif text-[26px] text-[#0e1c33]">
                  Add Appointed Pharmacist
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                  <div>
                    <label className="block text-xs text-[#5a6a80] mb-1">Full Name *</label>
                    <input
                      required
                      value={phForm.fullName}
                      onChange={(e) => setPhForm({ ...phForm, fullName: e.target.value })}
                      className="w-full rounded-xl border border-[#dae3ee] px-3.5 py-2"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#5a6a80] mb-1">UPPC Registration No. *</label>
                    <input
                      placeholder="e.g. UPPC-54321"
                      required
                      value={phForm.registrationNumber}
                      onChange={(e) => setPhForm({ ...phForm, registrationNumber: e.target.value })}
                      className="w-full rounded-xl border border-[#dae3ee] px-3.5 py-2"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#5a6a80] mb-1">Qualification *</label>
                    <input
                      required
                      value={phForm.qualification}
                      onChange={(e) => setPhForm({ ...phForm, qualification: e.target.value })}
                      className="w-full rounded-xl border border-[#dae3ee] px-3.5 py-2"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#5a6a80] mb-1">Working Hours *</label>
                    <input
                      required
                      value={phForm.workingHours}
                      onChange={(e) => setPhForm({ ...phForm, workingHours: e.target.value })}
                      className="w-full rounded-xl border border-[#dae3ee] px-3.5 py-2"
                    />
                  </div>
                </div>
                <label className="flex items-center gap-2 text-xs text-[#5a6a80]">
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
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#0b1f3f] px-5 py-2 text-sm font-semibold text-white hover:bg-[#1d3661]"
                >
                  <Plus className="h-4 w-4" />
                  Add Pharmacist
                </button>
              </form>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {data.pharmacists.map((ph) => (
                  <div
                    key={String(ph.id)}
                    className="rounded-3xl border border-[#dae3ee] bg-white p-5 flex items-start justify-between gap-4"
                  >
                    <div>
                      <span className="inline-flex rounded-full bg-[#ddeffc] px-2.5 py-0.5 text-[11px] font-mono font-semibold text-[#0b1f3f]">
                        {String(ph.registrationNumber)}
                      </span>
                      <p className="mt-2 font-serif text-[22px] text-[#0e1c33]">
                        {String(ph.fullName)}
                      </p>
                      <p className="text-xs text-[#5a6a80]">
                        {String(ph.qualification)} · {String(ph.workingHours)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        await fetch(`/api/admin/pharmacists?id=${ph.id}`, { method: "DELETE" });
                        loadOverview();
                      }}
                      className="text-red-600 hover:bg-red-50 p-2 rounded-full"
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
              {/* Action Header */}
              <div className="rounded-3xl border border-[#dae3ee] bg-white p-6 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="font-script text-[22px] text-[#e4682c] leading-none">
                    {tab === "prices" ? "dpco & hospital pricing" : "stock management"}
                  </p>
                  <h2 className="font-serif text-[28px] text-[#0e1c33]">
                    {tab === "prices"
                      ? "Medicine Price Management (PTR / PTC / MRP)"
                      : "Medicine Inventory"}
                  </h2>
                </div>
                <div className="flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      setMedForm(EMPTY_MED_FORM);
                      setShowMedForm((v) => !v);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#dae3ee] bg-white px-4 py-2 text-xs font-semibold text-[#0e1c33] hover:bg-[#f3f7fb]"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    {showMedForm ? "Close Form" : "Add Medicine"}
                  </button>
                  <button
                    type="button"
                    onClick={() => handlePublishAction("PUBLISH")}
                    className="rounded-full bg-[#0b1f3f] px-5 py-2 text-xs font-semibold text-white hover:bg-[#1d3661]"
                  >
                    Publish Weekly Snapshot
                  </button>
                </div>
              </div>

              {/* Collapsible Add / Edit Medicine Form */}
              {showMedForm && (
                <form
                  onSubmit={handleSaveMedicine}
                  className="rounded-3xl border-2 border-[#0b1f3f]/20 bg-white p-6 space-y-4"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="font-serif text-[22px] text-[#0e1c33]">
                      {medForm.id ? `Edit: ${medForm.medicineName}` : "Add New Medicine"}
                    </h3>
                    <button
                      type="button"
                      onClick={() => {
                        setMedForm(EMPTY_MED_FORM);
                        setShowMedForm(false);
                      }}
                      className="text-xs text-[#5a6a80] hover:text-[#0e1c33]"
                    >
                      Cancel
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
                    <div>
                      <label className="block text-xs text-[#5a6a80] mb-1">Medicine Name *</label>
                      <input
                        required
                        value={medForm.medicineName}
                        onChange={(e) => setMedForm({ ...medForm, medicineName: e.target.value })}
                        className="w-full rounded-xl border border-[#dae3ee] px-3 py-2"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-[#5a6a80] mb-1">Brand Name *</label>
                      <input
                        required
                        value={medForm.brandName}
                        onChange={(e) => setMedForm({ ...medForm, brandName: e.target.value })}
                        className="w-full rounded-xl border border-[#dae3ee] px-3 py-2"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-[#5a6a80] mb-1">Generic Name *</label>
                      <input
                        required
                        value={medForm.genericName}
                        onChange={(e) => setMedForm({ ...medForm, genericName: e.target.value })}
                        className="w-full rounded-xl border border-[#dae3ee] px-3 py-2"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-[#5a6a80] mb-1">Salt / Composition *</label>
                      <input
                        required
                        value={medForm.saltComposition}
                        onChange={(e) => setMedForm({ ...medForm, saltComposition: e.target.value })}
                        className="w-full rounded-xl border border-[#dae3ee] px-3 py-2"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-[#5a6a80] mb-1">Manufacturer *</label>
                      <input
                        required
                        value={medForm.manufacturer}
                        onChange={(e) => setMedForm({ ...medForm, manufacturer: e.target.value })}
                        className="w-full rounded-xl border border-[#dae3ee] px-3 py-2"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-[#5a6a80] mb-1">Strength *</label>
                      <input
                        required
                        value={medForm.strength}
                        onChange={(e) => setMedForm({ ...medForm, strength: e.target.value })}
                        className="w-full rounded-xl border border-[#dae3ee] px-3 py-2"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-[#5a6a80] mb-1">Quantity *</label>
                      <input
                        type="number"
                        min={0}
                        required
                        value={medForm.quantity}
                        onChange={(e) => setMedForm({ ...medForm, quantity: Number(e.target.value) })}
                        className="w-full rounded-xl border border-[#dae3ee] px-3 py-2"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-[#5a6a80] mb-1">Availability *</label>
                      <select
                        value={medForm.availabilityStatus}
                        onChange={(e) => setMedForm({ ...medForm, availabilityStatus: e.target.value })}
                        className="w-full rounded-xl border border-[#dae3ee] px-3 py-2 bg-white"
                      >
                        <option value="IN_STOCK">In Stock</option>
                        <option value="LOW_STOCK">Low Stock</option>
                        <option value="OUT_OF_STOCK">Out of Stock</option>
                        <option value="NOT_CONFIRMED">Not Confirmed</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs text-[#5a6a80] mb-1">Category *</label>
                      <input
                        required
                        value={medForm.category}
                        onChange={(e) => setMedForm({ ...medForm, category: e.target.value })}
                        className="w-full rounded-xl border border-[#dae3ee] px-3 py-2"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-[#5a6a80] mb-1">MRP (₹) *</label>
                      <input
                        type="number"
                        step="0.01"
                        required
                        value={medForm.mrp}
                        onChange={(e) => setMedForm({ ...medForm, mrp: Number(e.target.value) })}
                        className="w-full rounded-xl border border-[#dae3ee] px-3 py-2"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-[#5a6a80] mb-1">Selling Price (₹) *</label>
                      <input
                        type="number"
                        step="0.01"
                        required
                        value={medForm.sellingPrice}
                        onChange={(e) => setMedForm({ ...medForm, sellingPrice: Number(e.target.value) })}
                        className="w-full rounded-xl border border-[#dae3ee] px-3 py-2"
                      />
                    </div>
                    {p.pharmacyType === "HOSPITAL" && (
                      <>
                        <div>
                          <label className="block text-xs text-[#5a6a80] mb-1">PTR (₹)</label>
                          <input
                            type="number"
                            step="0.01"
                            value={medForm.ptr}
                            onChange={(e) => setMedForm({ ...medForm, ptr: Number(e.target.value) })}
                            className="w-full rounded-xl border border-[#dae3ee] px-3 py-2"
                          />
                        </div>
                        <div>
                          <label className="block text-xs text-[#5a6a80] mb-1">PTC (₹)</label>
                          <input
                            type="number"
                            step="0.01"
                            value={medForm.ptc}
                            onChange={(e) => setMedForm({ ...medForm, ptc: Number(e.target.value) })}
                            className="w-full rounded-xl border border-[#dae3ee] px-3 py-2"
                          />
                        </div>
                        <div>
                          <label className="block text-xs text-[#5a6a80] mb-1">Unit (Strip/Vial)</label>
                          <input
                            value={medForm.unitType}
                            onChange={(e) => setMedForm({ ...medForm, unitType: e.target.value })}
                            className="w-full rounded-xl border border-[#dae3ee] px-3 py-2"
                          />
                        </div>
                      </>
                    )}
                  </div>
                  <button
                    type="submit"
                    className="rounded-full bg-[#0b1f3f] px-5 py-2 text-sm font-semibold text-white hover:bg-[#1d3661]"
                  >
                    {medForm.id ? "Update Medicine" : "Save to Draft Inventory"}
                  </button>
                </form>
              )}

              {/* Search, Draft Filter Pills & Paginated Table */}
              {(() => {
                const q = invSearch.trim().toLowerCase();
                const filteredInv = data.inventory.filter((m) => {
                  if (invDraftOnly && !Boolean(m.isDraft)) return false;
                  if (invStatusFilter && String(m.availabilityStatus) !== invStatusFilter) return false;
                  if (invCategoryFilter && String(m.category) !== invCategoryFilter) return false;
                  if (q) {
                    const hay = `${m.medicineName} ${m.brandName} ${m.genericName} ${m.manufacturer}`.toLowerCase();
                    if (!hay.includes(q)) return false;
                  }
                  return true;
                });
                const totalInv = filteredInv.length;
                const totalPagesInv = Math.max(1, Math.ceil(totalInv / invPageSize));
                const safePageInv = Math.min(invPage, totalPagesInv);
                const pagedInv = filteredInv.slice(
                  (safePageInv - 1) * invPageSize,
                  safePageInv * invPageSize
                );

                const saveInlineStock = async (medId: string, qty: number) => {
                  const res = await fetch("/api/admin/inventory/stock", {
                    method: "PATCH",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ medicineId: medId, quantity: Math.max(0, qty) }),
                  });
                  if (res.ok) {
                    showToast("Stock updated in draft inventory.");
                    setInlineQty((prev) => {
                      const next = { ...prev };
                      delete next[medId];
                      return next;
                    });
                    loadOverview();
                  } else {
                    showToast("Failed to update stock.");
                  }
                };

                return (
                  <div className="space-y-4">
                    {/* Quick Filter Pills for Drafts & Availability */}
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <button
                        type="button"
                        onClick={() => {
                          setInvDraftOnly(false);
                          setInvStatusFilter("");
                          setInvPage(1);
                        }}
                        className={`rounded-full px-3.5 py-1.5 font-semibold transition-colors ${
                          !invDraftOnly && !invStatusFilter
                            ? "bg-[#0b1f3f] text-white"
                            : "bg-white border border-[#dae3ee] text-[#0e1c33] hover:bg-[#f3f7fb]"
                        }`}
                      >
                        All ({data.stats.totalMedicines})
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setInvDraftOnly((v) => !v);
                          setInvPage(1);
                        }}
                        className={`rounded-full px-3.5 py-1.5 font-semibold transition-colors ${
                          invDraftOnly
                            ? "bg-amber-600 text-white"
                            : "bg-amber-50 border border-amber-200 text-amber-900 hover:bg-amber-100"
                        }`}
                      >
                        Draft Changes Only ({data.stats.draftChanges})
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setInvDraftOnly(false);
                          setInvStatusFilter(invStatusFilter === "LOW_STOCK" ? "" : "LOW_STOCK");
                          setInvPage(1);
                        }}
                        className={`rounded-full px-3.5 py-1.5 font-semibold transition-colors ${
                          invStatusFilter === "LOW_STOCK"
                            ? "bg-[#e4682c] text-white"
                            : "bg-white border border-[#dae3ee] text-[#0e1c33] hover:bg-[#fce7eb]"
                        }`}
                      >
                        Low Stock
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setInvDraftOnly(false);
                          setInvStatusFilter(invStatusFilter === "OUT_OF_STOCK" ? "" : "OUT_OF_STOCK");
                          setInvPage(1);
                        }}
                        className={`rounded-full px-3.5 py-1.5 font-semibold transition-colors ${
                          invStatusFilter === "OUT_OF_STOCK"
                            ? "bg-red-600 text-white"
                            : "bg-white border border-[#dae3ee] text-[#0e1c33] hover:bg-red-50"
                        }`}
                      >
                        Out of Stock ({data.stats.outOfStockMedicines})
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                      <div className="relative sm:col-span-2">
                        <Search className="h-4 w-4 text-[#5a6a80] absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                          type="search"
                          value={invSearch}
                          onChange={(e) => {
                            setInvSearch(e.target.value);
                            setInvPage(1);
                          }}
                          placeholder="Search by medicine, brand, generic, or manufacturer..."
                          className="w-full rounded-xl border border-[#dae3ee] bg-white pl-10 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0b1f3f]"
                        />
                      </div>
                      <select
                        value={invCategoryFilter}
                        onChange={(e) => {
                          setInvCategoryFilter(e.target.value);
                          setInvPage(1);
                        }}
                        className="rounded-xl border border-[#dae3ee] bg-white py-2 text-sm"
                      >
                        <option value="">All Categories</option>
                        {categories.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                      <select
                        value={invStatusFilter}
                        onChange={(e) => {
                          setInvStatusFilter(e.target.value);
                          setInvPage(1);
                        }}
                        className="rounded-xl border border-[#dae3ee] bg-white py-2 text-sm"
                      >
                        <option value="">All Statuses</option>
                        <option value="IN_STOCK">In Stock</option>
                        <option value="LOW_STOCK">Low Stock</option>
                        <option value="OUT_OF_STOCK">Out of Stock</option>
                        <option value="NOT_CONFIRMED">Not Confirmed</option>
                      </select>
                    </div>

                    <div className="overflow-x-auto rounded-3xl border border-[#dae3ee] bg-white">
                      <table className="w-full text-left text-xs sm:text-sm">
                        <thead className="bg-[#f3f7fb] border-b border-[#dae3ee] text-xs uppercase text-[#5a6a80]">
                          <tr>
                            <th className="px-4 py-3.5">Medicine</th>
                            <th className="px-4 py-3.5">Generic</th>
                            <th className="px-4 py-3.5">Quick Stock Update</th>
                            <th className="px-4 py-3.5 text-right">MRP (₹)</th>
                            {p.pharmacyType === "HOSPITAL" && (
                              <>
                                <th className="px-4 py-3.5 text-right">PTR (₹)</th>
                                <th className="px-4 py-3.5 text-right">PTC (₹)</th>
                              </>
                            )}
                            <th className="px-4 py-3.5">Status</th>
                            <th className="px-4 py-3.5 text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#dae3ee]">
                          {pagedInv.length === 0 ? (
                            <tr>
                              <td
                                colSpan={p.pharmacyType === "HOSPITAL" ? 8 : 6}
                                className="px-4 py-10 text-center text-[#5a6a80]"
                              >
                                {invDraftOnly
                                  ? "No unpublished draft changes. All stock is synced with the latest published snapshot."
                                  : "No medicines matched your filter."}
                              </td>
                            </tr>
                          ) : (
                            pagedInv.map((m) => {
                              const medId = String(m.id);
                              const currentQty = Number(m.quantity);
                              const draftQty =
                                inlineQty[medId] !== undefined ? inlineQty[medId] : currentQty;
                              const isDirty = draftQty !== currentQty;

                              return (
                                <tr key={medId} className="hover:bg-[#f3f7fb]/60">
                                  <td className="px-4 py-3 font-medium">
                                    {String(m.medicineName)}
                                    {Boolean(m.isDraft) && (
                                      <span className="ml-2 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-900">
                                        Draft
                                      </span>
                                    )}
                                    <span className="block text-[11px] text-[#5a6a80] font-normal">
                                      {String(m.strength)} · {String(m.manufacturer)}
                                    </span>
                                  </td>
                                  <td className="px-4 py-3 text-[#5a6a80]">{String(m.genericName)}</td>
                                  <td className="px-4 py-3">
                                    <div className="inline-flex items-center gap-1">
                                      <button
                                        type="button"
                                        onClick={() =>
                                          setInlineQty((prev) => ({
                                            ...prev,
                                            [medId]: Math.max(0, draftQty - 1),
                                          }))
                                        }
                                        aria-label="Decrease stock"
                                        className="flex h-7 w-7 items-center justify-center rounded-full border border-[#dae3ee] bg-white hover:bg-[#f3f7fb]"
                                      >
                                        <Minus className="h-3 w-3" />
                                      </button>
                                      <input
                                        type="number"
                                        min={0}
                                        value={draftQty}
                                        onChange={(e) =>
                                          setInlineQty((prev) => ({
                                            ...prev,
                                            [medId]: Math.max(0, Number(e.target.value)),
                                          }))
                                        }
                                        className="w-16 rounded-lg border border-[#dae3ee] bg-white px-2 py-1 text-center font-mono text-xs"
                                      />
                                      <button
                                        type="button"
                                        onClick={() =>
                                          setInlineQty((prev) => ({
                                            ...prev,
                                            [medId]: draftQty + 1,
                                          }))
                                        }
                                        aria-label="Increase stock"
                                        className="flex h-7 w-7 items-center justify-center rounded-full border border-[#dae3ee] bg-white hover:bg-[#f3f7fb]"
                                      >
                                        <Plus className="h-3 w-3" />
                                      </button>
                                      {isDirty && (
                                        <button
                                          type="button"
                                          onClick={() => saveInlineStock(medId, draftQty)}
                                          className="ml-1 inline-flex items-center gap-1 rounded-full bg-[#0b1f3f] px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-[#1d3661]"
                                        >
                                          <Save className="h-3 w-3" />
                                          Save
                                        </button>
                                      )}
                                    </div>
                                  </td>
                                  <td className="px-4 py-3 text-right font-medium">
                                    ₹{Number(m.mrp).toFixed(2)}
                                  </td>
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
                                  <td className="px-4 py-3">
                                    <span
                                      className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                                        m.availabilityStatus === "IN_STOCK"
                                          ? "bg-[#e1f4eb] text-[#0e1c33]"
                                          : m.availabilityStatus === "LOW_STOCK"
                                            ? "bg-[#fce7eb] text-[#9f1239]"
                                            : "bg-red-100 text-red-800"
                                      }`}
                                    >
                                      {String(m.availabilityStatus)}
                                    </span>
                                  </td>
                                  <td className="px-4 py-3 text-right space-x-2 whitespace-nowrap">
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setMedForm({
                                          id: medId,
                                          medicineName: String(m.medicineName),
                                          brandName: String(m.brandName),
                                          genericName: String(m.genericName),
                                          saltComposition: String(m.saltComposition),
                                          manufacturer: String(m.manufacturer),
                                          strength: String(m.strength),
                                          dosageForm: String(m.dosageForm),
                                          packSize: String(m.packSize),
                                          category: String(m.category),
                                          quantity: Number(m.quantity),
                                          availabilityStatus: String(m.availabilityStatus),
                                          mrp: Number(m.mrp),
                                          sellingPrice: Number(m.sellingPrice),
                                          ptr: Number(m.ptr ?? 0),
                                          ptc: Number(m.ptc ?? 0),
                                          unitType: String(m.unitType || "Strip"),
                                        });
                                        setShowMedForm(true);
                                      }}
                                      className="inline-flex items-center gap-1 rounded-full border border-[#dae3ee] px-2.5 py-1 text-xs font-medium text-[#0b1f3f] hover:bg-[#ddeffc]"
                                    >
                                      <Pencil className="h-3 w-3" />
                                      Edit
                                    </button>
                                    <button
                                      type="button"
                                      onClick={async () => {
                                        await fetch(`/api/admin/inventory?id=${medId}`, {
                                          method: "DELETE",
                                        });
                                        loadOverview();
                                      }}
                                      className="text-red-600 hover:underline text-xs"
                                    >
                                      Delete
                                    </button>
                                  </td>
                                </tr>
                              );
                            })
                          )}
                        </tbody>
                      </table>
                    </div>

                    <PaginationBar
                      page={safePageInv}
                      pageSize={invPageSize}
                      total={totalInv}
                      onPageChange={(next) => setInvPage(next)}
                      onPageSizeChange={(nextSize) => {
                        setInvPageSize(nextSize);
                        setInvPage(1);
                      }}
                      pageSizeOptions={[10, 25, 50]}
                      itemLabel="medicines"
                    />
                  </div>
                );
              })()}

              {tab === "prices" && data.priceHistory.length > 0 && (
                <div className="rounded-3xl border border-[#dae3ee] bg-white p-6 space-y-3">
                  <h3 className="font-serif text-[22px] text-[#0e1c33]">
                    Recent Price Change History
                  </h3>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="border-b border-[#dae3ee] text-[#5a6a80] uppercase">
                        <tr>
                          <th className="py-2 pr-4">Medicine</th>
                          <th className="py-2 pr-4">PTR</th>
                          <th className="py-2 pr-4">PTC</th>
                          <th className="py-2 pr-4">MRP</th>
                          <th className="py-2 pr-4">Updated By</th>
                          <th className="py-2">Timestamp (IST)</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#dae3ee]">
                        {data.priceHistory.slice(0, 10).map((h) => (
                          <tr key={String(h.id)}>
                            <td className="py-2 pr-4 font-medium">{String(h.medicineName)}</td>
                            <td className="py-2 pr-4">₹{Number(h.newPtr).toFixed(2)}</td>
                            <td className="py-2 pr-4">₹{Number(h.newPtc).toFixed(2)}</td>
                            <td className="py-2 pr-4">₹{Number(h.newMrp).toFixed(2)}</td>
                            <td className="py-2 pr-4">{String(h.changedBy)}</td>
                            <td className="py-2">{formatIST(String(h.changedAt), lang)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}

          {tab === "purchases" && (
            <AdminPurchasesTab
              inventory={data.inventory}
              purchases={data.purchases || []}
              onCreated={loadOverview}
              showToast={showToast}
            />
          )}

          {tab === "billing" && (
            <AdminBillingTab
              pharmacy={p}
              licences={data.licences}
              inventory={data.inventory}
              bills={data.bills || []}
              onCreated={loadOverview}
              showToast={showToast}
            />
          )}

          {tab === "import" && (
            <div className="rounded-3xl border border-[#dae3ee] bg-white p-6 sm:p-8 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-serif text-[28px] text-[#0e1c33]">
                    Bulk Inventory Import (CSV / XLSX)
                  </h2>
                  <p className="text-xs text-[#5a6a80]">
                    Download a sample template, upload your file, preview validation errors, and import transactionally.
                  </p>
                </div>
                <div className="flex gap-2">
                  <a
                    href="/api/admin/inventory/import?template=csv"
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#dae3ee] px-3.5 py-1.5 text-xs font-medium hover:bg-[#f3f7fb]"
                  >
                    <Download className="h-3.5 w-3.5" />
                    CSV Template
                  </a>
                  <a
                    href="/api/admin/inventory/import?template=xlsx"
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#dae3ee] px-3.5 py-1.5 text-xs font-medium hover:bg-[#f3f7fb]"
                  >
                    <Download className="h-3.5 w-3.5" />
                    XLSX Template
                  </a>
                </div>
              </div>

              <div className="rounded-2xl border-2 border-dashed border-[#dae3ee] bg-[#f3f7fb] p-5 grid grid-cols-1 sm:grid-cols-3 gap-3 items-center">
                <input
                  type="file"
                  accept=".csv,.xlsx,.xls"
                  onChange={(e) => {
                    setImportFile(e.target.files?.[0] || null);
                    setImportPreview(null);
                  }}
                  className="sm:col-span-2 text-sm file:mr-3 file:rounded-full file:border-0 file:bg-[#0b1f3f] file:px-4 file:py-2 file:text-xs file:font-semibold file:text-white"
                />
                <select
                  value={importStrategy}
                  onChange={(e) => setImportStrategy(e.target.value as "MERGE" | "REPLACE")}
                  className="rounded-xl border border-[#dae3ee] px-3 py-2 text-sm bg-white"
                >
                  <option value="MERGE">Mode: Merge / Update</option>
                  <option value="REPLACE">Mode: Replace All</option>
                </select>
              </div>

              <button
                type="button"
                disabled={!importFile}
                onClick={handleBulkPreview}
                className="inline-flex items-center gap-2 rounded-full bg-[#0b1f3f] px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-40"
              >
                <Upload className="h-4 w-4" />
                Preview & Validate File
              </button>

              {importPreview && (
                <div className="rounded-2xl border border-[#dae3ee] bg-[#f3f7fb] p-5 space-y-4 text-sm">
                  <p>
                    Total Rows: <strong>{importPreview.totalRows}</strong> · Valid:{" "}
                    <strong className="text-emerald-700">{importPreview.validRows.length}</strong> ·
                    Errors: <strong className="text-red-600">{importPreview.errors.length}</strong>
                  </p>

                  {importPreview.errors.length > 0 && (
                    <ul className="max-h-40 overflow-y-auto space-y-1 text-xs text-red-700 bg-red-50 p-3 rounded-xl">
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
                        className="rounded-full bg-[#0b1f3f] px-5 py-2 text-xs font-semibold text-white"
                      >
                        Commit {importPreview.validRows.length} Valid Rows to Draft
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleBulkCommit(true)}
                        className="rounded-full bg-amber-600 px-5 py-2 text-xs font-semibold text-white"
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
            <div className="rounded-3xl border border-[#dae3ee] bg-white p-6 sm:p-8 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-serif text-[28px] text-[#0e1c33]">
                  Weekly Stock Snapshots & Rollback
                </h2>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => handlePublishAction("CONFIRM_UNCHANGED")}
                    className="rounded-full border border-[#dae3ee] px-4 py-2 text-xs font-semibold hover:bg-[#f3f7fb]"
                  >
                    Confirm Unchanged Inventory
                  </button>
                  <button
                    type="button"
                    onClick={() => handlePublishAction("PUBLISH")}
                    className="rounded-full bg-[#0b1f3f] px-5 py-2 text-xs font-semibold text-white"
                  >
                    Publish New Snapshot
                  </button>
                </div>
              </div>

              <div className="space-y-3">
                {data.snapshots.map((snap) => (
                  <div
                    key={String(snap.id)}
                    className="rounded-2xl border border-[#dae3ee] bg-[#f3f7fb] p-4 flex flex-wrap items-center justify-between gap-3 text-sm"
                  >
                    <div>
                      <p className="font-semibold text-[#0e1c33]">
                        Snapshot v{String(snap.versionNumber)} · {String(snap.totalItems)} items
                      </p>
                      <p className="text-xs text-[#5a6a80]">
                        Published {formatIST(String(snap.publishedAt), lang)} by{" "}
                        {String(snap.publishedBy)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handlePublishAction("ROLLBACK", String(snap.id))}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#dae3ee] bg-white px-3.5 py-1.5 text-xs font-medium hover:bg-[#ddeffc]"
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
            <div className="rounded-3xl border border-[#dae3ee] bg-white p-6 sm:p-8 space-y-6">
              <div className="no-print flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-serif text-[28px] text-[#0e1c33]">
                    QR Code & Counter Display Poster
                  </h2>
                  <p className="text-xs text-[#5a6a80]">
                    Download SVG/PNG or print A4/A5 counter poster in Hindi & English.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <div className="inline-flex rounded-full border border-[#dae3ee] bg-[#f3f7fb] p-0.5 text-xs">
                    <button
                      type="button"
                      onClick={() => setPosterSize("A4")}
                      className={`rounded-full px-3 py-1 font-semibold ${
                        posterSize === "A4" ? "bg-[#0b1f3f] text-white" : "text-[#5a6a80]"
                      }`}
                    >
                      A4
                    </button>
                    <button
                      type="button"
                      onClick={() => setPosterSize("A5")}
                      className={`rounded-full px-3 py-1 font-semibold ${
                        posterSize === "A5" ? "bg-[#0b1f3f] text-white" : "text-[#5a6a80]"
                      }`}
                    >
                      A5
                    </button>
                  </div>
                  <a
                    href={`/api/public/qr?pharmacy=${p.slug}&format=png&download=1`}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#dae3ee] px-3.5 py-1.5 text-xs font-medium"
                  >
                    <Download className="h-3.5 w-3.5" />
                    PNG
                  </a>
                  <a
                    href={`/api/public/qr?pharmacy=${p.slug}&format=svg&download=1`}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#dae3ee] px-3.5 py-1.5 text-xs font-medium"
                  >
                    <Download className="h-3.5 w-3.5" />
                    SVG
                  </a>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#0b1f3f] px-4 py-1.5 text-xs font-semibold text-white"
                  >
                    <Printer className="h-3.5 w-3.5" />
                    Print {posterSize} Poster
                  </button>
                </div>
              </div>

              <div
                className={`mx-auto rounded-3xl border-2 border-[#0b1f3f] bg-white text-center space-y-4 ${
                  posterSize === "A4" ? "max-w-lg p-8" : "max-w-sm p-6"
                }`}
              >
                <p className="text-xs font-semibold uppercase tracking-widest text-[#e4682c]">
                  Public Information & Medicine Stock ({posterSize})
                </p>
                <h3 className="font-serif text-2xl text-[#0e1c33]">{String(p.name)}</h3>
                <p className="text-xs text-[#5a6a80]">{String(p.fullAddress)}</p>
                <div className="flex justify-center py-2">
                  <img
                    src={`/api/public/qr?pharmacy=${p.slug}&format=svg`}
                    alt="Pharmacy QR Code"
                    className="h-52 w-52 border border-[#dae3ee] rounded-2xl p-2"
                  />
                </div>
                <p className="text-base font-bold text-[#0e1c33]">
                  दवाओं का स्टॉक एवं फार्मेसी की जानकारी देखने के लिए QR Code स्कैन करें।
                </p>
                <p className="text-sm font-medium text-[#0b1f3f]">
                  Scan the QR code to view pharmacy details and medicine stock.
                </p>
                <p className="text-xs font-mono text-[#5a6a80]">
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
              className="rounded-3xl border border-[#dae3ee] bg-white p-6 sm:p-8 space-y-4 text-sm"
            >
              <h2 className="font-serif text-[28px] text-[#0e1c33]">
                Website & Disclosure Settings
              </h2>
              <div>
                <label className="block text-xs text-[#5a6a80] mb-1">Default Public Language</label>
                <select
                  name="defaultLanguage"
                  defaultValue={String(s.defaultLanguage || "en")}
                  className="rounded-xl border border-[#dae3ee] px-3.5 py-2 bg-white"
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
                className="rounded-full bg-[#0b1f3f] px-6 py-2.5 text-sm font-semibold text-white"
              >
                Save Settings
              </button>
            </form>
          )}

          {tab === "checklist" && (
            <div className="rounded-3xl border border-[#dae3ee] bg-white p-6 sm:p-8 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-serif text-[28px] text-[#0e1c33]">
                    Disclosure Readiness Checklist ({data.readiness.readinessPercent}%)
                  </h2>
                  <p className="text-xs text-[#5a6a80]">
                    {data.readiness.completeCount} of {data.readiness.applicableCount} applicable
                    checks complete.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="no-print inline-flex items-center gap-1.5 rounded-full border border-[#dae3ee] px-4 py-2 text-xs font-semibold hover:bg-[#f3f7fb]"
                >
                  <Printer className="h-4 w-4" />
                  Print Readiness Report
                </button>
              </div>

              <div className="rounded-2xl bg-[#ddeffc] p-4 flex items-start gap-2.5 text-xs text-[#0e1c33]">
                <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5 text-[#0b1f3f]" />
                <p>{lang === "hi" ? data.readiness.disclaimerHi : data.readiness.disclaimer}</p>
              </div>

              <div className="divide-y divide-[#dae3ee] border border-[#dae3ee] rounded-2xl">
                {data.readiness.items.map((item) => (
                  <div
                    key={item.ruleCode}
                    className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-sm"
                  >
                    <div>
                      <p className="font-medium text-[#0e1c33]">
                        {lang === "hi" ? item.titleHi : item.title}
                      </p>
                      <p className="text-xs text-[#5a6a80]">{item.detail}</p>
                    </div>
                    <span
                      className={`self-start sm:self-center inline-flex items-center gap-1 rounded-full px-3 py-0.5 text-xs font-semibold ${
                        item.status === "COMPLETE"
                          ? "bg-[#e1f4eb] text-[#0e1c33]"
                          : item.status === "NOT_APPLICABLE"
                            ? "bg-slate-100 text-slate-600"
                            : "bg-[#fce7eb] text-[#9f1239]"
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
                className="rounded-3xl border border-[#dae3ee] bg-white p-6 sm:p-8 space-y-4"
              >
                <h2 className="font-serif text-[28px] text-[#0e1c33]">Kodees Labs Support</h2>
                <input
                  placeholder="Subject"
                  required
                  value={ticketForm.subject}
                  onChange={(e) => setTicketForm({ ...ticketForm, subject: e.target.value })}
                  className="w-full rounded-xl border border-[#dae3ee] px-3.5 py-2.5 text-sm"
                />
                <textarea
                  placeholder="Describe your request..."
                  required
                  rows={3}
                  value={ticketForm.message}
                  onChange={(e) => setTicketForm({ ...ticketForm, message: e.target.value })}
                  className="w-full rounded-xl border border-[#dae3ee] px-3.5 py-2.5 text-sm"
                />
                <button
                  type="submit"
                  className="rounded-full bg-[#0b1f3f] px-5 py-2.5 text-sm font-semibold text-white"
                >
                  Submit Ticket
                </button>
              </form>

              <div className="space-y-3">
                {data.tickets.map((tkt) => (
                  <div
                    key={String(tkt.id)}
                    className="rounded-2xl border border-[#dae3ee] bg-white p-4 text-sm flex justify-between gap-4"
                  >
                    <div>
                      <p className="font-semibold text-[#0e1c33]">{String(tkt.subject)}</p>
                      <p className="text-xs text-[#5a6a80] mt-1">{String(tkt.message)}</p>
                    </div>
                    <span className="self-start rounded-full bg-[#ddeffc] text-[#0b1f3f] px-3 py-0.5 text-xs font-semibold">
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
