export interface ParsedImportRow {
    rowNumber: number;
    medicineName: string;
    brandName: string;
    genericName: string;
    saltComposition: string;
    manufacturer: string;
    strength: string;
    dosageForm: string;
    packSize: string;
    category: string;
    quantity: number;
    availabilityStatus: "IN_STOCK" | "LOW_STOCK" | "OUT_OF_STOCK" | "NOT_CONFIRMED";
    mrp: number;
    sellingPrice: number;
    ptr?: number;
    ptc?: number;
    unitType?: string;
}
export interface ImportValidationError {
    rowNumber: number;
    field: string;
    message: string;
}
export declare function autoDetectMapping(headers: string[]): Record<string, string>;
export declare function parseSpreadsheetBuffer(buffer: Buffer, fileName: string): Promise<{
    headers: string[];
    rows: Array<Record<string, unknown>>;
}>;
export declare function validateAndMapRows(headers: string[], rawRows: Array<Record<string, unknown>>, customMapping?: Record<string, string>): {
    headers: string[];
    totalRows: number;
    validRows: ParsedImportRow[];
    errors: ImportValidationError[];
    detectedMapping: Record<string, string>;
};
