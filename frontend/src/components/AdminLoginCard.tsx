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
    <div className="mx-auto max-w-md my-10 rounded-3xl border border-[#dae3ee] bg-white p-8 shadow-sm">
      <div className="flex items-center gap-3.5">
        <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#0b1f3f] text-white">
          <Lock className="h-4 w-4" />
        </div>
        <div>
          <p className="font-script text-[22px] text-[#e4682c] leading-none">
            secure access
          </p>
          <h1 className="font-serif text-[28px] leading-tight text-[#0e1c33]">{title}</h1>
        </div>
      </div>
      <p className="mt-2 text-[13px] text-[#5a6a80]">{subtitle}</p>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <div>
          <label className="block text-[12px] font-medium text-[#5a6a80] mb-1.5">
            Email Address
          </label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-xl border border-[#dae3ee] px-3.5 py-2.5 text-[14px] focus:outline-none focus:ring-2 focus:ring-[#0b1f3f]"
          />
        </div>
        <div>
          <label className="block text-[12px] font-medium text-[#5a6a80] mb-1.5">
            Password
          </label>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-xl border border-[#dae3ee] px-3.5 py-2.5 text-[14px] focus:outline-none focus:ring-2 focus:ring-[#0b1f3f]"
          />
        </div>

        {error && (
          <p className="rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-[13px] text-red-700">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-full bg-[#0b1f3f] py-3 text-[14px] font-semibold text-white hover:bg-[#1d3661] transition-colors disabled:opacity-50"
        >
          {loading ? "Signing in..." : "Sign In"}
        </button>
      </form>

      <div className="mt-6 pt-5 border-t border-[#dae3ee] space-y-2">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-[#5a6a80] flex items-center gap-1.5">
          <ShieldCheck className="h-3.5 w-3.5 text-[#0b1f3f]" />
          Demo Accounts (Development)
        </p>
        <div className="grid grid-cols-1 gap-2 text-[12px]">
          <button
            type="button"
            onClick={() => {
              setEmail("rajesh@sharmamedical.in");
              setPassword("Sharma@2026");
            }}
            className="text-left rounded-xl border border-[#dae3ee] bg-[#f3f7fb] px-3.5 py-2 hover:bg-[#ddeffc] transition-colors"
          >
            <strong>Retail Owner:</strong> rajesh@sharmamedical.in / Sharma@2026
          </button>
          <button
            type="button"
            onClick={() => {
              setEmail("admin@arogyahospital.in");
              setPassword("Arogya@2026");
            }}
            className="text-left rounded-xl border border-[#dae3ee] bg-[#f3f7fb] px-3.5 py-2 hover:bg-[#ddeffc] transition-colors"
          >
            <strong>Hospital Owner:</strong> admin@arogyahospital.in / Arogya@2026
          </button>
          <button
            type="button"
            onClick={() => {
              setEmail("superadmin@kodeeslabs.com");
              setPassword("Kodees@2026");
            }}
            className="text-left rounded-xl border border-[#dae3ee] bg-[#f3f7fb] px-3.5 py-2 hover:bg-[#ddeffc] transition-colors"
          >
            <strong>Super Admin:</strong> superadmin@kodeeslabs.com / Kodees@2026
          </button>
        </div>
      </div>
    </div>
  );
}
