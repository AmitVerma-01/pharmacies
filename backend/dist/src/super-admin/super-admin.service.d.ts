import { PrismaService } from "../prisma/prisma.service";
import { AuthService } from "../auth/auth.service";
import type { AuthUser } from "../auth/auth.types";
export declare class SuperAdminService {
    private readonly prisma;
    private readonly authService;
    constructor(prisma: PrismaService, authService: AuthService);
    getOverview(user: AuthUser): Promise<{
        session: AuthUser;
        pharmacies: {
            id: string;
            tenantId: string;
            slug: string;
            name: string;
            nameHi: string | null;
            pharmacyType: string;
            city: string;
            district: string;
            tenantStatus: string;
            isPublished: boolean;
            showPtrPtcPublicly: boolean;
            primaryDomain: string;
            medicineCount: number;
            pharmacistCount: number;
            licenceCount: number;
            lastStockPublishedAt: Date | null;
            freshness: {
                status: import("../common/time").StockFreshnessStatus;
                daysSinceUpdate: number | null;
            };
        }[];
        tickets: {
            tenantName: string;
            tenant: {
                name: string;
            };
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
        rules: {
            id: string;
            code: string;
            title: string;
            titleHi: string;
            description: string;
            appliesTo: string;
            isRequired: boolean;
            isActive: boolean;
            sortOrder: number;
            updatedAt: Date;
        }[];
        auditLogs: {
            id: string;
            createdAt: Date;
            tenantId: string | null;
            userId: string | null;
            userEmail: string | null;
            action: string;
            entityType: string;
            entityId: string | null;
            detailsJson: string | null;
        }[];
        announcements: {
            id: string;
            title: string;
            createdAt: Date;
            pharmacyId: string | null;
            channel: string;
            message: string;
            isRead: boolean;
        }[];
    }>;
    onboardTenant(user: AuthUser, d: {
        name: string;
        nameHi?: string;
        slug: string;
        pharmacyType: "RETAIL" | "HOSPITAL";
        licenceHolderName: string;
        phone: string;
        email: string;
        city: string;
        district: string;
        pinCode: string;
        addressLine: string;
        ownerName: string;
        ownerEmail: string;
        ownerPassword: string;
        customDomain?: string;
    }): Promise<{
        tenantId: string;
        pharmacyId: string;
    }>;
    updateTenant(user: AuthUser, d: {
        tenantId: string;
        status?: "ACTIVE" | "SUSPENDED";
        customDomain?: string;
    }): Promise<{
        ok: boolean;
    }>;
    updateRule(user: AuthUser, d: {
        id: string;
        isActive: boolean;
        isRequired: boolean;
        appliesTo: "ALL" | "RETAIL" | "HOSPITAL";
    }): Promise<{
        ok: boolean;
    }>;
    broadcastAnnouncement(user: AuthUser, d: {
        title: string;
        message: string;
    }): Promise<{
        id: string;
    }>;
    updateTicketStatus(ticketId: string, status: "OPEN" | "IN_PROGRESS" | "RESOLVED"): Promise<{
        ok: boolean;
    }>;
}
