import { Controller, Get, Query, Res } from "@nestjs/common";
import type { Response } from "express";
import { PublicService } from "./public.service";

@Controller("public")
export class PublicController {
  constructor(private readonly publicService: PublicService) {}

  @Get("pharmacy")
  async getPharmacy(@Query("pharmacy") pharmacy?: string) {
    return this.publicService.resolvePharmacy(pharmacy);
  }

  @Get("stock")
  async getStock(
    @Query("pharmacy") pharmacy?: string,
    @Query("q") q?: string,
    @Query("category") category?: string,
    @Query("status") status?: string,
    @Query("sort") sort?: string,
    @Query("page") page?: string,
    @Query("pageSize") pageSize?: string,
    @Query("format") format?: string,
    @Res({ passthrough: true }) res?: Response
  ) {
    const data = await this.publicService.getPublishedStock({
      pharmacy,
      q,
      category,
      status,
      sort,
      page: page ? Number(page) : 1,
      pageSize: pageSize ? Number(pageSize) : 20,
    });

    if (format === "csv" && res) {
      const header = [
        "Medicine Name",
        "Brand Name",
        "Generic Name",
        "Salt / Composition",
        "Manufacturer",
        "Strength",
        "Dosage Form",
        "Pack Size",
        "Category",
        "Quantity",
        "Availability",
        "MRP (INR)",
        "Selling Price (INR)",
      ].join(",");

      const esc = (v: unknown) => {
        const s = String(v ?? "");
        return s.includes(",") || s.includes('"') ? `"${s.replace(/"/g, '""')}"` : s;
      };

      const rows = (data.allFilteredItems || []).map((i) =>
        [
          i.medicineName,
          i.brandName,
          i.genericName,
          i.saltComposition,
          i.manufacturer,
          i.strength,
          i.dosageForm,
          i.packSize,
          i.category,
          i.quantity,
          i.availabilityStatus,
          i.mrp.toFixed(2),
          i.sellingPrice.toFixed(2),
        ]
          .map(esc)
          .join(",")
      );

      res.setHeader("Content-Type", "text/csv; charset=utf-8");
      res.setHeader(
        "Content-Disposition",
        `attachment; filename="${data.pharmacy.slug}-medicine-stock.csv"`
      );
      return res.send([header, ...rows].join("\n"));
    }

    return {
      pharmacy: data.pharmacy,
      snapshot: data.snapshot,
      items: data.items,
      categories: data.categories,
      total: data.total,
      page: data.page,
      pageSize: data.pageSize,
    };
  }

  @Get("price-list")
  async getPriceList(
    @Query("pharmacy") pharmacy?: string,
    @Query("q") q?: string,
    @Query("format") format?: string,
    @Res({ passthrough: true }) res?: Response
  ) {
    const data = await this.publicService.getPriceList({ pharmacy, q });
    if (format === "csv" && res) {
      const header = [
        "Medicine Name",
        "Generic Name",
        "Manufacturer",
        "Strength",
        "Pack Size",
        "Unit Type",
        "PTR (INR)",
        "PTC (INR)",
        "MRP (INR)",
        "Illustrative Demo",
        "Last Updated",
      ].join(",");

      const esc = (v: unknown) => {
        const s = String(v ?? "");
        return s.includes(",") || s.includes('"') ? `"${s.replace(/"/g, '""')}"` : s;
      };

      const rows = data.items.map((i) =>
        [
          i.medicineName,
          i.genericName,
          i.manufacturer,
          i.strength,
          i.packSize,
          i.unitType,
          i.ptr.toFixed(2),
          i.ptc.toFixed(2),
          i.mrp.toFixed(2),
          i.isIllustrativeDemo ? "YES (Demo)" : "NO",
          i.lastUpdatedAt.toISOString(),
        ]
          .map(esc)
          .join(",")
      );

      res.setHeader("Content-Type", "text/csv; charset=utf-8");
      res.setHeader(
        "Content-Disposition",
        `attachment; filename="${data.pharmacy.slug}-price-list.csv"`
      );
      return res.send([header, ...rows].join("\n"));
    }
    return data;
  }

  @Get("qr")
  async getQr(
    @Query("pharmacy") pharmacy?: string,
    @Query("format") format?: string,
    @Query("download") download?: string,
    @Query("origin") origin?: string,
    @Res() res?: Response
  ) {
    const fmt = format === "png" ? "png" : "svg";
    const qr = await this.publicService.generateQr(pharmacy, fmt, origin);
    if (!res) return;

    if (qr.type === "png") {
      res.setHeader("Content-Type", "image/png");
      if (download === "1") {
        res.setHeader(
          "Content-Disposition",
          `attachment; filename="${qr.slug}-qr.png"`
        );
      }
      res.send(qr.data);
      return;
    }

    res.setHeader("Content-Type", "image/svg+xml; charset=utf-8");
    if (download === "1") {
      res.setHeader(
        "Content-Disposition",
        `attachment; filename="${qr.slug}-qr.svg"`
      );
    }
    res.send(qr.data);
  }
}
