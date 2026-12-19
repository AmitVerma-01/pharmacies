import Link from "next/link";
import { ArrowRight } from "lucide-react";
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
  showPlus = false,
}: PillButtonProps) {
  const baseStyles =
    "inline-flex items-center justify-center gap-2 rounded-[10px] px-5 py-2.5 text-[14px] font-semibold leading-snug transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1769aa] focus-visible:ring-offset-2";

  const variantStyles = {
    navy: "bg-[#1769aa] text-white hover:bg-[#105283]",
    white: "bg-white text-[#172b4d] border border-[#e1e7ef] hover:bg-[#f5f8fc]",
    outline:
      "bg-white text-[#1769aa] border border-[#1769aa] hover:bg-[#e8f1fa]",
  };

  const content = (
    <>
      <span>{children}</span>
      {showPlus && <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />}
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
