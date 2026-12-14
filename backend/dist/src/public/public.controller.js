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
exports.PublicController = void 0;
const common_1 = require("@nestjs/common");
const public_service_1 = require("./public.service");
let PublicController = class PublicController {
    publicService;
    constructor(publicService) {
        this.publicService = publicService;
    }
    async getPharmacy(pharmacy) {
        return this.publicService.resolvePharmacy(pharmacy);
    }
    async getStock(pharmacy, q, category, status, sort, page, pageSize, format, res) {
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
            const esc = (v) => {
                const s = String(v ?? "");
                return s.includes(",") || s.includes('"') ? `"${s.replace(/"/g, '""')}"` : s;
            };
            const rows = (data.allFilteredItems || []).map((i) => [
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
                .join(","));
            res.setHeader("Content-Type", "text/csv; charset=utf-8");
            res.setHeader("Content-Disposition", `attachment; filename="${data.pharmacy.slug}-medicine-stock.csv"`);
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
    async getPriceList(pharmacy, q, format, res) {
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
            const esc = (v) => {
                const s = String(v ?? "");
                return s.includes(",") || s.includes('"') ? `"${s.replace(/"/g, '""')}"` : s;
            };
            const rows = data.items.map((i) => [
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
                .join(","));
            res.setHeader("Content-Type", "text/csv; charset=utf-8");
            res.setHeader("Content-Disposition", `attachment; filename="${data.pharmacy.slug}-price-list.csv"`);
            return res.send([header, ...rows].join("\n"));
        }
        return data;
    }
    async getQr(pharmacy, format, download, origin, res) {
        const fmt = format === "png" ? "png" : "svg";
        const qr = await this.publicService.generateQr(pharmacy, fmt, origin);
        if (!res)
            return;
        if (qr.type === "png") {
            res.setHeader("Content-Type", "image/png");
            if (download === "1") {
                res.setHeader("Content-Disposition", `attachment; filename="${qr.slug}-qr.png"`);
            }
            res.send(qr.data);
            return;
        }
        res.setHeader("Content-Type", "image/svg+xml; charset=utf-8");
        if (download === "1") {
            res.setHeader("Content-Disposition", `attachment; filename="${qr.slug}-qr.svg"`);
        }
        res.send(qr.data);
    }
};
exports.PublicController = PublicController;
__decorate([
    (0, common_1.Get)("pharmacy"),
    __param(0, (0, common_1.Query)("pharmacy")),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], PublicController.prototype, "getPharmacy", null);
__decorate([
    (0, common_1.Get)("stock"),
    __param(0, (0, common_1.Query)("pharmacy")),
    __param(1, (0, common_1.Query)("q")),
    __param(2, (0, common_1.Query)("category")),
    __param(3, (0, common_1.Query)("status")),
    __param(4, (0, common_1.Query)("sort")),
    __param(5, (0, common_1.Query)("page")),
    __param(6, (0, common_1.Query)("pageSize")),
    __param(7, (0, common_1.Query)("format")),
    __param(8, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String, String, String, String, String, String, Object]),
    __metadata("design:returntype", Promise)
], PublicController.prototype, "getStock", null);
__decorate([
    (0, common_1.Get)("price-list"),
    __param(0, (0, common_1.Query)("pharmacy")),
    __param(1, (0, common_1.Query)("q")),
    __param(2, (0, common_1.Query)("format")),
    __param(3, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String, Object]),
    __metadata("design:returntype", Promise)
], PublicController.prototype, "getPriceList", null);
__decorate([
    (0, common_1.Get)("qr"),
    __param(0, (0, common_1.Query)("pharmacy")),
    __param(1, (0, common_1.Query)("format")),
    __param(2, (0, common_1.Query)("download")),
    __param(3, (0, common_1.Query)("origin")),
    __param(4, (0, common_1.Res)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String, String, Object]),
    __metadata("design:returntype", Promise)
], PublicController.prototype, "getQr", null);
exports.PublicController = PublicController = __decorate([
    (0, common_1.Controller)("public"),
    __metadata("design:paramtypes", [public_service_1.PublicService])
], PublicController);
//# sourceMappingURL=public.controller.js.map