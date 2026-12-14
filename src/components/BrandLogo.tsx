import Link from "next/link";
import { cn } from "@/lib/utils";

interface BrandLogoProps {
  variant?: "light" | "dark";
  className?: string;
}

export function BrandLogo({ variant = "light", className }: BrandLogoProps) {
  const isDarkBg = variant === "dark";

  return (
    <Link
      href="/"
      className={cn(
        "inline-flex items-center gap-2.5 select-none group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0b1f3f] rounded-md",
        className
      )}
      aria-label="Medivanta Pharmacy Home"
    >
      <span
        className={cn(
          "relative flex h-8 w-8 items-center justify-center rounded-lg transition-transform duration-200 group-hover:scale-105",
          isDarkBg ? "bg-white" : "bg-[#0b1f3f]"
        )}
      >
        <svg
          width="18"
          height="18"
          viewBox="0 0 18 18"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M7.5 2.5H10.5V7.5H15.5V10.5H10.5V15.5H7.5V10.5H2.5V7.5H7.5V2.5Z"
            fill={isDarkBg ? "#0b1f3f" : "#ffffff"}
          />
          <circle cx="14" cy="4" r="2" fill="#e4682c" />
        </svg>
      </span>
      <span
        className={cn(
          "text-[20px] font-bold leading-none tracking-[0.12em] uppercase",
          isDarkBg ? "text-white" : "text-[#0e1c33]"
        )}
      >
        MEDIVANTA
      </span>
    </Link>
  );
}
