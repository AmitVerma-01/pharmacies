import type { Request, Response } from "express";
import { type AuthUser } from "../auth/auth.types";
import { SuperAdminService } from "./super-admin.service";
export declare class SuperAdminController {
    private readonly superAdminService;
    constructor(superAdminService: SuperAdminService);
    getOverview(req: Request & {
        user: AuthUser;
    }, exportFmt?: string, res?: Response): Promise<Response<any, Record<string, any>> | {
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
    createTenant(req: Request & {
        user: AuthUser;
    }, body: unknown): Promise<{
        tenantId: string;
        pharmacyId: string;
    }>;
    updateTenant(req: Request & {
        user: AuthUser;
    }, body: {
        tenantId: string;
        status?: "ACTIVE" | "SUSPENDED";
        customDomain?: string;
    }): Promise<{
        ok: boolean;
    }>;
    updateRule(req: Request & {
        user: AuthUser;
    }, body: {
        id: string;
        isActive: boolean;
        isRequired: boolean;
        appliesTo: "ALL" | "RETAIL" | "HOSPITAL";
    }): Promise<{
        ok: boolean;
    }>;
    broadcastAnnouncement(req: Request & {
        user: AuthUser;
    }, body: {
        title: string;
        message: string;
    }): Promise<{
        id: string;
    }>;
    updateTicket(body: {
        ticketId: string;
        status: "OPEN" | "IN_PROGRESS" | "RESOLVED";
    }): Promise<{
        ok: boolean;
    }>;
}
