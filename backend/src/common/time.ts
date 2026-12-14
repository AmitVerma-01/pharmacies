export type StockFreshnessStatus =
  | "CURRENT"
  | "DUE_SOON"
  | "OVERDUE"
  | "NEVER_PUBLISHED";

export function getStockFreshness(
  lastPublishedAt: Date | string | null | undefined
): {
  status: StockFreshnessStatus;
  daysSinceUpdate: number | null;
} {
  if (!lastPublishedAt) {
    return { status: "NEVER_PUBLISHED", daysSinceUpdate: null };
  }
  const ts =
    typeof lastPublishedAt === "string"
      ? new Date(lastPublishedAt).getTime()
      : lastPublishedAt.getTime();
  const days = Math.floor((Date.now() - ts) / (1000 * 60 * 60 * 24));
  if (days <= 5) return { status: "CURRENT", daysSinceUpdate: days };
  if (days <= 7) return { status: "DUE_SOON", daysSinceUpdate: days };
  return { status: "OVERDUE", daysSinceUpdate: days };
}

export function addDays(date: Date, days: number): Date {
  const next = new Date(date.getTime());
  next.setUTCDate(next.getUTCDate() + days);
  return next;
}
