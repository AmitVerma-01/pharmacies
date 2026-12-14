import ExcelJS from "exceljs";
import { PrismaService } from "../prisma/prisma.service";
import { AuthService } from "../auth/auth.service";
import type { AuthUser } from "../auth/auth.types";
import { DisclosureService } from "./disclosure.service";
export declare class AdminService {
    private readonly prisma;
    private readonly authService;
    private readonly disclosureService;
    constructor(prisma: PrismaService, authService: AuthService, disclosureService: DisclosureService);
    resolveAdminPharmacy(user: AuthUser, requestedPharmacyId?: string): Promise<{
        id: string;
        updatedAt: Date;
        name: string;
        email: string;
        phone: string;
        createdAt: Date;
        tenantId: string;
        slug: string;
        nameHi: string | null;
        pharmacyType: string;
        licenceHolderName: string;
        logoUrl: string | null;
        openingHours: string;
        openingHoursHi: string | null;
        shopBuildingNo: string;
        street: string;
        locality: string;
        city: string;
        district: string;
        state: string;
        pinCode: string;
        fullAddress: string;
        fullAddressHi: string | null;
        googleMapsUrl: string | null;
        latitude: number | null;
        longitude: number | null;
        storePhotoUrl: string | null;
        counterDisplayConfirmed: boolean;
        lastStockPublishedAt: Date | null;
        lastInventoryReviewedAt: Date | null;
        nextRecommendedUpdateAt: Date | null;
        reminderDaysBefore: number;
        emailRemindersEnabled: boolean;
        whatsappRemindersEnabled: boolean;
    }>;
    getOverview(user: AuthUser, pharmacyId?: string): Promise<{
        session: AuthUser;
        pharmacy: {
            id: string;
            updatedAt: Date;
            name: string;
            email: string;
            phone: string;
            createdAt: Date;
            tenantId: string;
            slug: string;
            nameHi: string | null;
            pharmacyType: string;
            licenceHolderName: string;
            logoUrl: string | null;
            openingHours: string;
            openingHoursHi: string | null;
            shopBuildingNo: string;
            street: string;
            locality: string;
            city: string;
            district: string;
            state: string;
            pinCode: string;
            fullAddress: string;
            fullAddressHi: string | null;
            googleMapsUrl: string | null;
            latitude: number | null;
            longitude: number | null;
            storePhotoUrl: string | null;
            counterDisplayConfirmed: boolean;
            lastStockPublishedAt: Date | null;
            lastInventoryReviewedAt: Date | null;
            nextRecommendedUpdateAt: Date | null;
            reminderDaysBefore: number;
            emailRemindersEnabled: boolean;
            whatsappRemindersEnabled: boolean;
        };
        stats: {
            totalMedicines: number;
            availableMedicines: number;
            outOfStockMedicines: number;
            draftChanges: number;
            registeredPharmacists: number;
            activeLicences: number;
            freshness: {
                status: import("../common/time").StockFreshnessStatus;
                daysSinceUpdate: number | null;
            };
        };
        licences: {
            id: string;
            updatedAt: Date;
            createdAt: Date;
            status: string;
            pharmacyId: string;
            firmName: string;
            holderName: string;
            licenceNumber: string;
            formType: string;
            issuingAuthority: string;
            issueDate: string;
            validUntil: string | null;
            retentionFeeNote: string | null;
            premisesAddress: string;
            documentFileName: string | null;
            publishDocumentPublicly: boolean;
        }[];
        pharmacists: {
            consentGranted: boolean;
            consentPhotoGranted: boolean;
            consent: {
                id: string;
                consentGranted: boolean;
                consentPhotoGranted: boolean;
                recordedBy: string;
                recordedAt: Date;
                pharmacistId: string;
            } | null;
            id: string;
            updatedAt: Date;
            createdAt: Date;
            fullName: string;
            fullNameHi: string | null;
            photoUrl: string | null;
            registrationNumber: string;
            registrationAuthority: string;
            qualification: string;
            designation: string;
            registrationValidUntil: string | null;
            workingHours: string;
            appointmentStatus: string;
            pharmacyId: string;
        }[];
        inventory: {
            quantity: number;
            availabilityStatus: string;
            mrp: number;
            sellingPrice: number;
            isDraft: boolean;
            lastUpdatedAt: Date;
            unitType: string;
            ptr: number | null;
            ptc: number | null;
            isIllustrativeDemo: boolean;
            inventory: {
                id: string;
                pharmacyId: string;
                quantity: number;
                availabilityStatus: string;
                mrp: number;
                sellingPrice: number;
                isDraft: boolean;
                lastUpdatedAt: Date;
                medicineId: string;
            } | null;
            price: {
                id: string;
                pharmacyId: string;
                mrp: number;
                lastUpdatedAt: Date;
                medicineId: string;
                unitType: string;
                ptr: number;
                ptc: number;
                isIllustrativeDemo: boolean;
            } | null;
            id: string;
            updatedAt: Date;
            createdAt: Date;
            pharmacyId: string;
            medicineName: string;
            brandName: string;
            genericName: string;
            saltComposition: string;
            manufacturer: string;
            strength: string;
            dosageForm: string;
            packSize: string;
            category: string;
            isDemoData: boolean;
        }[];
        snapshots: {
            id: string;
            status: string;
            pharmacyId: string;
            versionNumber: number;
            totalItems: number;
            inStockItems: number;
            outOfStockItems: number;
            publishedBy: string;
            notes: string | null;
            publishedAt: Date;
        }[];
        priceHistory: {
            medicineName: string;
            medicine: {
                medicineName: string;
            };
            id: string;
            pharmacyId: string;
            medicineId: string;
            oldPtr: number | null;
            newPtr: number;
            oldPtc: number | null;
            newPtc: number;
            oldMrp: number | null;
            newMrp: number;
            changedBy: string;
            changedAt: Date;
        }[];
        importJobs: {
            id: string;
            createdAt: Date;
            status: string;
            pharmacyId: string;
            createdBy: string;
            fileName: string;
            fileType: string;
            importMode: string;
            totalRows: number;
            validRows: number;
            errorRows: number;
            errorsJson: string | null;
        }[];
        settings: {
            id: string;
            updatedAt: Date;
            pharmacyId: string;
            defaultLanguage: string;
            primaryColor: string;
            secondaryColor: string;
            showPtrPtcPublicly: boolean;
            seoTitle: string | null;
            seoDescription: string | null;
            templateName: string;
            isPublished: boolean;
        } | null;
        domains: {
            id: string;
            createdAt: Date;
            pharmacyId: string;
            domainName: string;
            domainType: string;
            isPrimary: boolean;
            sslStatus: string;
            verified: boolean;
        }[];
        qrCode: {
            id: string;
            updatedAt: Date;
            pharmacyId: string;
            targetUrl: string;
            stableCode: string;
        } | null;
        tickets: {
            id: string;
            updatedAt: Date;
            createdAt: Date;
            tenantId: string;
            status: string;
            message: string;
            subject: string;
            priority: string;
            createdBy: string;
        }[];
        notifications: {
            id: string;
            title: string;
            createdAt: Date;
            pharmacyId: string | null;
            channel: string;
            message: string;
            isRead: boolean;
        }[];
        readiness: {
            pharmacyId: string;
            pharmacyName: string;
            pharmacyType: string;
            evaluatedAt: string;
            completeCount: number;
            applicableCount: number;
            readinessPercent: number;
            disclaimer: string;
            disclaimerHi: string;
            items: import("./disclosure.service").ChecklistItemResult[];
        };
        purchases: ({
            items: {
                id: string;
                medicineName: string;
                quantity: number;
                mrp: number;
                sellingPrice: number;
                medicineId: string;
                ptr: number;
                purchaseId: string;
                batchNumber: string | null;
                expiryDate: string | null;
                lineTotal: number;
            }[];
        } & {
            id: string;
            createdAt: Date;
            pharmacyId: string;
            notes: string | null;
            createdBy: string;
            supplierName: string;
            supplierGstin: string | null;
            supplierDlNo: string | null;
            invoiceNumber: string;
            invoiceDate: string;
            paymentStatus: string;
            totalAmount: number;
        })[];
        bills: ({
            items: {
                id: string;
                medicineName: string;
                strength: string | null;
                quantity: number;
                mrp: number;
                medicineId: string;
                batchNumber: string | null;
                lineTotal: number;
                billId: string;
                unitPrice: number;
                gstPercent: number;
            }[];
        } & {
            id: string;
            createdAt: Date;
            pharmacyId: string;
            createdBy: string;
            billNumber: string;
            customerName: string | null;
            customerPhone: string | null;
            doctorName: string | null;
            paymentMode: string;
            subtotal: number;
            discountAmount: number;
            taxAmount: number;
            grandTotal: number;
            deductedStock: boolean;
        })[];
    }>;
    updateProfile(user: AuthUser, pharmacyId: string | undefined, data: Record<string, unknown>): Promise<{
        ok: boolean;
    }>;
    addLicence(user: AuthUser, pharmacyId: string | undefined, data: Record<string, unknown>): Promise<{
        id: string;
    }>;
    deleteLicence(user: AuthUser, pharmacyId: string | undefined, id: string): Promise<{
        ok: boolean;
    }>;
    addPharmacist(user: AuthUser, pharmacyId: string | undefined, data: Record<string, unknown>): Promise<{
        id: string;
    }>;
    deletePharmacist(user: AuthUser, pharmacyId: string | undefined, id: string): Promise<{
        ok: boolean;
    }>;
    upsertMedicine(user: AuthUser, pharmacyId: string | undefined, d: {
        id?: string;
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
        availabilityStatus: string;
        mrp: number;
        sellingPrice: number;
        unitType?: string;
        ptr?: number;
        ptc?: number;
    }): Promise<{
        id: string;
    }>;
    deleteMedicine(user: AuthUser, pharmacyId: string | undefined, id: string): Promise<{
        ok: boolean;
    }>;
    publishOrConfirmOrRollback(user: AuthUser, pharmacyId: string | undefined, body: {
        action: "PUBLISH" | "CONFIRM_UNCHANGED" | "ROLLBACK";
        notes?: string;
        rollbackSnapshotId?: string;
    }): Promise<{
        ok: boolean;
        reviewedAt: string;
        snapshotId?: undefined;
        publishedAt?: undefined;
    } | {
        ok: boolean;
        snapshotId: string;
        reviewedAt?: undefined;
        publishedAt?: undefined;
    } | {
        ok: boolean;
        snapshotId: string;
        publishedAt: string;
        reviewedAt?: undefined;
    }>;
    generateImportTemplate(template: "csv" | "xlsx"): Promise<string | Buffer<ExcelJS.Buffer>>;
    handleBulkImport(user: AuthUser, pharmacyId: string | undefined, file: Express.Multer.File, options: {
        mode: string;
        strategy: string;
        allowPartial: boolean;
        mapping?: Record<string, string>;
    }): Promise<{
        headers: string[];
        totalRows: number;
        validRows: import("./import-parser").ParsedImportRow[];
        errors: import("./import-parser").ImportValidationError[];
        detectedMapping: Record<string, string>;
    } | {
        ok: boolean;
        jobId: string;
        importedCount: number;
        errorCount: number;
        errors: import("./import-parser").ImportValidationError[];
    }>;
    updateSettings(user: AuthUser, pharmacyId: string | undefined, data: {
        defaultLanguage: "en" | "hi";
        showPtrPtcPublicly: boolean;
        isPublished: boolean;
        counterDisplayConfirmed?: boolean;
        seoTitle?: string | null;
        seoDescription?: string | null;
    }): Promise<{
        ok: boolean;
    }>;
    createTicket(user: AuthUser, pharmacyId: string | undefined, data: {
        subject: string;
        message: string;
        priority: string;
    }): Promise<{
        id: string;
    }>;
    quickUpdateStock(user: AuthUser, pharmacyId: string | undefined, d: {
        medicineId: string;
        quantity: number;
        availabilityStatus?: "IN_STOCK" | "LOW_STOCK" | "OUT_OF_STOCK" | "NOT_CONFIRMED";
        mrp?: number;
        sellingPrice?: number;
    }): Promise<{
        ok: boolean;
        quantity: number;
        availabilityStatus: "IN_STOCK" | "LOW_STOCK" | "OUT_OF_STOCK" | "NOT_CONFIRMED";
    }>;
    createPurchaseEntry(user: AuthUser, pharmacyId: string | undefined, d: {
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
    }): Promise<{
        items: {
            id: string;
            medicineName: string;
            quantity: number;
            mrp: number;
            sellingPrice: number;
            medicineId: string;
            ptr: number;
            purchaseId: string;
            batchNumber: string | null;
            expiryDate: string | null;
            lineTotal: number;
        }[];
    } & {
        id: string;
        createdAt: Date;
        pharmacyId: string;
        notes: string | null;
        createdBy: string;
        supplierName: string;
        supplierGstin: string | null;
        supplierDlNo: string | null;
        invoiceNumber: string;
        invoiceDate: string;
        paymentStatus: string;
        totalAmount: number;
    }>;
    createCounterBill(user: AuthUser, pharmacyId: string | undefined, d: {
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
    }): Promise<{
        items: {
            id: string;
            medicineName: string;
            strength: string | null;
            quantity: number;
            mrp: number;
            medicineId: string;
            batchNumber: string | null;
            lineTotal: number;
            billId: string;
            unitPrice: number;
            gstPercent: number;
        }[];
    } & {
        id: string;
        createdAt: Date;
        pharmacyId: string;
        createdBy: string;
        billNumber: string;
        customerName: string | null;
        customerPhone: string | null;
        doctorName: string | null;
        paymentMode: string;
        subtotal: number;
        discountAmount: number;
        taxAmount: number;
        grandTotal: number;
        deductedStock: boolean;
    }>;
}
