"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";

export function CopyBadge({ value, label }: { value: string; label?: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      title="Copy number"
      className="inline-flex items-center gap-1.5 rounded-full border border-[#dae3ee] bg-white px-3 py-1 text-[12px] font-mono font-semibold text-[#0b1f3f] hover:bg-[#f3f7fb] transition-colors"
    >
      {label && <span className="font-sans font-normal text-[#5a6a80]">{label}:</span>}
      <span>{value}</span>
      {copied ? (
        <Check className="h-3.5 w-3.5 text-emerald-600" />
      ) : (
        <Copy className="h-3.5 w-3.5 text-[#5a6a80]" />
      )}
    </button>
  );
}
