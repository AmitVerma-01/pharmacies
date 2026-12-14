export type StockFreshnessStatus = "CURRENT" | "DUE_SOON" | "OVERDUE" | "NEVER_PUBLISHED";
export declare function getStockFreshness(lastPublishedAt: Date | string | null | undefined): {
    status: StockFreshnessStatus;
    daysSinceUpdate: number | null;
};
export declare function addDays(date: Date, days: number): Date;
