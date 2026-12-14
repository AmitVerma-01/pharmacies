"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

export function PublicOnly({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  if (pathname.startsWith("/admin") || pathname.startsWith("/super-admin")) {
    return null;
  }
  return <>{children}</>;
}
