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
exports.AdminService = void 0;
const common_1 = require("@nestjs/common");
const exceljs_1 = __importDefault(require("exceljs"));
const prisma_service_1 = require("../prisma/prisma.service");
const auth_service_1 = require("../auth/auth.service");
const disclosure_service_1 = require("./disclosure.service");
const time_1 = require("../common/time");
const import_parser_1 = require("./import-parser");
let AdminService = class AdminService {
    prisma;
    authService;
    disclosureService;
    constructor(prisma, authService, disclosureService) {
        this.prisma = prisma;
        this.authService = authService;
        this.disclosureService = disclosureService;
    }
    async resolveAdminPharmacy(user, requestedPharmacyId) {
        let pharmacy = null;
        if (user.role === "SUPER_ADMIN") {
            pharmacy = requestedPharmacyId
                ? await this.prisma.pharmacy.findUnique({ where: { id: requestedPharmacyId } })
                : await this.prisma.pharmacy.findFirst({ orderBy: { createdAt: "asc" } });
        }
        else {
            if (!user.tenantId) {
                throw new common_1.NotFoundException("No tenant bound to user account");
            }
            pharmacy = await this.prisma.pharmacy.findUnique({
                where: { tenantId: user.tenantId },
            });
        }
        if (!pharmacy) {
            throw new common_1.NotFoundException("Pharmacy not found");
        }
        this.authService.assertTenantAccess(user, pharmacy.tenantId);
        return pharmacy;
    }
    async getOverview(user, pharmacyId) {
        const pharmacy = await this.resolveAdminPharmacy(user, pharmacyId);
        const pid = pharmacy.id;
        const tid = pharmacy.tenantId;
        const [licences, pharmacists, medicines, snapshots, priceHistory, importJobs, settings, domains, qrCode, tickets, notifications, readiness, purchases, bills,] = await Promise.all([
            this.prisma.drugLicence.findMany({
                where: { pharmacyId: pid },
                orderBy: { createdAt: "desc" },
            }),
            this.prisma.pharmacist.findMany({
                where: { pharmacyId: pid },
                include: { consent: true },
                orderBy: { createdAt: "desc" },
            }),
            this.prisma.medicine.findMany({
                where: { pharmacyId: pid },
                include: { inventory: true, price: true },
                orderBy: { medicineName: "asc" },
            }),
            this.prisma.inventorySnapshot.findMany({
                where: { pharmacyId: pid },
                orderBy: { versionNumber: "desc" },
                take: 20,
            }),
            this.prisma.priceHistory.findMany({
                where: { pharmacyId: pid },
                include: { medicine: { select: { medicineName: true } } },
                orderBy: { changedAt: "desc" },
                take: 40,
            }),
            this.prisma.importJob.findMany({
                where: { pharmacyId: pid },
                orderBy: { createdAt: "desc" },
                take: 15,
            }),
            this.prisma.websiteSettings.findUnique({ where: { pharmacyId: pid } }),
            this.prisma.domain.findMany({
                where: { pharmacyId: pid },
                orderBy: { isPrimary: "desc" },
            }),
            this.prisma.qRCode.findUnique({ where: { pharmacyId: pid } }),
            this.prisma.supportTicket.findMany({
                where: { tenantId: tid },
                orderBy: { createdAt: "desc" },
            }),
            this.prisma.notification.findMany({
                where: { OR: [{ pharmacyId: pid }, { pharmacyId: null }] },
                orderBy: { createdAt: "desc" },
                take: 10,
            }),
            this.disclosureService.evaluateReadiness(pid),
            this.prisma.purchaseEntry.findMany({
                where: { pharmacyId: pid },
                include: { items: true },
                orderBy: { createdAt: "desc" },
                take: 30,
            }),
            this.prisma.counterBill.findMany({
                where: { pharmacyId: pid },
                include: { items: true },
                orderBy: { createdAt: "desc" },
                take: 30,
            }),
        ]);
        const inventory = medicines.map((m) => ({
            ...m,
            quantity: m.inventory?.quantity ?? 0,
            availabilityStatus: m.inventory?.availabilityStatus ?? "NOT_CONFIRMED",
            mrp: m.inventory?.mrp ?? 0,
            sellingPrice: m.inventory?.sellingPrice ?? 0,
            isDraft: m.inventory?.isDraft ?? false,
            lastUpdatedAt: m.inventory?.lastUpdatedAt ?? m.updatedAt,
            unitType: m.price?.unitType ?? "Strip",
            ptr: m.price?.ptr ?? null,
            ptc: m.price?.ptc ?? null,
            isIllustrativeDemo: m.price?.isIllustrativeDemo ?? false,
        }));
        const stats = {
            totalMedicines: inventory.length,
            availableMedicines: inventory.filter((i) => i.availabilityStatus !== "OUT_OF_STOCK").length,
            outOfStockMedicines: inventory.filter((i) => i.availabilityStatus === "OUT_OF_STOCK").length,
            draftChanges: inventory.filter((i) => i.isDraft).length,
            registeredPharmacists: pharmacists.length,
            activeLicences: licences.filter((l) => l.status === "ACTIVE").length,
            freshness: (0, time_1.getStockFreshness)(pharmacy.lastStockPublishedAt),
        };
        return {
            session: user,
            pharmacy,
            stats,
            licences,
            pharmacists: pharmacists.map((p) => ({
                ...p,
                consentGranted: Boolean(p.consent?.consentGranted),
                consentPhotoGranted: Boolean(p.consent?.consentPhotoGranted),
            })),
            inventory,
            snapshots,
            priceHistory: priceHistory.map((h) => ({
                ...h,
                medicineName: h.medicine.medicineName,
            })),
            importJobs,
            settings,
            domains,
            qrCode,
            tickets,
            notifications,
            readiness,
            purchases,
            bills,
        };
    }
    async updateProfile(user, pharmacyId, data) {
        const pharmacy = await this.resolveAdminPharmacy(user, pharmacyId);
        const fullAddress = `${data.shopBuildingNo}, ${data.street}, ${data.locality}, ${data.city}, ${data.district}, ${data.state} - ${data.pinCode}`;
        await this.prisma.pharmacy.update({
            where: { id: pharmacy.id },
            data: {
                name: String(data.name),
                nameHi: data.nameHi ? String(data.nameHi) : null,
                pharmacyType: String(data.pharmacyType),
                licenceHolderName: String(data.licenceHolderName),
                phone: String(data.phone),
                email: String(data.email),
                openingHours: String(data.openingHours),
                openingHoursHi: data.openingHoursHi ? String(data.openingHoursHi) : null,
                shopBuildingNo: String(data.shopBuildingNo),
                street: String(data.street),
                locality: String(data.locality),
                city: String(data.city),
                district: String(data.district),
                state: String(data.state),
                pinCode: String(data.pinCode),
                fullAddress,
                googleMapsUrl: data.googleMapsUrl ? String(data.googleMapsUrl) : null,
            },
        });
        await this.authService.recordAuditLog({
            tenantId: pharmacy.tenantId,
            userId: user.userId,
            userEmail: user.email,
            action: "PHARMACY_PROFILE_UPDATED",
            entityType: "Pharmacy",
            entityId: pharmacy.id,
        });
        return { ok: true };
    }
    async addLicence(user, pharmacyId, data) {
        const pharmacy = await this.resolveAdminPharmacy(user, pharmacyId);
        const created = await this.prisma.drugLicence.create({
            data: {
                pharmacyId: pharmacy.id,
                firmName: String(data.firmName),
                holderName: String(data.holderName),
                licenceNumber: String(data.licenceNumber),
                formType: String(data.formType),
                issuingAuthority: String(data.issuingAuthority),
                issueDate: String(data.issueDate),
                validUntil: data.validUntil ? String(data.validUntil) : null,
                retentionFeeNote: data.retentionFeeNote ? String(data.retentionFeeNote) : null,
                premisesAddress: String(data.premisesAddress),
                status: String(data.status || "ACTIVE"),
                documentFileName: data.documentFileName ? String(data.documentFileName) : null,
                publishDocumentPublicly: Boolean(data.publishDocumentPublicly),
            },
        });
        await this.authService.recordAuditLog({
            tenantId: pharmacy.tenantId,
            userId: user.userId,
            userEmail: user.email,
            action: "DRUG_LICENCE_CREATED",
            entityType: "DrugLicence",
            entityId: created.id,
            details: { licenceNumber: created.licenceNumber, formType: created.formType },
        });
        return { id: created.id };
    }
    async deleteLicence(user, pharmacyId, id) {
        const pharmacy = await this.resolveAdminPharmacy(user, pharmacyId);
        const res = await this.prisma.drugLicence.deleteMany({
            where: { id, pharmacyId: pharmacy.id },
        });
        if (res.count === 0)
            throw new common_1.NotFoundException("Licence not found");
        await this.authService.recordAuditLog({
            tenantId: pharmacy.tenantId,
            userId: user.userId,
            userEmail: user.email,
            action: "DRUG_LICENCE_DELETED",
            entityType: "DrugLicence",
            entityId: id,
        });
        return { ok: true };
    }
    async addPharmacist(user, pharmacyId, data) {
        const pharmacy = await this.resolveAdminPharmacy(user, pharmacyId);
        const created = await this.prisma.pharmacist.create({
            data: {
                pharmacyId: pharmacy.id,
                fullName: String(data.fullName),
                fullNameHi: data.fullNameHi ? String(data.fullNameHi) : null,
                photoUrl: data.photoUrl ? String(data.photoUrl) : "/images/pharmacist-consult.jpg",
                registrationNumber: String(data.registrationNumber),
                registrationAuthority: String(data.registrationAuthority || "Uttar Pradesh Pharmacy Council (UPPC)"),
                qualification: String(data.qualification),
                designation: String(data.designation || "Registered Pharmacist"),
                registrationValidUntil: data.registrationValidUntil
                    ? String(data.registrationValidUntil)
                    : null,
                workingHours: String(data.workingHours),
                appointmentStatus: String(data.appointmentStatus || "ACTIVE"),
                consent: {
                    create: {
                        consentGranted: data.consentGranted !== false,
                        consentPhotoGranted: data.consentPhotoGranted !== false,
                        recordedBy: user.name,
                    },
                },
            },
        });
        await this.authService.recordAuditLog({
            tenantId: pharmacy.tenantId,
            userId: user.userId,
            userEmail: user.email,
            action: "PHARMACIST_ADDED",
            entityType: "Pharmacist",
            entityId: created.id,
            details: { fullName: created.fullName, registrationNumber: created.registrationNumber },
        });
        return { id: created.id };
    }
    async deletePharmacist(user, pharmacyId, id) {
        const pharmacy = await this.resolveAdminPharmacy(user, pharmacyId);
        const res = await this.prisma.pharmacist.deleteMany({
            where: { id, pharmacyId: pharmacy.id },
        });
        if (res.count === 0)
            throw new common_1.NotFoundException("Pharmacist not found");
        await this.authService.recordAuditLog({
            tenantId: pharmacy.tenantId,
            userId: user.userId,
            userEmail: user.email,
            action: "PHARMACIST_REMOVED",
            entityType: "Pharmacist",
            entityId: id,
        });
        return { ok: true };
    }
    async upsertMedicine(user, pharmacyId, d) {
        const pharmacy = await this.resolveAdminPharmacy(user, pharmacyId);
        const pid = pharmacy.id;
        const medId = await this.prisma.$transaction(async (tx) => {
            let targetMedId = d.id;
            if (targetMedId) {
                const existing = await tx.medicine.findFirst({
                    where: { id: targetMedId, pharmacyId: pid },
                });
                if (!existing)
                    throw new common_1.NotFoundException("Medicine not found");
                await tx.medicine.update({
                    where: { id: targetMedId },
                    data: {
                        medicineName: d.medicineName,
                        brandName: d.brandName,
                        genericName: d.genericName,
                        saltComposition: d.saltComposition,
                        manufacturer: d.manufacturer,
                        strength: d.strength,
                        dosageForm: d.dosageForm,
                        packSize: d.packSize,
                        category: d.category,
                        isDemoData: false,
                    },
                });
                await tx.inventory.update({
                    where: { medicineId: targetMedId },
                    data: {
                        quantity: d.quantity,
                        availabilityStatus: d.availabilityStatus,
                        mrp: d.mrp,
                        sellingPrice: d.sellingPrice,
                        isDraft: true,
                        lastUpdatedAt: new Date(),
                    },
                });
            }
            else {
                const created = await tx.medicine.create({
                    data: {
                        pharmacyId: pid,
                        medicineName: d.medicineName,
                        brandName: d.brandName,
                        genericName: d.genericName,
                        saltComposition: d.saltComposition,
                        manufacturer: d.manufacturer,
                        strength: d.strength,
                        dosageForm: d.dosageForm,
                        packSize: d.packSize,
                        category: d.category,
                        isDemoData: false,
                        inventory: {
                            create: {
                                pharmacyId: pid,
                                quantity: d.quantity,
                                availabilityStatus: d.availabilityStatus,
                                mrp: d.mrp,
                                sellingPrice: d.sellingPrice,
                                isDraft: true,
                            },
                        },
                    },
                });
                targetMedId = created.id;
            }
            if (d.ptr !== undefined && d.ptc !== undefined) {
                const prev = await tx.medicinePrice.findUnique({
                    where: { medicineId: targetMedId },
                });
                await tx.medicinePrice.upsert({
                    where: { medicineId: targetMedId },
                    update: {
                        unitType: d.unitType || "Strip",
                        ptr: d.ptr,
                        ptc: d.ptc,
                        mrp: d.mrp,
                        isIllustrativeDemo: false,
                        lastUpdatedAt: new Date(),
                    },
                    create: {
                        pharmacyId: pid,
                        medicineId: targetMedId,
                        unitType: d.unitType || "Strip",
                        ptr: d.ptr,
                        ptc: d.ptc,
                        mrp: d.mrp,
                        isIllustrativeDemo: false,
                    },
                });
                await tx.priceHistory.create({
                    data: {
                        pharmacyId: pid,
                        medicineId: targetMedId,
                        oldPtr: prev?.ptr ?? null,
                        newPtr: d.ptr,
                        oldPtc: prev?.ptc ?? null,
                        newPtc: d.ptc,
                        oldMrp: prev?.mrp ?? null,
                        newMrp: d.mrp,
                        changedBy: user.name,
                    },
                });
            }
            return targetMedId;
        });
        await this.authService.recordAuditLog({
            tenantId: pharmacy.tenantId,
            userId: user.userId,
            userEmail: user.email,
            action: d.id ? "MEDICINE_UPDATED" : "MEDICINE_ADDED",
            entityType: "Medicine",
            entityId: medId,
            details: { medicineName: d.medicineName, quantity: d.quantity },
        });
        return { id: medId };
    }
    async deleteMedicine(user, pharmacyId, id) {
        const pharmacy = await this.resolveAdminPharmacy(user, pharmacyId);
        const res = await this.prisma.medicine.deleteMany({
            where: { id, pharmacyId: pharmacy.id },
        });
        if (res.count === 0)
            throw new common_1.NotFoundException("Medicine not found");
        await this.authService.recordAuditLog({
            tenantId: pharmacy.tenantId,
            userId: user.userId,
            userEmail: user.email,
            action: "MEDICINE_DELETED",
            entityType: "Medicine",
            entityId: id,
        });
        return { ok: true };
    }
    async publishOrConfirmOrRollback(user, pharmacyId, body) {
        const pharmacy = await this.resolveAdminPharmacy(user, pharmacyId);
        const pid = pharmacy.id;
        const now = new Date();
        const nextWeek = (0, time_1.addDays)(now, 7);
        if (body.action === "CONFIRM_UNCHANGED") {
            await this.prisma.pharmacy.update({
                where: { id: pid },
                data: {
                    lastInventoryReviewedAt: now,
                    nextRecommendedUpdateAt: nextWeek,
                },
            });
            await this.authService.recordAuditLog({
                tenantId: pharmacy.tenantId,
                userId: user.userId,
                userEmail: user.email,
                action: "INVENTORY_REVIEW_CONFIRMED",
                entityType: "Pharmacy",
                entityId: pid,
            });
            return { ok: true, reviewedAt: now.toISOString() };
        }
        if (body.action === "ROLLBACK") {
            if (!body.rollbackSnapshotId) {
                throw new common_1.BadRequestException("rollbackSnapshotId required");
            }
            const target = await this.prisma.inventorySnapshot.findFirst({
                where: { id: body.rollbackSnapshotId, pharmacyId: pid },
                include: { items: true },
            });
            if (!target)
                throw new common_1.NotFoundException("Snapshot not found");
            const maxAgg = await this.prisma.inventorySnapshot.aggregate({
                where: { pharmacyId: pid },
                _max: { versionNumber: true },
            });
            const nextVer = (maxAgg._max.versionNumber ?? 0) + 1;
            const newSnap = await this.prisma.$transaction(async (tx) => {
                const snap = await tx.inventorySnapshot.create({
                    data: {
                        pharmacyId: pid,
                        versionNumber: nextVer,
                        status: "PUBLISHED",
                        totalItems: target.items.length,
                        inStockItems: target.items.filter((i) => i.availabilityStatus !== "OUT_OF_STOCK").length,
                        outOfStockItems: target.items.filter((i) => i.availabilityStatus === "OUT_OF_STOCK").length,
                        publishedBy: user.name,
                        notes: `Rolled back to snapshot v${target.versionNumber}`,
                        publishedAt: now,
                        items: {
                            create: target.items.map((i) => ({
                                medicineId: i.medicineId,
                                medicineName: i.medicineName,
                                brandName: i.brandName,
                                genericName: i.genericName,
                                saltComposition: i.saltComposition,
                                manufacturer: i.manufacturer,
                                strength: i.strength,
                                dosageForm: i.dosageForm,
                                packSize: i.packSize,
                                category: i.category,
                                quantity: i.quantity,
                                availabilityStatus: i.availabilityStatus,
                                mrp: i.mrp,
                                sellingPrice: i.sellingPrice,
                            })),
                        },
                    },
                });
                await tx.pharmacy.update({
                    where: { id: pid },
                    data: {
                        lastStockPublishedAt: now,
                        lastInventoryReviewedAt: now,
                        nextRecommendedUpdateAt: nextWeek,
                    },
                });
                return snap;
            });
            await this.authService.recordAuditLog({
                tenantId: pharmacy.tenantId,
                userId: user.userId,
                userEmail: user.email,
                action: "INVENTORY_ROLLED_BACK",
                entityType: "InventorySnapshot",
                entityId: newSnap.id,
                details: { restoredVersion: target.versionNumber },
            });
            return { ok: true, snapshotId: newSnap.id };
        }
        const medicines = await this.prisma.medicine.findMany({
            where: { pharmacyId: pid },
            include: { inventory: true },
        });
        const maxAgg = await this.prisma.inventorySnapshot.aggregate({
            where: { pharmacyId: pid },
            _max: { versionNumber: true },
        });
        const nextVer = (maxAgg._max.versionNumber ?? 0) + 1;
        const newSnap = await this.prisma.$transaction(async (tx) => {
            const snap = await tx.inventorySnapshot.create({
                data: {
                    pharmacyId: pid,
                    versionNumber: nextVer,
                    status: "PUBLISHED",
                    totalItems: medicines.length,
                    inStockItems: medicines.filter((m) => (m.inventory?.availabilityStatus ?? "NOT_CONFIRMED") !== "OUT_OF_STOCK").length,
                    outOfStockItems: medicines.filter((m) => m.inventory?.availabilityStatus === "OUT_OF_STOCK").length,
                    publishedBy: user.name,
                    notes: body.notes || `Weekly stock publication v${nextVer}`,
                    publishedAt: now,
                    items: {
                        create: medicines.map((m) => ({
                            medicineId: m.id,
                            medicineName: m.medicineName,
                            brandName: m.brandName,
                            genericName: m.genericName,
                            saltComposition: m.saltComposition,
                            manufacturer: m.manufacturer,
                            strength: m.strength,
                            dosageForm: m.dosageForm,
                            packSize: m.packSize,
                            category: m.category,
                            quantity: m.inventory?.quantity ?? 0,
                            availabilityStatus: m.inventory?.availabilityStatus ?? "NOT_CONFIRMED",
                            mrp: m.inventory?.mrp ?? 0,
                            sellingPrice: m.inventory?.sellingPrice ?? 0,
                        })),
                    },
                },
            });
            await tx.inventory.updateMany({
                where: { pharmacyId: pid },
                data: { isDraft: false },
            });
            await tx.pharmacy.update({
                where: { id: pid },
                data: {
                    lastStockPublishedAt: now,
                    lastInventoryReviewedAt: now,
                    nextRecommendedUpdateAt: nextWeek,
                },
            });
            return snap;
        });
        await this.authService.recordAuditLog({
            tenantId: pharmacy.tenantId,
            userId: user.userId,
            userEmail: user.email,
            action: "INVENTORY_SNAPSHOT_PUBLISHED",
            entityType: "InventorySnapshot",
            entityId: newSnap.id,
            details: { versionNumber: nextVer, totalItems: medicines.length },
        });
        return { ok: true, snapshotId: newSnap.id, publishedAt: now.toISOString() };
    }
    async generateImportTemplate(template) {
        const sampleHeaders = [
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
            "MRP",
            "Selling Price",
            "PTR",
            "PTC",
            "Unit Type",
        ];
        const row1 = [
            "Dolo 650 Tablet",
            "Dolo",
            "Paracetamol",
            "Paracetamol IP 650 mg",
            "Micro Labs Ltd",
            "650 mg",
            "Tablet",
            "15 Tablets / Strip",
            "Analgesic & Antipyretic",
            120,
            "IN_STOCK",
            33.76,
            32.0,
            22.5,
            30.0,
            "Strip",
        ];
        const row2 = [
            "Pan-D Capsule PR",
            "Pan-D",
            "Pantoprazole + Domperidone",
            "Pantoprazole 40 mg + Domperidone 30 mg",
            "Alkem Laboratories",
            "40 mg / 30 mg",
            "Capsule",
            "15 Capsules / Strip",
            "Gastrointestinal",
            8,
            "LOW_STOCK",
            210.0,
            198.0,
            140.0,
            185.0,
            "Strip",
        ];
        if (template === "xlsx") {
            const wb = new exceljs_1.default.Workbook();
            const ws = wb.addWorksheet("Medicine Inventory");
            ws.addRow(sampleHeaders);
            ws.addRow(row1);
            ws.addRow(row2);
            const buf = await wb.xlsx.writeBuffer();
            return Buffer.from(buf);
        }
        return [
            sampleHeaders.join(","),
            row1.map((v) => `"${v}"`).join(","),
            row2.map((v) => `"${v}"`).join(","),
        ].join("\n");
    }
    async handleBulkImport(user, pharmacyId, file, options) {
        const pharmacy = await this.resolveAdminPharmacy(user, pharmacyId);
        const parsed = await (0, import_parser_1.parseSpreadsheetBuffer)(file.buffer, file.originalname);
        const result = (0, import_parser_1.validateAndMapRows)(parsed.headers, parsed.rows, options.mapping);
        if (options.mode === "preview") {
            return result;
        }
        if (result.errors.length > 0 && !options.allowPartial) {
            throw new common_1.UnprocessableEntityException({
                message: "Import aborted due to validation errors. Existing published inventory is untouched.",
                ...result,
            });
        }
        const pid = pharmacy.id;
        const job = await this.prisma.$transaction(async (tx) => {
            if (options.strategy === "REPLACE") {
                await tx.medicine.deleteMany({ where: { pharmacyId: pid } });
            }
            for (const row of result.validRows) {
                const existing = await tx.medicine.findFirst({
                    where: {
                        pharmacyId: pid,
                        medicineName: row.medicineName,
                        strength: row.strength,
                    },
                });
                let medId;
                if (existing) {
                    await tx.medicine.update({
                        where: { id: existing.id },
                        data: {
                            brandName: row.brandName,
                            genericName: row.genericName,
                            saltComposition: row.saltComposition,
                            manufacturer: row.manufacturer,
                            dosageForm: row.dosageForm,
                            packSize: row.packSize,
                            category: row.category,
                            isDemoData: false,
                        },
                    });
                    medId = existing.id;
                }
                else {
                    const created = await tx.medicine.create({
                        data: {
                            pharmacyId: pid,
                            medicineName: row.medicineName,
                            brandName: row.brandName,
                            genericName: row.genericName,
                            saltComposition: row.saltComposition,
                            manufacturer: row.manufacturer,
                            strength: row.strength,
                            dosageForm: row.dosageForm,
                            packSize: row.packSize,
                            category: row.category,
                            isDemoData: false,
                        },
                    });
                    medId = created.id;
                }
                await tx.inventory.upsert({
                    where: { medicineId: medId },
                    update: {
                        quantity: row.quantity,
                        availabilityStatus: row.availabilityStatus,
                        mrp: row.mrp,
                        sellingPrice: row.sellingPrice,
                        isDraft: true,
                        lastUpdatedAt: new Date(),
                    },
                    create: {
                        pharmacyId: pid,
                        medicineId: medId,
                        quantity: row.quantity,
                        availabilityStatus: row.availabilityStatus,
                        mrp: row.mrp,
                        sellingPrice: row.sellingPrice,
                        isDraft: true,
                    },
                });
                if (row.ptr !== undefined && row.ptc !== undefined) {
                    await tx.medicinePrice.upsert({
                        where: { medicineId: medId },
                        update: {
                            unitType: row.unitType || "Strip",
                            ptr: row.ptr,
                            ptc: row.ptc,
                            mrp: row.mrp,
                            isIllustrativeDemo: false,
                            lastUpdatedAt: new Date(),
                        },
                        create: {
                            pharmacyId: pid,
                            medicineId: medId,
                            unitType: row.unitType || "Strip",
                            ptr: row.ptr,
                            ptc: row.ptc,
                            mrp: row.mrp,
                            isIllustrativeDemo: false,
                        },
                    });
                }
            }
            return tx.importJob.create({
                data: {
                    pharmacyId: pid,
                    fileName: file.originalname,
                    fileType: file.originalname.toLowerCase().endsWith(".csv") ? "CSV" : "XLSX",
                    importMode: options.strategy,
                    totalRows: result.totalRows,
                    validRows: result.validRows.length,
                    errorRows: result.errors.length,
                    status: "COMPLETED",
                    errorsJson: JSON.stringify(result.errors.slice(0, 50)),
                    createdBy: user.email,
                },
            });
        });
        await this.authService.recordAuditLog({
            tenantId: pharmacy.tenantId,
            userId: user.userId,
            userEmail: user.email,
            action: "BULK_INVENTORY_IMPORTED",
            entityType: "ImportJob",
            entityId: job.id,
            details: {
                fileName: file.originalname,
                validRows: result.validRows.length,
                errorRows: result.errors.length,
                strategy: options.strategy,
            },
        });
        return {
            ok: true,
            jobId: job.id,
            importedCount: result.validRows.length,
            errorCount: result.errors.length,
            errors: result.errors,
        };
    }
    async updateSettings(user, pharmacyId, data) {
        const pharmacy = await this.resolveAdminPharmacy(user, pharmacyId);
        await this.prisma.websiteSettings.upsert({
            where: { pharmacyId: pharmacy.id },
            update: {
                defaultLanguage: data.defaultLanguage,
                showPtrPtcPublicly: data.showPtrPtcPublicly,
                isPublished: data.isPublished,
                seoTitle: data.seoTitle ?? null,
                seoDescription: data.seoDescription ?? null,
            },
            create: {
                pharmacyId: pharmacy.id,
                defaultLanguage: data.defaultLanguage,
                showPtrPtcPublicly: data.showPtrPtcPublicly,
                isPublished: data.isPublished,
                seoTitle: data.seoTitle ?? null,
                seoDescription: data.seoDescription ?? null,
            },
        });
        if (data.counterDisplayConfirmed !== undefined) {
            await this.prisma.pharmacy.update({
                where: { id: pharmacy.id },
                data: { counterDisplayConfirmed: data.counterDisplayConfirmed },
            });
        }
        await this.authService.recordAuditLog({
            tenantId: pharmacy.tenantId,
            userId: user.userId,
            userEmail: user.email,
            action: "WEBSITE_SETTINGS_UPDATED",
            entityType: "WebsiteSettings",
            entityId: pharmacy.id,
        });
        return { ok: true };
    }
    async createTicket(user, pharmacyId, data) {
        const pharmacy = await this.resolveAdminPharmacy(user, pharmacyId);
        const created = await this.prisma.supportTicket.create({
            data: {
                tenantId: pharmacy.tenantId,
                subject: data.subject,
                message: data.message,
                priority: data.priority || "NORMAL",
                createdBy: user.email,
            },
        });
        return { id: created.id };
    }
    async quickUpdateStock(user, pharmacyId, d) {
        const pharmacy = await this.resolveAdminPharmacy(user, pharmacyId);
        const med = await this.prisma.medicine.findFirst({
            where: { id: d.medicineId, pharmacyId: pharmacy.id },
            include: { inventory: true },
        });
        if (!med || !med.inventory) {
            throw new common_1.NotFoundException("Medicine not found");
        }
        const nextStatus = d.availabilityStatus ||
            (d.quantity === 0 ? "OUT_OF_STOCK" : d.quantity <= 15 ? "LOW_STOCK" : "IN_STOCK");
        await this.prisma.inventory.update({
            where: { medicineId: med.id },
            data: {
                quantity: d.quantity,
                availabilityStatus: nextStatus,
                mrp: d.mrp ?? med.inventory.mrp,
                sellingPrice: d.sellingPrice ?? med.inventory.sellingPrice,
                isDraft: true,
                lastUpdatedAt: new Date(),
            },
        });
        await this.authService.recordAuditLog({
            tenantId: pharmacy.tenantId,
            userId: user.userId,
            userEmail: user.email,
            action: "STOCK_QUICK_UPDATED",
            entityType: "Inventory",
            entityId: med.id,
            details: { medicineName: med.medicineName, quantity: d.quantity, status: nextStatus },
        });
        return { ok: true, quantity: d.quantity, availabilityStatus: nextStatus };
    }
    async createPurchaseEntry(user, pharmacyId, d) {
        const pharmacy = await this.resolveAdminPharmacy(user, pharmacyId);
        const pid = pharmacy.id;
        if (!d.items || d.items.length === 0) {
            throw new common_1.BadRequestException("At least one medicine item is required.");
        }
        const purchase = await this.prisma.$transaction(async (tx) => {
            let totalAmount = 0;
            const lineItems = [];
            for (const item of d.items) {
                const med = await tx.medicine.findFirst({
                    where: { id: item.medicineId, pharmacyId: pid },
                    include: { inventory: true },
                });
                if (!med) {
                    throw new common_1.NotFoundException(`Medicine ${item.medicineId} not found`);
                }
                const lineTotal = Number((item.quantity * item.ptr).toFixed(2));
                totalAmount += lineTotal;
                const newQty = (med.inventory?.quantity ?? 0) + item.quantity;
                const nextStatus = newQty === 0 ? "OUT_OF_STOCK" : newQty <= 15 ? "LOW_STOCK" : "IN_STOCK";
                await tx.inventory.upsert({
                    where: { medicineId: med.id },
                    update: {
                        quantity: newQty,
                        availabilityStatus: nextStatus,
                        mrp: item.mrp,
                        sellingPrice: item.sellingPrice,
                        isDraft: true,
                        lastUpdatedAt: new Date(),
                    },
                    create: {
                        pharmacyId: pid,
                        medicineId: med.id,
                        quantity: newQty,
                        availabilityStatus: nextStatus,
                        mrp: item.mrp,
                        sellingPrice: item.sellingPrice,
                        isDraft: true,
                    },
                });
                await tx.medicinePrice.upsert({
                    where: { medicineId: med.id },
                    update: {
                        ptr: item.ptr,
                        ptc: item.sellingPrice,
                        mrp: item.mrp,
                        isIllustrativeDemo: false,
                        lastUpdatedAt: new Date(),
                    },
                    create: {
                        pharmacyId: pid,
                        medicineId: med.id,
                        unitType: "Strip",
                        ptr: item.ptr,
                        ptc: item.sellingPrice,
                        mrp: item.mrp,
                        isIllustrativeDemo: false,
                    },
                });
                lineItems.push({
                    medicineId: med.id,
                    medicineName: med.medicineName,
                    batchNumber: item.batchNumber || null,
                    expiryDate: item.expiryDate || null,
                    quantity: item.quantity,
                    ptr: item.ptr,
                    mrp: item.mrp,
                    sellingPrice: item.sellingPrice,
                    lineTotal,
                });
            }
            return tx.purchaseEntry.create({
                data: {
                    pharmacyId: pid,
                    supplierName: d.supplierName,
                    supplierGstin: d.supplierGstin || null,
                    supplierDlNo: d.supplierDlNo || null,
                    invoiceNumber: d.invoiceNumber,
                    invoiceDate: d.invoiceDate,
                    paymentStatus: d.paymentStatus,
                    totalAmount: Number(totalAmount.toFixed(2)),
                    notes: d.notes || null,
                    createdBy: user.email,
                    items: { create: lineItems },
                },
                include: { items: true },
            });
        });
        await this.authService.recordAuditLog({
            tenantId: pharmacy.tenantId,
            userId: user.userId,
            userEmail: user.email,
            action: "PURCHASE_STOCK_IN_RECORDED",
            entityType: "PurchaseEntry",
            entityId: purchase.id,
            details: {
                supplierName: d.supplierName,
                invoiceNumber: d.invoiceNumber,
                totalAmount: purchase.totalAmount,
            },
        });
        return purchase;
    }
    async createCounterBill(user, pharmacyId, d) {
        const pharmacy = await this.resolveAdminPharmacy(user, pharmacyId);
        const pid = pharmacy.id;
        if (!d.items || d.items.length === 0) {
            throw new common_1.BadRequestException("At least one medicine item is required.");
        }
        const bill = await this.prisma.$transaction(async (tx) => {
            let subtotal = 0;
            let taxAmount = 0;
            const lineItems = [];
            for (const item of d.items) {
                const med = await tx.medicine.findFirst({
                    where: { id: item.medicineId, pharmacyId: pid },
                    include: { inventory: true },
                });
                if (!med || !med.inventory) {
                    throw new common_1.NotFoundException(`Medicine ${item.medicineId} not found`);
                }
                if (d.deductStock && med.inventory.quantity < item.quantity) {
                    throw new common_1.BadRequestException(`Insufficient stock for ${med.medicineName} (available: ${med.inventory.quantity})`);
                }
                const base = item.quantity * item.unitPrice;
                const gst = (base * item.gstPercent) / 100;
                subtotal += base;
                taxAmount += gst;
                if (d.deductStock) {
                    const nextQty = med.inventory.quantity - item.quantity;
                    const nextStatus = nextQty === 0 ? "OUT_OF_STOCK" : nextQty <= 15 ? "LOW_STOCK" : "IN_STOCK";
                    await tx.inventory.update({
                        where: { medicineId: med.id },
                        data: {
                            quantity: nextQty,
                            availabilityStatus: nextStatus,
                            isDraft: true,
                            lastUpdatedAt: new Date(),
                        },
                    });
                }
                lineItems.push({
                    medicineId: med.id,
                    medicineName: med.medicineName,
                    strength: med.strength,
                    batchNumber: item.batchNumber || null,
                    quantity: item.quantity,
                    unitPrice: item.unitPrice,
                    mrp: med.inventory.mrp,
                    gstPercent: item.gstPercent,
                    lineTotal: Number((base + gst).toFixed(2)),
                });
            }
            const discPct = Math.min(100, Math.max(0, d.discountPercent ?? 0));
            const discountAmount = Number(((subtotal * discPct) / 100).toFixed(2));
            const grandTotal = Number((subtotal - discountAmount + taxAmount).toFixed(2));
            const dateTag = new Date().toISOString().slice(0, 10).replace(/-/g, "");
            const count = await tx.counterBill.count({ where: { pharmacyId: pid } });
            const billNumber = `INV-${dateTag}-${String(count + 1).padStart(4, "0")}`;
            return tx.counterBill.create({
                data: {
                    pharmacyId: pid,
                    billNumber,
                    customerName: d.customerName || null,
                    customerPhone: d.customerPhone || null,
                    doctorName: d.doctorName || null,
                    paymentMode: d.paymentMode,
                    subtotal: Number(subtotal.toFixed(2)),
                    discountAmount,
                    taxAmount: Number(taxAmount.toFixed(2)),
                    grandTotal,
                    deductedStock: d.deductStock,
                    createdBy: user.email,
                    items: { create: lineItems },
                },
                include: { items: true },
            });
        });
        await this.authService.recordAuditLog({
            tenantId: pharmacy.tenantId,
            userId: user.userId,
            userEmail: user.email,
            action: "COUNTER_BILL_GENERATED",
            entityType: "CounterBill",
            entityId: bill.id,
            details: { billNumber: bill.billNumber, grandTotal: bill.grandTotal },
        });
        return bill;
    }
};
exports.AdminService = AdminService;
exports.AdminService = AdminService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        auth_service_1.AuthService,
        disclosure_service_1.DisclosureService])
], AdminService);
//# sourceMappingURL=admin.service.js.map