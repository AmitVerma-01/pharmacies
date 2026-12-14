"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SuperAdminController = void 0;
const common_1 = require("@nestjs/common");
const passport_1 = require("@nestjs/passport");
const zod_1 = require("zod");
const auth_types_1 = require("../auth/auth.types");
const roles_guard_1 = require("../auth/roles.guard");
const super_admin_service_1 = require("./super-admin.service");
const createTenantSchema = zod_1.z.object({
    name: zod_1.z.string().min(2),
    nameHi: zod_1.z.string().optional(),
    slug: zod_1.z.string().regex(/^[a-z0-9-]+$/),
    pharmacyType: zod_1.z.enum(["RETAIL", "HOSPITAL"]),
    licenceHolderName: zod_1.z.string().min(2),
    phone: zod_1.z.string().min(6),
    email: zod_1.z.string().email(),
    city: zod_1.z.string().min(2),
    district: zod_1.z.string().min(2),
    pinCode: zod_1.z.string().regex(/^\d{6}$/),
    addressLine: zod_1.z.string().min(4),
    ownerName: zod_1.z.string().min(2),
    ownerEmail: zod_1.z.string().email(),
    ownerPassword: zod_1.z.string().min(6),
    customDomain: zod_1.z.string().optional(),
});
let SuperAdminController = class SuperAdminController {
    superAdminService;
    constructor(superAdminService) {
        this.superAdminService = superAdminService;
    }
    async getOverview(req, exportFmt, res) {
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
            const esc = (v) => {
                const s = String(v ?? "");
                return s.includes(",") || s.includes('"') ? `"${s.replace(/"/g, '""')}"` : s;
            };
            const rows = data.pharmacies.map((p) => [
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
                .join(","));
            res.setHeader("Content-Type", "text/csv; charset=utf-8");
            res.setHeader("Content-Disposition", 'attachment; filename="kodeeslabs-pharmacies-report.csv"');
            return res.send([header, ...rows].join("\n"));
        }
        return data;
    }
    async createTenant(req, body) {
        const parsed = createTenantSchema.safeParse(body);
        if (!parsed.success) {
            throw new common_1.BadRequestException(parsed.error.flatten());
        }
        return this.superAdminService.onboardTenant(req.user, parsed.data);
    }
    async updateTenant(req, body) {
        return this.superAdminService.updateTenant(req.user, body);
    }
    async updateRule(req, body) {
        return this.superAdminService.updateRule(req.user, body);
    }
    async broadcastAnnouncement(req, body) {
        return this.superAdminService.broadcastAnnouncement(req.user, body);
    }
    async updateTicket(body) {
        return this.superAdminService.updateTicketStatus(body.ticketId, body.status);
    }
};
exports.SuperAdminController = SuperAdminController;
__decorate([
    (0, common_1.Get)("overview"),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Query)("export")),
    __param(2, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, Object]),
    __metadata("design:returntype", Promise)
], SuperAdminController.prototype, "getOverview", null);
__decorate([
    (0, common_1.Post)("tenants"),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], SuperAdminController.prototype, "createTenant", null);
__decorate([
    (0, common_1.Patch)("tenants"),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], SuperAdminController.prototype, "updateTenant", null);
__decorate([
    (0, common_1.Put)("rules"),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], SuperAdminController.prototype, "updateRule", null);
__decorate([
    (0, common_1.Post)("announcements"),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], SuperAdminController.prototype, "broadcastAnnouncement", null);
__decorate([
    (0, common_1.Patch)("tickets"),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], SuperAdminController.prototype, "updateTicket", null);
exports.SuperAdminController = SuperAdminController = __decorate([
    (0, common_1.Controller)("super-admin"),
    (0, common_1.UseGuards)((0, passport_1.AuthGuard)("jwt"), roles_guard_1.RolesGuard),
    (0, auth_types_1.Roles)("SUPER_ADMIN"),
    __metadata("design:paramtypes", [super_admin_service_1.SuperAdminService])
], SuperAdminController);
//# sourceMappingURL=super-admin.controller.js.map