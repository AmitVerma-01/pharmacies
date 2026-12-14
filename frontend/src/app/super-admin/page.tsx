"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Activity,
  ArrowLeft,
  Building2,
  Download,
  ExternalLink,
  FileText,
  HelpCircle,
  LogOut,
  Megaphone,
  Plus,
  Search,
  Shield,
  Sliders,
  X,
} from "lucide-react";
import { AdminLoginCard } from "@/components/AdminLoginCard";
import { formatIST } from "@/lib/time";

type SuperTab = "pharmacies" | "onboard" | "rules" | "support" | "audit";

interface SuperAdminData {
  session: { name: string; email: string; role: string };
  pharmacies: Array<{
    id: string;
    tenantId: string;
    slug: string;
    name: string;
    pharmacyType: "RETAIL" | "HOSPITAL";
    city: string;
    district: string;
    tenantStatus: "ACTIVE" | "SUSPENDED";
    isPublished: boolean;
    primaryDomain: string;
    medicineCount: number;
    pharmacistCount: number;
    licenceCount: number;
    lastStockPublishedAt: string | null;
    freshness: { status: string; daysSinceUpdate: number | null };
  }>;
  tickets: Array<{
    id: string;
    tenantName: string;
    subject: string;
    message: string;
    status: "OPEN" | "IN_PROGRESS" | "RESOLVED";
    createdBy: string;
  }>;
  rules: Array<{
    id: string;
    code: string;
    title: string;
    appliesTo: "ALL" | "RETAIL" | "HOSPITAL";
    isRequired: boolean;
    isActive: boolean;
  }>;
  auditLogs: Array<{
    id: string;
    userEmail: string | null;
    action: string;
    entityType: string;
    createdAt: string;
  }>;
}

export default function SuperAdminPage() {
  const [data, setData] = useState<SuperAdminData | null>(null);
  const [authRequired, setAuthRequired] = useState(false);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<SuperTab>("pharmacies");
  const [search, setSearch] = useState("");
  const [toast, setToast] = useState("");

  const [newTenant, setNewTenant] = useState({
    name: "",
    slug: "",
    pharmacyType: "RETAIL" as "RETAIL" | "HOSPITAL",
    licenceHolderName: "",
    phone: "",
    email: "",
    city: "Lucknow",
    district: "Lucknow",
    pinCode: "226001",
    addressLine: "",
    ownerName: "",
    ownerEmail: "",
    ownerPassword: "",
    customDomain: "",
  });

  const [announcement, setAnnouncement] = useState({ title: "", message: "" });

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 4000);
  };

  const loadData = useCallback(async () => {
    try {
      const res = await fetch("/api/super-admin/overview");
      if (res.status === 401 || res.status === 403) {
        setAuthRequired(true);
        setData(null);
        return;
      }
      if (!res.ok) throw new Error("Failed");
      setData(await res.json());
      setAuthRequired(false);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/super-admin/overview")
      .then(async (res) => {
        if (!active) return;
        if (res.status === 401 || res.status === 403) {
          setAuthRequired(true);
          setData(null);
          return;
        }
        if (res.ok) {
          setData(await res.json());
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

  if (loading && !data && !authRequired) {
    return (
      <div className="min-h-screen bg-[#f3f7fb] flex items-center justify-center p-12 text-sm text-[#5a6a80]">
        Loading Kodees Labs Super Admin...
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
          title="Kodees Labs Super Admin"
          subtitle="Centralized tenant, domain, regulatory rule, and monitoring portal."
          onSuccess={loadData}
          defaultRole="SUPER_ADMIN"
        />
      </div>
    );
  }

  const activeCount = data.pharmacies.filter((p) => p.tenantStatus === "ACTIVE").length;
  const hospitalCount = data.pharmacies.filter((p) => p.pharmacyType === "HOSPITAL").length;
  const openTickets = data.tickets.filter((t) => t.status !== "RESOLVED").length;

  const navItems: Array<{
    id: SuperTab;
    label: string;
    icon: React.ReactNode;
    badge?: number;
  }> = [
    { id: "pharmacies", label: "Pharmacies & Tenants", icon: <Activity className="h-4 w-4" />, badge: data.pharmacies.length },
    { id: "onboard", label: "Onboard Pharmacy", icon: <Plus className="h-4 w-4" /> },
    { id: "rules", label: "Regulatory Rules", icon: <Sliders className="h-4 w-4" />, badge: data.rules.length },
    { id: "support", label: "Tickets & Broadcasts", icon: <HelpCircle className="h-4 w-4" />, badge: openTickets || undefined },
    { id: "audit", label: "Audit Logs", icon: <FileText className="h-4 w-4" /> },
  ];

  const filteredPharmacies = data.pharmacies.filter((p) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return `${p.name} ${p.slug} ${p.city} ${p.district} ${p.primaryDomain}`
      .toLowerCase()
      .includes(q);
  });

  return (
    <div className="min-h-screen bg-[#f3f7fb]">
      {/* Single Unified Sticky Header */}
      <header className="sticky top-0 z-40 h-[72px] bg-[#0b1f3f] text-white px-5 sm:px-8 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-[#a9d4f5]">
            <Shield className="h-4 w-4" />
          </div>
          <div>
            <h1 className="font-serif text-[24px] leading-none">Kodees Labs Super Admin</h1>
            <p className="text-[11px] text-[#a9d4f5]">
              UPFSDA Multi-Tenant Platform Control
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 text-[12px]">
          <Link
            href="/"
            target="_blank"
            className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-white/20 px-3.5 py-1.5 hover:bg-white/10 transition-colors"
          >
            <span>Public Site</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>
          <a
            href="/api/super-admin/overview?export=csv"
            className="inline-flex items-center gap-1.5 rounded-full bg-white text-[#0b1f3f] px-4 py-1.5 font-semibold hover:bg-[#ddeffc] transition-colors"
          >
            <Download className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Export CSV</span>
          </a>
          <button
            type="button"
            onClick={async () => {
              await fetch("/api/auth/logout", { method: "POST" });
              setAuthRequired(true);
              setData(null);
            }}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/25 px-3.5 py-1.5 hover:bg-white/10 transition-colors"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </header>

      {toast && (
        <div className="mx-5 sm:mx-8 mt-4 rounded-2xl bg-[#0b1f3f] text-white px-5 py-3 text-sm font-medium flex items-center justify-between">
          <span>{toast}</span>
          <button type="button" onClick={() => setToast("")} className="text-white/70 hover:text-white">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 py-6 space-y-6">
        {/* Top KPI Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="rounded-3xl border border-[#dae3ee] bg-white p-5">
            <p className="text-[12px] text-[#5a6a80]">Total Pharmacies</p>
            <p className="mt-1 font-serif text-[34px] leading-none text-[#0e1c33]">
              {data.pharmacies.length}
            </p>
          </div>
          <div className="rounded-3xl border border-[#dae3ee] bg-[#e1f4eb] p-5">
            <p className="text-[12px] text-[#5a6a80]">Active Tenants</p>
            <p className="mt-1 font-serif text-[34px] leading-none text-[#0e1c33]">
              {activeCount}
            </p>
          </div>
          <div className="rounded-3xl border border-[#dae3ee] bg-[#ddeffc] p-5">
            <p className="text-[12px] text-[#5a6a80]">Hospital Pharmacies</p>
            <p className="mt-1 font-serif text-[34px] leading-none text-[#0b1f3f]">
              {hospitalCount}
            </p>
          </div>
          <div className="rounded-3xl border border-[#dae3ee] bg-[#fce7eb] p-5">
            <p className="text-[12px] text-[#5a6a80]">Open Support Tickets</p>
            <p className="mt-1 font-serif text-[34px] leading-none text-[#9f1239]">
              {openTickets}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Sidebar */}
          <aside className="lg:col-span-3">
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
                  <span className="flex items-center gap-2.5">
                    {item.icon}
                    <span>{item.label}</span>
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

          {/* Main Content */}
          <section className="lg:col-span-9 space-y-6">
            {tab === "pharmacies" && (
              <div className="rounded-3xl border border-[#dae3ee] bg-white overflow-hidden">
                <div className="px-6 py-5 border-b border-[#dae3ee] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <h2 className="font-serif text-[28px] text-[#0e1c33] flex items-center gap-2">
                    <Building2 className="h-5 w-5 text-[#0b1f3f]" />
                    Registered Pharmacies ({filteredPharmacies.length})
                  </h2>
                  <div className="relative w-full sm:w-72">
                    <Search className="h-4 w-4 text-[#5a6a80] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="search"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Search pharmacy, city, domain..."
                      className="w-full rounded-full border border-[#dae3ee] bg-[#f3f7fb] pl-10 pr-4 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-[#0b1f3f]"
                    />
                  </div>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs sm:text-sm">
                    <thead className="bg-[#f3f7fb] border-b border-[#dae3ee] text-xs uppercase text-[#5a6a80]">
                      <tr>
                        <th className="px-5 py-3.5">Pharmacy</th>
                        <th className="px-5 py-3.5">Type</th>
                        <th className="px-5 py-3.5">Primary Domain</th>
                        <th className="px-5 py-3.5">Stock Freshness</th>
                        <th className="px-5 py-3.5 text-right">Meds / Staff</th>
                        <th className="px-5 py-3.5">Status</th>
                        <th className="px-5 py-3.5 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#dae3ee]">
                      {filteredPharmacies.map((p) => (
                        <tr key={p.id} className="hover:bg-[#f3f7fb]/60">
                          <td className="px-5 py-3.5 font-medium text-[#0e1c33]">
                            {p.name}
                            <span className="block text-xs text-[#5a6a80]">
                              {p.city}, {p.district}
                            </span>
                          </td>
                          <td className="px-5 py-3.5">{p.pharmacyType}</td>
                          <td className="px-5 py-3.5 font-mono text-xs">{p.primaryDomain}</td>
                          <td className="px-5 py-3.5 text-xs">
                            <span className="font-semibold text-[#0b1f3f]">
                              {p.freshness.status}
                            </span>
                            <span className="block text-[#5a6a80]">
                              {formatIST(p.lastStockPublishedAt, "en")}
                            </span>
                          </td>
                          <td className="px-5 py-3.5 text-right">
                            {p.medicineCount} meds · {p.pharmacistCount} pharm
                          </td>
                          <td className="px-5 py-3.5">
                            <span
                              className={`rounded-full px-3 py-0.5 text-xs font-semibold ${
                                p.tenantStatus === "ACTIVE"
                                  ? "bg-[#e1f4eb] text-[#0e1c33]"
                                  : "bg-[#fce7eb] text-[#9f1239]"
                              }`}
                            >
                              {p.tenantStatus}
                            </span>
                          </td>
                          <td className="px-5 py-3.5 text-right">
                            <button
                              type="button"
                              onClick={async () => {
                                const next =
                                  p.tenantStatus === "ACTIVE" ? "SUSPENDED" : "ACTIVE";
                                await fetch("/api/super-admin/tenants", {
                                  method: "PATCH",
                                  headers: { "Content-Type": "application/json" },
                                  body: JSON.stringify({
                                    tenantId: p.tenantId,
                                    status: next,
                                  }),
                                });
                                showToast(`Tenant ${p.name} set to ${next}`);
                                loadData();
                              }}
                              className="rounded-full border border-[#dae3ee] px-3 py-1 text-xs font-medium hover:bg-[#ddeffc]"
                            >
                              {p.tenantStatus === "ACTIVE" ? "Suspend" : "Activate"}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {tab === "onboard" && (
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const res = await fetch("/api/super-admin/tenants", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(newTenant),
                  });
                  const json = await res.json();
                  if (res.ok) {
                    showToast(`Onboarded ${newTenant.name}!`);
                    setNewTenant((f) => ({ ...f, name: "", slug: "", ownerEmail: "" }));
                    setTab("pharmacies");
                    loadData();
                  } else {
                    showToast(json.message || "Failed to onboard pharmacy.");
                  }
                }}
                className="rounded-3xl border border-[#dae3ee] bg-white p-6 sm:p-8 space-y-5"
              >
                <div>
                  <p className="font-script text-[22px] text-[#e4682c] leading-none">
                    new tenant
                  </p>
                  <h2 className="font-serif text-[28px] text-[#0e1c33]">
                    Onboard New Pharmacy Tenant
                  </h2>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
                  <input
                    placeholder="Pharmacy Name *"
                    required
                    value={newTenant.name}
                    onChange={(e) => setNewTenant({ ...newTenant, name: e.target.value })}
                    className="rounded-xl border border-[#dae3ee] px-3.5 py-2"
                  />
                  <input
                    placeholder="Subdomain Slug (e.g. guptapharmacy) *"
                    required
                    value={newTenant.slug}
                    onChange={(e) =>
                      setNewTenant({ ...newTenant, slug: e.target.value.toLowerCase() })
                    }
                    className="rounded-xl border border-[#dae3ee] px-3.5 py-2"
                  />
                  <select
                    value={newTenant.pharmacyType}
                    onChange={(e) =>
                      setNewTenant({
                        ...newTenant,
                        pharmacyType: e.target.value as "RETAIL" | "HOSPITAL",
                      })
                    }
                    className="rounded-xl border border-[#dae3ee] px-3.5 py-2 bg-white"
                  >
                    <option value="RETAIL">Standalone Retail Pharmacy</option>
                    <option value="HOSPITAL">Hospital-Based Pharmacy</option>
                  </select>
                  <input
                    placeholder="Licence Holder Name *"
                    required
                    value={newTenant.licenceHolderName}
                    onChange={(e) =>
                      setNewTenant({ ...newTenant, licenceHolderName: e.target.value })
                    }
                    className="rounded-xl border border-[#dae3ee] px-3.5 py-2"
                  />
                  <input
                    placeholder="Phone *"
                    required
                    value={newTenant.phone}
                    onChange={(e) => setNewTenant({ ...newTenant, phone: e.target.value })}
                    className="rounded-xl border border-[#dae3ee] px-3.5 py-2"
                  />
                  <input
                    placeholder="Business Email *"
                    type="email"
                    required
                    value={newTenant.email}
                    onChange={(e) => setNewTenant({ ...newTenant, email: e.target.value })}
                    className="rounded-xl border border-[#dae3ee] px-3.5 py-2"
                  />
                  <input
                    placeholder="Address Line *"
                    required
                    value={newTenant.addressLine}
                    onChange={(e) =>
                      setNewTenant({ ...newTenant, addressLine: e.target.value })
                    }
                    className="rounded-xl border border-[#dae3ee] px-3.5 py-2"
                  />
                  <input
                    placeholder="City *"
                    required
                    value={newTenant.city}
                    onChange={(e) => setNewTenant({ ...newTenant, city: e.target.value })}
                    className="rounded-xl border border-[#dae3ee] px-3.5 py-2"
                  />
                  <input
                    placeholder="6-digit PIN Code *"
                    required
                    value={newTenant.pinCode}
                    onChange={(e) => setNewTenant({ ...newTenant, pinCode: e.target.value })}
                    className="rounded-xl border border-[#dae3ee] px-3.5 py-2"
                  />
                  <input
                    placeholder="Owner Full Name *"
                    required
                    value={newTenant.ownerName}
                    onChange={(e) => setNewTenant({ ...newTenant, ownerName: e.target.value })}
                    className="rounded-xl border border-[#dae3ee] px-3.5 py-2"
                  />
                  <input
                    placeholder="Owner Login Email *"
                    type="email"
                    required
                    value={newTenant.ownerEmail}
                    onChange={(e) =>
                      setNewTenant({ ...newTenant, ownerEmail: e.target.value })
                    }
                    className="rounded-xl border border-[#dae3ee] px-3.5 py-2"
                  />
                  <input
                    placeholder="Owner Password (min 6 chars) *"
                    type="password"
                    required
                    value={newTenant.ownerPassword}
                    onChange={(e) =>
                      setNewTenant({ ...newTenant, ownerPassword: e.target.value })
                    }
                    className="rounded-xl border border-[#dae3ee] px-3.5 py-2"
                  />
                </div>
                <button
                  type="submit"
                  className="rounded-full bg-[#0b1f3f] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#1d3661]"
                >
                  Create Pharmacy & Owner Account
                </button>
              </form>
            )}

            {tab === "rules" && (
              <div className="rounded-3xl border border-[#dae3ee] bg-white p-6 sm:p-8 space-y-4">
                <h2 className="font-serif text-[28px] text-[#0e1c33]">
                  Configurable Disclosure Rules Engine
                </h2>
                <div className="divide-y divide-[#dae3ee] border border-[#dae3ee] rounded-2xl">
                  {data.rules.map((r) => (
                    <div
                      key={r.id}
                      className="p-4 flex flex-wrap items-center justify-between gap-3 text-sm"
                    >
                      <div>
                        <p className="font-medium text-[#0e1c33]">{r.title}</p>
                        <p className="text-xs text-[#5a6a80]">
                          Code: {r.code} · Applies To: {r.appliesTo}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={async () => {
                          await fetch("/api/super-admin/rules", {
                            method: "PUT",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({
                              id: r.id,
                              isActive: !r.isActive,
                              isRequired: r.isRequired,
                              appliesTo: r.appliesTo,
                            }),
                          });
                          loadData();
                        }}
                        className={`rounded-full px-3.5 py-1 text-xs font-semibold ${
                          r.isActive
                            ? "bg-[#e1f4eb] text-[#0e1c33]"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {r.isActive ? "Active" : "Disabled"}
                      </button>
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
                    const res = await fetch("/api/super-admin/announcements", {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify(announcement),
                    });
                    if (res.ok) {
                      showToast("Announcement broadcast to all pharmacies.");
                      setAnnouncement({ title: "", message: "" });
                      loadData();
                    }
                  }}
                  className="rounded-3xl border border-[#dae3ee] bg-white p-6 space-y-4"
                >
                  <h2 className="font-serif text-[26px] text-[#0e1c33] flex items-center gap-2">
                    <Megaphone className="h-5 w-5 text-[#e4682c]" />
                    Broadcast Announcement
                  </h2>
                  <input
                    placeholder="Announcement Title"
                    required
                    value={announcement.title}
                    onChange={(e) =>
                      setAnnouncement({ ...announcement, title: e.target.value })
                    }
                    className="w-full rounded-xl border border-[#dae3ee] px-3.5 py-2 text-sm"
                  />
                  <textarea
                    placeholder="Message..."
                    required
                    rows={3}
                    value={announcement.message}
                    onChange={(e) =>
                      setAnnouncement({ ...announcement, message: e.target.value })
                    }
                    className="w-full rounded-xl border border-[#dae3ee] px-3.5 py-2 text-sm"
                  />
                  <button
                    type="submit"
                    className="rounded-full bg-[#0b1f3f] px-5 py-2 text-sm font-semibold text-white"
                  >
                    Send Announcement
                  </button>
                </form>

                <div className="rounded-3xl border border-[#dae3ee] bg-white p-6 space-y-4">
                  <h2 className="font-serif text-[26px] text-[#0e1c33]">
                    Support Tickets ({data.tickets.length})
                  </h2>
                  <div className="space-y-3">
                    {data.tickets.map((tkt) => (
                      <div
                        key={tkt.id}
                        className="rounded-2xl border border-[#dae3ee] bg-[#f3f7fb] p-4 flex flex-wrap items-center justify-between gap-3 text-sm"
                      >
                        <div>
                          <p className="font-semibold text-[#0e1c33]">
                            {tkt.subject}{" "}
                            <span className="text-xs font-normal text-[#5a6a80]">
                              ({tkt.tenantName})
                            </span>
                          </p>
                          <p className="text-xs text-[#5a6a80] mt-1">{tkt.message}</p>
                        </div>
                        <select
                          value={tkt.status}
                          onChange={async (e) => {
                            await fetch("/api/super-admin/tickets", {
                              method: "PATCH",
                              headers: { "Content-Type": "application/json" },
                              body: JSON.stringify({
                                ticketId: tkt.id,
                                status: e.target.value,
                              }),
                            });
                            showToast("Ticket status updated.");
                            loadData();
                          }}
                          className="rounded-full border border-[#dae3ee] bg-white px-3 py-1 text-xs font-semibold"
                        >
                          <option value="OPEN">OPEN</option>
                          <option value="IN_PROGRESS">IN_PROGRESS</option>
                          <option value="RESOLVED">RESOLVED</option>
                        </select>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {tab === "audit" && (
              <div className="rounded-3xl border border-[#dae3ee] bg-white p-6 space-y-4">
                <h2 className="font-serif text-[28px] text-[#0e1c33]">Platform Audit Logs</h2>
                <div className="divide-y divide-[#dae3ee] text-xs">
                  {data.auditLogs.map((log) => (
                    <div key={log.id} className="py-3 flex justify-between gap-2">
                      <div>
                        <span className="font-semibold text-[#0e1c33]">{log.action}</span>
                        <span className="block text-[#5a6a80]">
                          {log.userEmail || "System"} · {log.entityType}
                        </span>
                      </div>
                      <span className="text-[#5a6a80] shrink-0">
                        {formatIST(log.createdAt, "en")}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
