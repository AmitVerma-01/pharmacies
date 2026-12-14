import Papa from "papaparse";
import ExcelJS from "exceljs";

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

const CANONICAL_ALIASES: Record<string, string[]> = {
  medicineName: ["medicine name", "medicinename", "item name", "product name", "medicine", "name"],
  brandName: ["brand name", "brandname", "brand"],
  genericName: ["generic name", "genericname", "generic"],
  saltComposition: ["salt", "composition", "salt composition", "salt / composition", "saltcomposition"],
  manufacturer: ["manufacturer", "mfg", "company", "marketer"],
  strength: ["strength", "dose", "potency"],
  dosageForm: ["dosage form", "dosageform", "form", "type"],
  packSize: ["pack size", "packsize", "pack", "packing"],
  category: ["category", "group", "therapeutic class"],
  quantity: ["quantity", "qty", "stock", "available stock", "available quantity"],
  availabilityStatus: ["availability", "status", "stock status", "availabilitystatus"],
  mrp: ["mrp", "max retail price", "mrp (inr)"],
  sellingPrice: ["selling price", "sellingprice", "rate", "sale price"],
  ptr: ["ptr", "price to retailer"],
  ptc: ["ptc", "price to consumer"],
  unitType: ["unit", "unit type", "unittype"],
};

export function autoDetectMapping(headers: string[]): Record<string, string> {
  const mapping: Record<string, string> = {};
  for (const [canonical, aliases] of Object.entries(CANONICAL_ALIASES)) {
    const match = headers.find((h) => aliases.includes(h.trim().toLowerCase()));
    if (match) mapping[canonical] = match;
  }
  return mapping;
}

export async function parseSpreadsheetBuffer(
  buffer: Buffer,
  fileName: string
): Promise<{ headers: string[]; rows: Array<Record<string, unknown>> }> {
  const lower = fileName.toLowerCase();
  if (lower.endsWith(".csv")) {
    const parsed = Papa.parse<Record<string, unknown>>(buffer.toString("utf-8"), {
      header: true,
      skipEmptyLines: true,
    });
    return { headers: parsed.meta.fields || [], rows: parsed.data };
  }

  if (lower.endsWith(".xlsx") || lower.endsWith(".xls")) {
    const wb = new ExcelJS.Workbook();
    await wb.xlsx.load(buffer as unknown as ArrayBuffer);
    const sheet = wb.worksheets[0];
    if (!sheet) return { headers: [], rows: [] };

    const headers: string[] = [];
    const rows: Array<Record<string, unknown>> = [];
    sheet.eachRow((row, rowNumber) => {
      const values = row.values as Array<unknown>;
      if (rowNumber === 1) {
        for (let i = 1; i < values.length; i++) {
          headers.push(String(values[i] ?? "").trim());
        }
      } else {
        const obj: Record<string, unknown> = {};
        for (let i = 0; i < headers.length; i++) {
          const val = values[i + 1];
          obj[headers[i]] =
            val && typeof val === "object" && "text" in val
              ? (val as { text: string }).text
              : val ?? "";
        }
        if (Object.values(obj).some((v) => String(v).trim() !== "")) {
          rows.push(obj);
        }
      }
    });
    return { headers, rows };
  }

  throw new Error("Unsupported file type. Please upload a .csv or .xlsx file.");
}

export function validateAndMapRows(
  headers: string[],
  rawRows: Array<Record<string, unknown>>,
  customMapping?: Record<string, string>
) {
  const detectedMapping =
    customMapping && Object.keys(customMapping).length > 0
      ? customMapping
      : autoDetectMapping(headers);

  const validRows: ParsedImportRow[] = [];
  const errors: ImportValidationError[] = [];
  const seenNames = new Set<string>();

  rawRows.forEach((raw, idx) => {
    const rowNumber = idx + 2;
    const getVal = (field: string) => {
      const col = detectedMapping[field];
      return col ? String(raw[col] ?? "").trim() : "";
    };

    const medicineName = getVal("medicineName");
    const brandName = getVal("brandName") || medicineName;
    const genericName = getVal("genericName") || "Generic / Unspecified";
    const saltComposition = getVal("saltComposition") || genericName;
    const manufacturer = getVal("manufacturer") || "Unspecified";
    const strength = getVal("strength") || "Standard";
    const dosageForm = getVal("dosageForm") || "Tablet";
    const packSize = getVal("packSize") || "1 Pack";
    const category = getVal("category") || "General";
    const qtyRaw = getVal("quantity");
    const mrpRaw = getVal("mrp");
    const sellingRaw = getVal("sellingPrice") || mrpRaw;
    const ptrRaw = getVal("ptr");
    const ptcRaw = getVal("ptc");
    const unitType = getVal("unitType") || "Strip";

    let rowHasError = false;

    if (!medicineName) {
      errors.push({ rowNumber, field: "medicineName", message: "Medicine name is required." });
      rowHasError = true;
    } else {
      const key = `${medicineName.toLowerCase()}|${strength.toLowerCase()}`;
      if (seenNames.has(key)) {
        errors.push({
          rowNumber,
          field: "medicineName",
          message: `Duplicate medicine '${medicineName} (${strength})' in import file.`,
        });
        rowHasError = true;
      }
      seenNames.add(key);
    }

    const quantity = qtyRaw === "" ? 0 : Number(qtyRaw);
    if (Number.isNaN(quantity) || quantity < 0 || !Number.isInteger(quantity)) {
      errors.push({
        rowNumber,
        field: "quantity",
        message: `Invalid quantity '${qtyRaw}'. Must be a non-negative whole number.`,
      });
      rowHasError = true;
    }

    const mrp = Number(mrpRaw);
    if (Number.isNaN(mrp) || mrp <= 0) {
      errors.push({
        rowNumber,
        field: "mrp",
        message: `Invalid MRP '${mrpRaw}'. Must be greater than 0.`,
      });
      rowHasError = true;
    }

    const sellingPrice = Number(sellingRaw);
    if (Number.isNaN(sellingPrice) || sellingPrice < 0 || (mrp > 0 && sellingPrice > mrp)) {
      errors.push({
        rowNumber,
        field: "sellingPrice",
        message: `Invalid selling price '${sellingRaw}'. Cannot be negative or exceed MRP.`,
      });
      rowHasError = true;
    }

    let availabilityStatus: ParsedImportRow["availabilityStatus"] = "IN_STOCK";
    const statusRaw = getVal("availabilityStatus").toUpperCase().replace(/\s+/g, "_");
    if (
      statusRaw === "IN_STOCK" ||
      statusRaw === "LOW_STOCK" ||
      statusRaw === "OUT_OF_STOCK" ||
      statusRaw === "NOT_CONFIRMED"
    ) {
      availabilityStatus = statusRaw;
    } else if (quantity === 0) {
      availabilityStatus = "OUT_OF_STOCK";
    } else if (quantity > 0 && quantity <= 15) {
      availabilityStatus = "LOW_STOCK";
    }

    const ptr = ptrRaw ? Number(ptrRaw) : undefined;
    const ptc = ptcRaw ? Number(ptcRaw) : undefined;

    if (!rowHasError) {
      validRows.push({
        rowNumber,
        medicineName,
        brandName,
        genericName,
        saltComposition,
        manufacturer,
        strength,
        dosageForm,
        packSize,
        category,
        quantity,
        availabilityStatus,
        mrp,
        sellingPrice,
        ptr: ptr !== undefined && !Number.isNaN(ptr) ? ptr : undefined,
        ptc: ptc !== undefined && !Number.isNaN(ptc) ? ptc : undefined,
        unitType,
      });
    }
  });

  return {
    headers,
    totalRows: rawRows.length,
    validRows,
    errors,
    detectedMapping,
  };
}
