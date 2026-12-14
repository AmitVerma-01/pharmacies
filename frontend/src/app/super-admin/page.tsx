"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Activity,
  Download,
  LogOut,
  Megaphone,
  Plus,
  Shield,
  Sliders,
} from "lucide-react";
import { AdminLoginCard } from "@/components/AdminLoginCard";
import { formatIST } from "@/lib/time";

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
    status: string;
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
      <div className="p-12 text-center text-sm text-[#475569]">
        Loading Kodees Labs Super Admin...
      </div>
    );
  }

  if (authRequired || !data) {
    return (
      <div className="px-4 py-8 bg-[#f8fafc] min-h-[70vh]">
        <AdminLoginCard
          title="Kodees Labs Super Admin"
          subtitle="Centralized tenant, domain, regulatory rule, and monitoring portal."
          onSuccess={loadData}
          defaultRole="SUPER_ADMIN"
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f8fafc]">
      <div className="bg-[#0b1f3f] text-white px-4 sm:px-8 py-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Shield className="h-6 w-6 text-emerald-400" />
          <div>
            <p className="text-[11px] uppercase tracking-wider text-emerald-300 font-semibold">
              Kodees Labs Platform Control
            </p>
            <h1 className="font-serif text-2xl">Super Admin Dashboard</h1>
          </div>
        </div>
        <div className="flex items-center gap-3 text-xs">
          <a
            href="/api/super-admin/overview?export=csv"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0f766e] px-3 py-1.5 font-semibold text-white hover:bg-[#0d655e]"
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV Report
          </a>
          <button
            type="button"
            onClick={async () => {
              await fetch("/api/auth/logout", { method: "POST" });
              setAuthRequired(true);
              setData(null);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-600 px-3 py-1.5 hover:bg-slate-800"
          >
            <LogOut className="h-3.5 w-3.5" />
            Logout
          </button>
        </div>
      </div>

      {toast && (
        <div className="mx-4 sm:mx-8 mt-4 rounded-xl bg-[#0f766e] text-white px-4 py-3 text-sm font-medium">
          {toast}
        </div>
      )}

      <div className="mx-auto max-w-[1400px] px-4 sm:px-8 py-8 space-y-8">
        {/* Pharmacies Table */}
        <div className="rounded-2xl border border-[#dbe4ee] bg-white overflow-hidden">
          <div className="px-6 py-4 border-b border-[#dbe4ee] flex items-center justify-between">
            <h2 className="font-serif text-2xl text-[#0e1c33] flex items-center gap-2">
              <Activity className="h-5 w-5 text-[#0f766e]" />
              Registered Pharmacies ({data.pharmacies.length})
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-[#f8fafc] border-b border-[#dbe4ee] text-xs uppercase text-[#475569]">
                <tr>
                  <th className="px-4 py-3">Pharmacy</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">Domain</th>
                  <th className="px-4 py-3">Stock Freshness</th>
                  <th className="px-4 py-3 text-right">Meds / Staff</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#dbe4ee]">
                {data.pharmacies.map((p) => (
                  <tr key={p.id}>
                    <td className="px-4 py-3 font-medium">
                      {p.name}
                      <span className="block text-xs text-[#475569]">
                        {p.city}, {p.district}
                      </span>
                    </td>
                    <td className="px-4 py-3">{p.pharmacyType}</td>
                    <td className="px-4 py-3 font-mono text-xs">{p.primaryDomain}</td>
                    <td className="px-4 py-3 text-xs">
                      <span className="font-semibold text-[#0f766e]">
                        {p.freshness.status}
                      </span>
                      <span className="block text-[#475569]">
                        {formatIST(p.lastStockPublishedAt, "en")}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      {p.medicineCount} meds · {p.pharmacistCount} pharm
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          p.tenantStatus === "ACTIVE"
                            ? "bg-emerald-50 text-[#0f766e]"
                            : "bg-red-50 text-red-700"
                        }`}
                      >
                        {p.tenantStatus}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={async () => {
                          const next = p.tenantStatus === "ACTIVE" ? "SUSPENDED" : "ACTIVE";
                          await fetch("/api/super-admin/tenants", {
                            method: "PATCH",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({ tenantId: p.tenantId, status: next }),
                          });
                          showToast(`Tenant ${p.name} set to ${next}`);
                          loadData();
                        }}
                        className="rounded-lg border border-[#dbe4ee] px-2.5 py-1 text-xs font-medium hover:bg-slate-50"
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

        {/* Onboard New Pharmacy */}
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
              loadData();
            } else {
              showToast(json.message || "Failed to onboard pharmacy.");
            }
          }}
          className="rounded-2xl border border-[#dbe4ee] bg-white p-6 space-y-4"
        >
          <h2 className="font-serif text-2xl text-[#0e1c33] flex items-center gap-2">
            <Plus className="h-5 w-5 text-[#0f766e]" />
            Onboard New Pharmacy Tenant
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
            <input
              placeholder="Pharmacy Name *"
              required
              value={newTenant.name}
              onChange={(e) => setNewTenant({ ...newTenant, name: e.target.value })}
              className="rounded-lg border border-[#dbe4ee] px-3 py-2"
            />
            <input
              placeholder="Subdomain Slug (lowercase, e.g. guptapharmacy) *"
              required
              value={newTenant.slug}
              onChange={(e) => setNewTenant({ ...newTenant, slug: e.target.value.toLowerCase() })}
              className="rounded-lg border border-[#dbe4ee] px-3 py-2"
            />
            <select
              value={newTenant.pharmacyType}
              onChange={(e) =>
                setNewTenant({ ...newTenant, pharmacyType: e.target.value as "RETAIL" | "HOSPITAL" })
              }
              className="rounded-lg border border-[#dbe4ee] px-3 py-2 bg-white"
            >
              <option value="RETAIL">Standalone Retail Pharmacy</option>
              <option value="HOSPITAL">Hospital-Based Pharmacy</option>
            </select>
            <input
              placeholder="Licence Holder Name *"
              required
              value={newTenant.licenceHolderName}
              onChange={(e) => setNewTenant({ ...newTenant, licenceHolderName: e.target.value })}
              className="rounded-lg border border-[#dbe4ee] px-3 py-2"
            />
            <input
              placeholder="Phone *"
              required
              value={newTenant.phone}
              onChange={(e) => setNewTenant({ ...newTenant, phone: e.target.value })}
              className="rounded-lg border border-[#dbe4ee] px-3 py-2"
            />
            <input
              placeholder="Business Email *"
              type="email"
              required
              value={newTenant.email}
              onChange={(e) => setNewTenant({ ...newTenant, email: e.target.value })}
              className="rounded-lg border border-[#dbe4ee] px-3 py-2"
            />
            <input
              placeholder="Address Line *"
              required
              value={newTenant.addressLine}
              onChange={(e) => setNewTenant({ ...newTenant, addressLine: e.target.value })}
              className="rounded-lg border border-[#dbe4ee] px-3 py-2"
            />
            <input
              placeholder="City *"
              required
              value={newTenant.city}
              onChange={(e) => setNewTenant({ ...newTenant, city: e.target.value })}
              className="rounded-lg border border-[#dbe4ee] px-3 py-2"
            />
            <input
              placeholder="6-digit PIN Code *"
              required
              value={newTenant.pinCode}
              onChange={(e) => setNewTenant({ ...newTenant, pinCode: e.target.value })}
              className="rounded-lg border border-[#dbe4ee] px-3 py-2"
            />
            <input
              placeholder="Owner Full Name *"
              required
              value={newTenant.ownerName}
              onChange={(e) => setNewTenant({ ...newTenant, ownerName: e.target.value })}
              className="rounded-lg border border-[#dbe4ee] px-3 py-2"
            />
            <input
              placeholder="Owner Login Email *"
              type="email"
              required
              value={newTenant.ownerEmail}
              onChange={(e) => setNewTenant({ ...newTenant, ownerEmail: e.target.value })}
              className="rounded-lg border border-[#dbe4ee] px-3 py-2"
            />
            <input
              placeholder="Owner Password (min 6 chars) *"
              type="password"
              required
              value={newTenant.ownerPassword}
              onChange={(e) => setNewTenant({ ...newTenant, ownerPassword: e.target.value })}
              className="rounded-lg border border-[#dbe4ee] px-3 py-2"
            />
          </div>
          <button
            type="submit"
            className="rounded-xl bg-[#0f766e] px-5 py-2.5 text-sm font-semibold text-white"
          >
            Create Pharmacy & Owner Account
          </button>
        </form>

        {/* Configurable Regulatory Rules */}
        <div className="rounded-2xl border border-[#dbe4ee] bg-white p-6 space-y-4">
          <h2 className="font-serif text-2xl text-[#0e1c33] flex items-center gap-2">
            <Sliders className="h-5 w-5 text-[#0b4f8a]" />
            Configurable Disclosure Rules Engine
          </h2>
          <div className="divide-y divide-[#dbe4ee] border border-[#dbe4ee] rounded-xl">
            {data.rules.map((r) => (
              <div
                key={r.id}
                className="p-3.5 flex flex-wrap items-center justify-between gap-3 text-sm"
              >
                <div>
                  <p className="font-medium text-[#0e1c33]">{r.title}</p>
                  <p className="text-xs text-[#475569]">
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
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${
                    r.isActive
                      ? "bg-emerald-50 text-[#0f766e]"
                      : "bg-slate-100 text-slate-600"
                  }`}
                >
                  {r.isActive ? "Active" : "Disabled"}
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Announcements & Audit Logs */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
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
            className="rounded-2xl border border-[#dbe4ee] bg-white p-6 space-y-4"
          >
            <h2 className="font-serif text-xl text-[#0e1c33] flex items-center gap-2">
              <Megaphone className="h-5 w-5 text-[#0f766e]" />
              Broadcast Announcement
            </h2>
            <input
              placeholder="Announcement Title"
              required
              value={announcement.title}
              onChange={(e) => setAnnouncement({ ...announcement, title: e.target.value })}
              className="w-full rounded-lg border border-[#dbe4ee] px-3 py-2 text-sm"
            />
            <textarea
              placeholder="Message..."
              required
              rows={3}
              value={announcement.message}
              onChange={(e) => setAnnouncement({ ...announcement, message: e.target.value })}
              className="w-full rounded-lg border border-[#dbe4ee] px-3 py-2 text-sm"
            />
            <button
              type="submit"
              className="rounded-xl bg-[#0b4f8a] px-4 py-2 text-sm font-semibold text-white"
            >
              Send Announcement
            </button>
          </form>

          <div className="rounded-2xl border border-[#dbe4ee] bg-white p-6 space-y-3">
            <h2 className="font-serif text-xl text-[#0e1c33]">Recent Audit Logs</h2>
            <div className="max-h-64 overflow-y-auto divide-y divide-[#dbe4ee] text-xs">
              {data.auditLogs.map((log) => (
                <div key={log.id} className="py-2 flex justify-between gap-2">
                  <div>
                    <span className="font-semibold text-[#0e1c33]">{log.action}</span>
                    <span className="block text-[#475569]">
                      {log.userEmail || "System"} · {log.entityType}
                    </span>
                  </div>
                  <span className="text-[#475569] shrink-0">
                    {formatIST(log.createdAt, "en")}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
