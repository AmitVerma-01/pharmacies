import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Patch,
  Post,
  Put,
  Query,
  Req,
  Res,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from "@nestjs/common";
import { AuthGuard } from "@nestjs/passport";
import { FileInterceptor } from "@nestjs/platform-express";
import type { Request, Response } from "express";
import { z } from "zod";
import { Roles, type AuthUser } from "../auth/auth.types";
import { RolesGuard } from "../auth/roles.guard";
import { AdminService } from "./admin.service";

const medicineSchema = z.object({
  id: z.string().optional(),
  medicineName: z.string().min(1),
  brandName: z.string().min(1),
  genericName: z.string().min(1),
  saltComposition: z.string().min(1),
  manufacturer: z.string().min(1),
  strength: z.string().min(1),
  dosageForm: z.string().min(1),
  packSize: z.string().min(1),
  category: z.string().min(1),
  quantity: z.number().int().min(0),
  availabilityStatus: z.enum(["IN_STOCK", "LOW_STOCK", "OUT_OF_STOCK", "NOT_CONFIRMED"]),
  mrp: z.number().positive(),
  sellingPrice: z.number().min(0),
  unitType: z.string().optional(),
  ptr: z.number().min(0).optional(),
  ptc: z.number().min(0).optional(),
});

@Controller("admin")
@UseGuards(AuthGuard("jwt"), RolesGuard)
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Get("overview")
  async getOverview(
    @Req() req: Request & { user: AuthUser },
    @Query("pharmacyId") pharmacyId?: string
  ) {
    return this.adminService.getOverview(req.user, pharmacyId);
  }

  @Put("profile")
  @Roles("SUPER_ADMIN", "PHARMACY_OWNER", "PHARMACY_MANAGER")
  async updateProfile(
    @Req() req: Request & { user: AuthUser },
    @Query("pharmacyId") pharmacyId: string | undefined,
    @Body() body: Record<string, unknown>
  ) {
    return this.adminService.updateProfile(req.user, pharmacyId, body);
  }

  @Post("licences")
  @Roles("SUPER_ADMIN", "PHARMACY_OWNER", "PHARMACY_MANAGER")
  async addLicence(
    @Req() req: Request & { user: AuthUser },
    @Query("pharmacyId") pharmacyId: string | undefined,
    @Body() body: Record<string, unknown>
  ) {
    return this.adminService.addLicence(req.user, pharmacyId, body);
  }

  @Delete("licences")
  @Roles("SUPER_ADMIN", "PHARMACY_OWNER")
  async deleteLicence(
    @Req() req: Request & { user: AuthUser },
    @Query("pharmacyId") pharmacyId: string | undefined,
    @Query("id") id: string
  ) {
    if (!id) throw new BadRequestException("Licence id required");
    return this.adminService.deleteLicence(req.user, pharmacyId, id);
  }

  @Post("pharmacists")
  @Roles("SUPER_ADMIN", "PHARMACY_OWNER", "PHARMACY_MANAGER")
  async addPharmacist(
    @Req() req: Request & { user: AuthUser },
    @Query("pharmacyId") pharmacyId: string | undefined,
    @Body() body: Record<string, unknown>
  ) {
    return this.adminService.addPharmacist(req.user, pharmacyId, body);
  }

  @Delete("pharmacists")
  @Roles("SUPER_ADMIN", "PHARMACY_OWNER")
  async deletePharmacist(
    @Req() req: Request & { user: AuthUser },
    @Query("pharmacyId") pharmacyId: string | undefined,
    @Query("id") id: string
  ) {
    if (!id) throw new BadRequestException("Pharmacist id required");
    return this.adminService.deletePharmacist(req.user, pharmacyId, id);
  }

  @Post("inventory")
  async upsertMedicine(
    @Req() req: Request & { user: AuthUser },
    @Query("pharmacyId") pharmacyId: string | undefined,
    @Body() body: unknown
  ) {
    const parsed = medicineSchema.safeParse(body);
    if (!parsed.success) {
      throw new BadRequestException(parsed.error.flatten());
    }
    return this.adminService.upsertMedicine(req.user, pharmacyId, parsed.data);
  }

  @Delete("inventory")
  async deleteMedicine(
    @Req() req: Request & { user: AuthUser },
    @Query("pharmacyId") pharmacyId: string | undefined,
    @Query("id") id: string
  ) {
    if (!id) throw new BadRequestException("Medicine id required");
    return this.adminService.deleteMedicine(req.user, pharmacyId, id);
  }

  @Post("inventory/publish")
  async publishInventory(
    @Req() req: Request & { user: AuthUser },
    @Query("pharmacyId") pharmacyId: string | undefined,
    @Body()
    body: {
      action: "PUBLISH" | "CONFIRM_UNCHANGED" | "ROLLBACK";
      notes?: string;
      rollbackSnapshotId?: string;
    }
  ) {
    return this.adminService.publishOrConfirmOrRollback(req.user, pharmacyId, body);
  }

  @Get("inventory/import")
  async downloadTemplate(
    @Query("template") template: string | undefined,
    @Res() res: Response
  ) {
    const fmt = template === "xlsx" ? "xlsx" : "csv";
    const data = await this.adminService.generateImportTemplate(fmt);
    if (fmt === "xlsx") {
      res.setHeader(
        "Content-Type",
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
      );
      res.setHeader(
        "Content-Disposition",
        'attachment; filename="upfsda-inventory-template.xlsx"'
      );
      res.send(data);
      return;
    }
    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader(
      "Content-Disposition",
      'attachment; filename="upfsda-inventory-template.csv"'
    );
    res.send(data);
  }

  @Post("inventory/import")
  @UseInterceptors(FileInterceptor("file"))
  async bulkImport(
    @Req() req: Request & { user: AuthUser },
    @Query("pharmacyId") pharmacyId: string | undefined,
    @UploadedFile() file: Express.Multer.File,
    @Body() body: { mode?: string; strategy?: string; allowPartial?: string; mapping?: string }
  ) {
    if (!file) {
      throw new BadRequestException("CSV or XLSX file is required");
    }
    let mapping: Record<string, string> | undefined;
    if (body.mapping) {
      try {
        mapping = JSON.parse(body.mapping);
      } catch {
        mapping = undefined;
      }
    }
    return this.adminService.handleBulkImport(req.user, pharmacyId, file, {
      mode: body.mode || "preview",
      strategy: body.strategy || "MERGE",
      allowPartial: body.allowPartial === "true",
      mapping,
    });
  }

  @Put("settings")
  @Roles("SUPER_ADMIN", "PHARMACY_OWNER", "PHARMACY_MANAGER")
  async updateSettings(
    @Req() req: Request & { user: AuthUser },
    @Query("pharmacyId") pharmacyId: string | undefined,
    @Body()
    body: {
      defaultLanguage: "en" | "hi";
      showPtrPtcPublicly: boolean;
      isPublished: boolean;
      counterDisplayConfirmed?: boolean;
      seoTitle?: string | null;
      seoDescription?: string | null;
    }
  ) {
    return this.adminService.updateSettings(req.user, pharmacyId, body);
  }

  @Post("tickets")
  async createTicket(
    @Req() req: Request & { user: AuthUser },
    @Query("pharmacyId") pharmacyId: string | undefined,
    @Body() body: { subject: string; message: string; priority: string }
  ) {
    return this.adminService.createTicket(req.user, pharmacyId, body);
  }

  @Patch("inventory/stock")
  async quickUpdateStock(
    @Req() req: Request & { user: AuthUser },
    @Query("pharmacyId") pharmacyId: string | undefined,
    @Body()
    body: {
      medicineId: string;
      quantity: number;
      availabilityStatus?: "IN_STOCK" | "LOW_STOCK" | "OUT_OF_STOCK" | "NOT_CONFIRMED";
      mrp?: number;
      sellingPrice?: number;
    }
  ) {
    return this.adminService.quickUpdateStock(req.user, pharmacyId, body);
  }

  @Post("purchases")
  async createPurchase(
    @Req() req: Request & { user: AuthUser },
    @Query("pharmacyId") pharmacyId: string | undefined,
    @Body()
    body: {
      supplierName: string;
      supplierGstin?: string;
      supplierDlNo?: string;
      invoiceNumber: string;
      invoiceDate: string;
      paymentStatus: "PAID" | "CREDIT";
      notes?: string;
      items: Array<{
        medicineId: string;
        batchNumber?: string;
        expiryDate?: string;
        quantity: number;
        ptr: number;
        mrp: number;
        sellingPrice: number;
      }>;
    }
  ) {
    return this.adminService.createPurchaseEntry(req.user, pharmacyId, body);
  }

  @Post("bills")
  async createBill(
    @Req() req: Request & { user: AuthUser },
    @Query("pharmacyId") pharmacyId: string | undefined,
    @Body()
    body: {
      customerName?: string;
      customerPhone?: string;
      doctorName?: string;
      paymentMode: "CASH" | "UPI" | "CARD";
      discountPercent?: number;
      deductStock: boolean;
      items: Array<{
        medicineId: string;
        batchNumber?: string;
        quantity: number;
        unitPrice: number;
        gstPercent: number;
      }>;
    }
  ) {
    return this.adminService.createCounterBill(req.user, pharmacyId, body);
  }
}
