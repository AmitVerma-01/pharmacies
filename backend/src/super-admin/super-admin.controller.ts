import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Patch,
  Post,
  Put,
  Query,
  Req,
  Res,
  UseGuards,
} from "@nestjs/common";
import { AuthGuard } from "@nestjs/passport";
import type { Request, Response } from "express";
import { z } from "zod";
import { Roles, type AuthUser } from "../auth/auth.types";
import { RolesGuard } from "../auth/roles.guard";
import { SuperAdminService } from "./super-admin.service";

const createTenantSchema = z.object({
  name: z.string().min(2),
  nameHi: z.string().optional(),
  slug: z.string().regex(/^[a-z0-9-]+$/),
  pharmacyType: z.enum(["RETAIL", "HOSPITAL"]),
  licenceHolderName: z.string().min(2),
  phone: z.string().min(6),
  email: z.string().email(),
  city: z.string().min(2),
  district: z.string().min(2),
  pinCode: z.string().regex(/^\d{6}$/),
  addressLine: z.string().min(4),
  ownerName: z.string().min(2),
  ownerEmail: z.string().email(),
  ownerPassword: z.string().min(6),
  customDomain: z.string().optional(),
});

@Controller("super-admin")
@UseGuards(AuthGuard("jwt"), RolesGuard)
@Roles("SUPER_ADMIN")
export class SuperAdminController {
  constructor(private readonly superAdminService: SuperAdminService) {}

  @Get("overview")
  async getOverview(
    @Req() req: Request & { user: AuthUser },
    @Query("export") exportFmt?: string,
    @Res({ passthrough: true }) res?: Response
  ) {
    const data = await this.superAdminService.getOverview(req.user);

    if (exportFmt === "csv" && res) {
      const header = [
        "Pharmacy Name",
        "Slug",
        "Type",
        "City",
        "District",
        "Tenant Status",
        "Primary Domain",
        "Medicines",
        "Pharmacists",
        "Active Licences",
        "Stock Freshness",
        "Last Published",
      ].join(",");

      const esc = (v: unknown) => {
        const s = String(v ?? "");
        return s.includes(",") || s.includes('"') ? `"${s.replace(/"/g, '""')}"` : s;
      };

      const rows = data.pharmacies.map((p) =>
        [
          p.name,
          p.slug,
          p.pharmacyType,
          p.city,
          p.district,
          p.tenantStatus,
          p.primaryDomain,
          p.medicineCount,
          p.pharmacistCount,
          p.licenceCount,
          p.freshness.status,
          p.lastStockPublishedAt ? p.lastStockPublishedAt.toISOString() : "Never",
        ]
          .map(esc)
          .join(",")
      );

      res.setHeader("Content-Type", "text/csv; charset=utf-8");
      res.setHeader(
        "Content-Disposition",
        'attachment; filename="kodeeslabs-pharmacies-report.csv"'
      );
      return res.send([header, ...rows].join("\n"));
    }

    return data;
  }

  @Post("tenants")
  async createTenant(
    @Req() req: Request & { user: AuthUser },
    @Body() body: unknown
  ) {
    const parsed = createTenantSchema.safeParse(body);
    if (!parsed.success) {
      throw new BadRequestException(parsed.error.flatten());
    }
    return this.superAdminService.onboardTenant(req.user, parsed.data);
  }

  @Patch("tenants")
  async updateTenant(
    @Req() req: Request & { user: AuthUser },
    @Body()
    body: {
      tenantId: string;
      status?: "ACTIVE" | "SUSPENDED";
      customDomain?: string;
    }
  ) {
    return this.superAdminService.updateTenant(req.user, body);
  }

  @Put("rules")
  async updateRule(
    @Req() req: Request & { user: AuthUser },
    @Body()
    body: {
      id: string;
      isActive: boolean;
      isRequired: boolean;
      appliesTo: "ALL" | "RETAIL" | "HOSPITAL";
    }
  ) {
    return this.superAdminService.updateRule(req.user, body);
  }

  @Post("announcements")
  async broadcastAnnouncement(
    @Req() req: Request & { user: AuthUser },
    @Body() body: { title: string; message: string }
  ) {
    return this.superAdminService.broadcastAnnouncement(req.user, body);
  }

  @Patch("tickets")
  async updateTicket(
    @Body() body: { ticketId: string; status: "OPEN" | "IN_PROGRESS" | "RESOLVED" }
  ) {
    return this.superAdminService.updateTicketStatus(body.ticketId, body.status);
  }
}
