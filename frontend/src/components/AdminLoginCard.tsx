"use client";

import { useState } from "react";
import { Lock, ShieldCheck } from "lucide-react";

interface AdminLoginCardProps {
  title: string;
  subtitle: string;
  onSuccess: () => void;
  defaultRole?: "RETAIL" | "HOSPITAL" | "SUPER_ADMIN";
}

export function AdminLoginCard({
  title,
  subtitle,
  onSuccess,
  defaultRole = "RETAIL",
}: AdminLoginCardProps) {
  const [email, setEmail] = useState(
    defaultRole === "SUPER_ADMIN"
      ? "superadmin@kodeeslabs.com"
      : defaultRole === "HOSPITAL"
        ? "admin@arogyahospital.in"
        : "rajesh@sharmamedical.in"
  );
  const [password, setPassword] = useState(
    defaultRole === "SUPER_ADMIN"
      ? "Kodees@2026"
      : defaultRole === "HOSPITAL"
        ? "Arogya@2026"
        : "Sharma@2026"
  );
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Login failed");
        return;
      }
      onSuccess();
    } catch {
      setError("Network error while signing in.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-md my-12 rounded-2xl border border-[#dbe4ee] bg-white p-7 shadow-sm">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0f766e] text-white">
          <Lock className="h-5 w-5" />
        </div>
        <div>
          <h1 className="font-serif text-2xl text-[#0e1c33]">{title}</h1>
          <p className="text-xs text-[#475569]">{subtitle}</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <div>
          <label className="block text-xs font-medium text-[#475569] mb-1">
            Email Address
          </label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-xl border border-[#dbe4ee] px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#0f766e]"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-[#475569] mb-1">
            Password
          </label>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-xl border border-[#dbe4ee] px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#0f766e]"
          />
        </div>

        {error && (
          <p className="rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-xs text-red-700">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-xl bg-[#0f766e] py-2.5 text-sm font-semibold text-white hover:bg-[#0d655e] disabled:opacity-50"
        >
          {loading ? "Signing in..." : "Sign In"}
        </button>
      </form>

      <div className="mt-6 pt-4 border-t border-[#dbe4ee] space-y-2">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-[#475569] flex items-center gap-1">
          <ShieldCheck className="h-3.5 w-3.5 text-[#0f766e]" />
          Demo Accounts (Development)
        </p>
        <div className="grid grid-cols-1 gap-1.5 text-xs">
          <button
            type="button"
            onClick={() => {
              setEmail("rajesh@sharmamedical.in");
              setPassword("Sharma@2026");
            }}
            className="text-left rounded-lg border border-[#dbe4ee] px-3 py-1.5 hover:bg-slate-50"
          >
            <strong>Retail Owner:</strong> rajesh@sharmamedical.in / Sharma@2026
          </button>
          <button
            type="button"
            onClick={() => {
              setEmail("admin@arogyahospital.in");
              setPassword("Arogya@2026");
            }}
            className="text-left rounded-lg border border-[#dbe4ee] px-3 py-1.5 hover:bg-slate-50"
          >
            <strong>Hospital Owner:</strong> admin@arogyahospital.in / Arogya@2026
          </button>
          <button
            type="button"
            onClick={() => {
              setEmail("superadmin@kodeeslabs.com");
              setPassword("Kodees@2026");
            }}
            className="text-left rounded-lg border border-[#dbe4ee] px-3 py-1.5 hover:bg-slate-50"
          >
            <strong>Super Admin:</strong> superadmin@kodeeslabs.com / Kodees@2026
          </button>
        </div>
      </div>
    </div>
  );
}
