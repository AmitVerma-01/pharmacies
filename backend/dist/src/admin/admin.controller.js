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
exports.AdminController = void 0;
const common_1 = require("@nestjs/common");
const passport_1 = require("@nestjs/passport");
const platform_express_1 = require("@nestjs/platform-express");
const zod_1 = require("zod");
const auth_types_1 = require("../auth/auth.types");
const roles_guard_1 = require("../auth/roles.guard");
const admin_service_1 = require("./admin.service");
const medicineSchema = zod_1.z.object({
    id: zod_1.z.string().optional(),
    medicineName: zod_1.z.string().min(1),
    brandName: zod_1.z.string().min(1),
    genericName: zod_1.z.string().min(1),
    saltComposition: zod_1.z.string().min(1),
    manufacturer: zod_1.z.string().min(1),
    strength: zod_1.z.string().min(1),
    dosageForm: zod_1.z.string().min(1),
    packSize: zod_1.z.string().min(1),
    category: zod_1.z.string().min(1),
    quantity: zod_1.z.number().int().min(0),
    availabilityStatus: zod_1.z.enum(["IN_STOCK", "LOW_STOCK", "OUT_OF_STOCK", "NOT_CONFIRMED"]),
    mrp: zod_1.z.number().positive(),
    sellingPrice: zod_1.z.number().min(0),
    unitType: zod_1.z.string().optional(),
    ptr: zod_1.z.number().min(0).optional(),
    ptc: zod_1.z.number().min(0).optional(),
});
let AdminController = class AdminController {
    adminService;
    constructor(adminService) {
        this.adminService = adminService;
    }
    async getOverview(req, pharmacyId) {
        return this.adminService.getOverview(req.user, pharmacyId);
    }
    async updateProfile(req, pharmacyId, body) {
        return this.adminService.updateProfile(req.user, pharmacyId, body);
    }
    async addLicence(req, pharmacyId, body) {
        return this.adminService.addLicence(req.user, pharmacyId, body);
    }
    async deleteLicence(req, pharmacyId, id) {
        if (!id)
            throw new common_1.BadRequestException("Licence id required");
        return this.adminService.deleteLicence(req.user, pharmacyId, id);
    }
    async addPharmacist(req, pharmacyId, body) {
        return this.adminService.addPharmacist(req.user, pharmacyId, body);
    }
    async deletePharmacist(req, pharmacyId, id) {
        if (!id)
            throw new common_1.BadRequestException("Pharmacist id required");
        return this.adminService.deletePharmacist(req.user, pharmacyId, id);
    }
    async upsertMedicine(req, pharmacyId, body) {
        const parsed = medicineSchema.safeParse(body);
        if (!parsed.success) {
            throw new common_1.BadRequestException(parsed.error.flatten());
        }
        return this.adminService.upsertMedicine(req.user, pharmacyId, parsed.data);
    }
    async deleteMedicine(req, pharmacyId, id) {
        if (!id)
            throw new common_1.BadRequestException("Medicine id required");
        return this.adminService.deleteMedicine(req.user, pharmacyId, id);
    }
    async publishInventory(req, pharmacyId, body) {
        return this.adminService.publishOrConfirmOrRollback(req.user, pharmacyId, body);
    }
    async downloadTemplate(template, res) {
        const fmt = template === "xlsx" ? "xlsx" : "csv";
        const data = await this.adminService.generateImportTemplate(fmt);
        if (fmt === "xlsx") {
            res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
            res.setHeader("Content-Disposition", 'attachment; filename="upfsda-inventory-template.xlsx"');
            res.send(data);
            return;
        }
        res.setHeader("Content-Type", "text/csv; charset=utf-8");
        res.setHeader("Content-Disposition", 'attachment; filename="upfsda-inventory-template.csv"');
        res.send(data);
    }
    async bulkImport(req, pharmacyId, file, body) {
        if (!file) {
            throw new common_1.BadRequestException("CSV or XLSX file is required");
        }
        let mapping;
        if (body.mapping) {
            try {
                mapping = JSON.parse(body.mapping);
            }
            catch {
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
    async updateSettings(req, pharmacyId, body) {
        return this.adminService.updateSettings(req.user, pharmacyId, body);
    }
    async createTicket(req, pharmacyId, body) {
        return this.adminService.createTicket(req.user, pharmacyId, body);
    }
    async quickUpdateStock(req, pharmacyId, body) {
        return this.adminService.quickUpdateStock(req.user, pharmacyId, body);
    }
    async createPurchase(req, pharmacyId, body) {
        return this.adminService.createPurchaseEntry(req.user, pharmacyId, body);
    }
    async createBill(req, pharmacyId, body) {
        return this.adminService.createCounterBill(req.user, pharmacyId, body);
    }
};
exports.AdminController = AdminController;
__decorate([
    (0, common_1.Get)("overview"),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Query)("pharmacyId")),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "getOverview", null);
__decorate([
    (0, common_1.Put)("profile"),
    (0, auth_types_1.Roles)("SUPER_ADMIN", "PHARMACY_OWNER", "PHARMACY_MANAGER"),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Query)("pharmacyId")),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object, Object]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "updateProfile", null);
__decorate([
    (0, common_1.Post)("licences"),
    (0, auth_types_1.Roles)("SUPER_ADMIN", "PHARMACY_OWNER", "PHARMACY_MANAGER"),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Query)("pharmacyId")),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object, Object]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "addLicence", null);
__decorate([
    (0, common_1.Delete)("licences"),
    (0, auth_types_1.Roles)("SUPER_ADMIN", "PHARMACY_OWNER"),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Query)("pharmacyId")),
    __param(2, (0, common_1.Query)("id")),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object, String]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "deleteLicence", null);
__decorate([
    (0, common_1.Post)("pharmacists"),
    (0, auth_types_1.Roles)("SUPER_ADMIN", "PHARMACY_OWNER", "PHARMACY_MANAGER"),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Query)("pharmacyId")),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object, Object]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "addPharmacist", null);
__decorate([
    (0, common_1.Delete)("pharmacists"),
    (0, auth_types_1.Roles)("SUPER_ADMIN", "PHARMACY_OWNER"),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Query)("pharmacyId")),
    __param(2, (0, common_1.Query)("id")),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object, String]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "deletePharmacist", null);
__decorate([
    (0, common_1.Post)("inventory"),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Query)("pharmacyId")),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object, Object]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "upsertMedicine", null);
__decorate([
    (0, common_1.Delete)("inventory"),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Query)("pharmacyId")),
    __param(2, (0, common_1.Query)("id")),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object, String]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "deleteMedicine", null);
__decorate([
    (0, common_1.Post)("inventory/publish"),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Query)("pharmacyId")),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object, Object]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "publishInventory", null);
__decorate([
    (0, common_1.Get)("inventory/import"),
    __param(0, (0, common_1.Query)("template")),
    __param(1, (0, common_1.Res)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "downloadTemplate", null);
__decorate([
    (0, common_1.Post)("inventory/import"),
    (0, common_1.UseInterceptors)((0, platform_express_1.FileInterceptor)("file")),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Query)("pharmacyId")),
    __param(2, (0, common_1.UploadedFile)()),
    __param(3, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object, Object, Object]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "bulkImport", null);
__decorate([
    (0, common_1.Put)("settings"),
    (0, auth_types_1.Roles)("SUPER_ADMIN", "PHARMACY_OWNER", "PHARMACY_MANAGER"),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Query)("pharmacyId")),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object, Object]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "updateSettings", null);
__decorate([
    (0, common_1.Post)("tickets"),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Query)("pharmacyId")),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object, Object]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "createTicket", null);
__decorate([
    (0, common_1.Patch)("inventory/stock"),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Query)("pharmacyId")),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object, Object]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "quickUpdateStock", null);
__decorate([
    (0, common_1.Post)("purchases"),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Query)("pharmacyId")),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object, Object]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "createPurchase", null);
__decorate([
    (0, common_1.Post)("bills"),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Query)("pharmacyId")),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object, Object]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "createBill", null);
exports.AdminController = AdminController = __decorate([
    (0, common_1.Controller)("admin"),
    (0, common_1.UseGuards)((0, passport_1.AuthGuard)("jwt"), roles_guard_1.RolesGuard),
    __metadata("design:paramtypes", [admin_service_1.AdminService])
], AdminController);
//# sourceMappingURL=admin.controller.js.map