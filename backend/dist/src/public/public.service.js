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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PublicService = void 0;
const common_1 = require("@nestjs/common");
const qrcode_1 = __importDefault(require("qrcode"));
const prisma_service_1 = require("../prisma/prisma.service");
const time_1 = require("../common/time");
let PublicService = class PublicService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async resolvePharmacy(slugOrHost) {
        const allPharmacies = await this.prisma.pharmacy.findMany({
            where: { tenant: { status: "ACTIVE" } },
            select: {
                id: true,
                slug: true,
                name: true,
                nameHi: true,
                pharmacyType: true,
                city: true,
            },
            orderBy: { createdAt: "asc" },
        });
        if (allPharmacies.length === 0) {
            throw new common_1.NotFoundException("No active pharmacies configured.");
        }
        let targetSlug = slugOrHost?.trim().toLowerCase() || "";
        if (targetSlug && targetSlug.includes(".")) {
            const domain = await this.prisma.domain.findFirst({
                where: { domainName: targetSlug, verified: true },
                include: { pharmacy: true },
            });
            if (domain) {
                targetSlug = domain.pharmacy.slug;
            }
            else {
                targetSlug = targetSlug.split(".")[0];
            }
        }
        let pharmacy = targetSlug
            ? await this.prisma.pharmacy.findFirst({
                where: { slug: targetSlug, tenant: { status: "ACTIVE" } },
                include: {
                    websiteSettings: true,
                    licences: { where: { status: "ACTIVE" }, orderBy: { createdAt: "asc" } },
                    pharmacists: {
                        where: { appointmentStatus: "ACTIVE" },
                        include: { consent: true },
                        orderBy: { createdAt: "asc" },
                    },
                    qrCode: true,
                    domains: { orderBy: { isPrimary: "desc" } },
                },
            })
            : null;
        if (!pharmacy) {
            pharmacy = await this.prisma.pharmacy.findFirst({
                where: { tenant: { status: "ACTIVE" } },
                include: {
                    websiteSettings: true,
                    licences: { where: { status: "ACTIVE" }, orderBy: { createdAt: "asc" } },
                    pharmacists: {
                        where: { appointmentStatus: "ACTIVE" },
                        include: { consent: true },
                        orderBy: { createdAt: "asc" },
                    },
                    qrCode: true,
                    domains: { orderBy: { isPrimary: "desc" } },
                },
                orderBy: { createdAt: "asc" },
            });
        }
        if (!pharmacy) {
            throw new common_1.NotFoundException("Pharmacy not found.");
        }
        const sanitizedPharmacists = pharmacy.pharmacists.map((ph) => ({
            id: ph.id,
            fullName: ph.fullName,
            fullNameHi: ph.fullNameHi,
            photoUrl: ph.consent?.consentPhotoGranted ? ph.photoUrl : null,
            registrationNumber: ph.registrationNumber,
            registrationAuthority: ph.registrationAuthority,
            qualification: ph.qualification,
            designation: ph.designation,
            registrationValidUntil: ph.registrationValidUntil,
            workingHours: ph.workingHours,
            appointmentStatus: ph.appointmentStatus,
            consentGranted: Boolean(ph.consent?.consentGranted),
        }));
        const sanitizedLicences = pharmacy.licences.map((lic) => ({
            id: lic.id,
            firmName: lic.firmName,
            holderName: lic.holderName,
            licenceNumber: lic.licenceNumber,
            formType: lic.formType,
            issuingAuthority: lic.issuingAuthority,
            issueDate: lic.issueDate,
            validUntil: lic.validUntil,
            retentionFeeNote: lic.retentionFeeNote,
            premisesAddress: lic.premisesAddress,
            status: lic.status,
            documentFileName: lic.publishDocumentPublicly ? lic.documentFileName : null,
        }));
        return {
            pharmacy: {
                id: pharmacy.id,
                slug: pharmacy.slug,
                name: pharmacy.name,
                nameHi: pharmacy.nameHi,
                pharmacyType: pharmacy.pharmacyType,
                licenceHolderName: pharmacy.licenceHolderName,
                logoUrl: pharmacy.logoUrl,
                phone: pharmacy.phone,
                email: pharmacy.email,
                openingHours: pharmacy.openingHours,
                openingHoursHi: pharmacy.openingHoursHi,
                shopBuildingNo: pharmacy.shopBuildingNo,
                street: pharmacy.street,
                locality: pharmacy.locality,
                city: pharmacy.city,
                district: pharmacy.district,
                state: pharmacy.state,
                pinCode: pharmacy.pinCode,
                fullAddress: pharmacy.fullAddress,
                fullAddressHi: pharmacy.fullAddressHi,
                googleMapsUrl: pharmacy.googleMapsUrl,
                storePhotoUrl: pharmacy.storePhotoUrl,
                counterDisplayConfirmed: pharmacy.counterDisplayConfirmed,
                lastStockPublishedAt: pharmacy.lastStockPublishedAt,
                lastInventoryReviewedAt: pharmacy.lastInventoryReviewedAt,
                nextRecommendedUpdateAt: pharmacy.nextRecommendedUpdateAt,
                freshness: (0, time_1.getStockFreshness)(pharmacy.lastStockPublishedAt),
            },
            settings: pharmacy.websiteSettings,
            licences: sanitizedLicences,
            pharmacists: sanitizedPharmacists,
            qrCode: pharmacy.qrCode,
            domains: pharmacy.domains,
            allPharmacies,
        };
    }
    async getPublishedStock(params) {
        const ctx = await this.resolvePharmacy(params.pharmacy);
        const latestSnap = await this.prisma.inventorySnapshot.findFirst({
            where: { pharmacyId: ctx.pharmacy.id, status: "PUBLISHED" },
            orderBy: { versionNumber: "desc" },
        });
        if (!latestSnap) {
            return {
                pharmacy: ctx.pharmacy,
                snapshot: null,
                items: [],
                categories: [],
                total: 0,
                page: params.page || 1,
                pageSize: params.pageSize || 20,
            };
        }
        const allItems = await this.prisma.inventorySnapshotItem.findMany({
            where: { snapshotId: latestSnap.id },
        });
        const categories = Array.from(new Set(allItems.map((i) => i.category))).sort();
        const q = (params.q || "").trim().toLowerCase();
        let filtered = allItems.filter((item) => {
            if (params.category && item.category !== params.category)
                return false;
            if (params.status && item.availabilityStatus !== params.status)
                return false;
            if (q) {
                const hay = `${item.medicineName} ${item.brandName} ${item.genericName} ${item.saltComposition} ${item.manufacturer}`.toLowerCase();
                if (!hay.includes(q))
                    return false;
            }
            return true;
        });
        filtered = filtered.sort((a, b) => {
            switch (params.sort) {
                case "name_desc":
                    return b.medicineName.localeCompare(a.medicineName);
                case "mrp_asc":
                    return a.mrp - b.mrp;
                case "mrp_desc":
                    return b.mrp - a.mrp;
                case "qty_desc":
                    return b.quantity - a.quantity;
                default:
                    return a.medicineName.localeCompare(b.medicineName);
            }
        });
        const page = Math.max(1, params.page || 1);
        const pageSize = Math.min(100, Math.max(1, params.pageSize || 20));
        const start = (page - 1) * pageSize;
        return {
            pharmacy: ctx.pharmacy,
            snapshot: latestSnap,
            items: filtered.slice(start, start + pageSize),
            allFilteredItems: filtered,
            categories,
            total: filtered.length,
            page,
            pageSize,
        };
    }
    async getPriceList(params) {
        const ctx = await this.resolvePharmacy(params.pharmacy);
        const prices = await this.prisma.medicinePrice.findMany({
            where: { pharmacyId: ctx.pharmacy.id },
            include: { medicine: true },
            orderBy: { medicine: { medicineName: "asc" } },
        });
        const q = (params.q || "").trim().toLowerCase();
        const items = prices
            .map((p) => ({
            id: p.id,
            medicineId: p.medicineId,
            medicineName: p.medicine.medicineName,
            brandName: p.medicine.brandName,
            genericName: p.medicine.genericName,
            manufacturer: p.medicine.manufacturer,
            strength: p.medicine.strength,
            packSize: p.medicine.packSize,
            category: p.medicine.category,
            unitType: p.unitType,
            ptr: p.ptr,
            ptc: p.ptc,
            mrp: p.mrp,
            isIllustrativeDemo: p.isIllustrativeDemo,
            lastUpdatedAt: p.lastUpdatedAt,
        }))
            .filter((item) => {
            if (!q)
                return true;
            return `${item.medicineName} ${item.brandName} ${item.genericName} ${item.manufacturer}`
                .toLowerCase()
                .includes(q);
        });
        const history = await this.prisma.priceHistory.findMany({
            where: { pharmacyId: ctx.pharmacy.id },
            include: { medicine: { select: { medicineName: true } } },
            orderBy: { changedAt: "desc" },
            take: 50,
        });
        return {
            pharmacy: ctx.pharmacy,
            showPtrPtcPublicly: Boolean(ctx.settings?.showPtrPtcPublicly),
            items,
            history: history.map((h) => ({
                ...h,
                medicineName: h.medicine.medicineName,
            })),
        };
    }
    async generateQr(slug, format, origin) {
        const ctx = await this.resolvePharmacy(slug);
        const base = (origin ||
            process.env.PUBLIC_APP_URL ||
            "http://localhost:3000").replace(/\/$/, "");
        const targetUrl = `${base}${ctx.qrCode?.targetUrl || `/?pharmacy=${ctx.pharmacy.slug}`}`;
        if (format === "png") {
            const buffer = await qrcode_1.default.toBuffer(targetUrl, {
                width: 640,
                margin: 2,
                color: { dark: "#0b1f3f", light: "#ffffff" },
            });
            return { type: "png", data: buffer, slug: ctx.pharmacy.slug };
        }
        const svg = await qrcode_1.default.toString(targetUrl, {
            type: "svg",
            width: 360,
            margin: 2,
            color: { dark: "#0b1f3f", light: "#ffffff" },
        });
        return { type: "svg", data: svg, slug: ctx.pharmacy.slug };
    }
};
exports.PublicService = PublicService;
exports.PublicService = PublicService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], PublicService);
//# sourceMappingURL=public.service.js.map