import Link from "next/link";
import { Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

interface PillButtonProps {
  href?: string;
  onClick?: () => void;
  type?: "button" | "submit" | "reset";
  variant?: "navy" | "white" | "outline";
  children: ReactNode;
  className?: string;
  showPlus?: boolean;
}

export function PillButton({
  href,
  onClick,
  type = "button",
  variant = "navy",
  children,
  className,
  showPlus = true,
}: PillButtonProps) {
  const baseStyles =
    "group inline-flex items-center justify-between gap-3 rounded-full pl-5 pr-1.5 py-1.5 text-[14px] font-medium leading-[1.2] transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0b1f3f] focus-visible:ring-offset-2";

  const variantStyles = {
    navy: "bg-[#0b1f3f] text-white hover:bg-[#1d3661]",
    white: "bg-white text-[#0e1c33] hover:bg-[#f3f7fb] shadow-sm",
    outline:
      "bg-white text-[#0e1c33] border border-[#dae3ee] hover:border-[#0b1f3f] hover:bg-[#f3f7fb]",
  };

  const badgeStyles = {
    navy: "bg-white/15 text-white group-hover:bg-white/25",
    white: "bg-[#0b1f3f] text-white group-hover:bg-[#1d3661]",
    outline: "bg-[#0b1f3f] text-white group-hover:bg-[#1d3661]",
  };

  const content = (
    <>
      <span>{children}</span>
      {showPlus && (
        <span
          className={cn(
            "flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-transform duration-200 group-hover:rotate-90",
            badgeStyles[variant]
          )}
          aria-hidden="true"
        >
          <Plus className="h-4 w-4 stroke-[2]" />
        </span>
      )}
    </>
  );

  if (href) {
    return (
      <Link href={href} className={cn(baseStyles, variantStyles[variant], className)}>
        {content}
      </Link>
    );
  }

  return (
    <button
      type={type}
      onClick={onClick}
      className={cn(baseStyles, variantStyles[variant], className)}
    >
      {content}
    </button>
  );
}
