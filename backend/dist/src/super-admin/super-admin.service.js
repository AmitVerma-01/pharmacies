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
Object.defineProperty(exports, "__esModule", { value: true });
exports.SuperAdminService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const auth_service_1 = require("../auth/auth.service");
const time_1 = require("../common/time");
let SuperAdminService = class SuperAdminService {
    prisma;
    authService;
    constructor(prisma, authService) {
        this.prisma = prisma;
        this.authService = authService;
    }
    async getOverview(user) {
        const [pharmacies, tickets, rules, auditLogs, announcements] = await Promise.all([
            this.prisma.pharmacy.findMany({
                include: {
                    tenant: true,
                    websiteSettings: true,
                    domains: { orderBy: { isPrimary: "desc" } },
                    _count: {
                        select: {
                            medicines: true,
                            pharmacists: true,
                            licences: true,
                        },
                    },
                },
                orderBy: { createdAt: "desc" },
            }),
            this.prisma.supportTicket.findMany({
                include: { tenant: { select: { name: true } } },
                orderBy: { createdAt: "desc" },
            }),
            this.prisma.regulatoryRule.findMany({
                orderBy: { sortOrder: "asc" },
            }),
            this.prisma.auditLog.findMany({
                orderBy: { createdAt: "desc" },
                take: 50,
            }),
            this.prisma.notification.findMany({
                where: { pharmacyId: null },
                orderBy: { createdAt: "desc" },
                take: 20,
            }),
        ]);
        const enrichedPharmacies = pharmacies.map((p) => ({
            id: p.id,
            tenantId: p.tenantId,
            slug: p.slug,
            name: p.name,
            nameHi: p.nameHi,
            pharmacyType: p.pharmacyType,
            city: p.city,
            district: p.district,
            tenantStatus: p.tenant.status,
            isPublished: p.websiteSettings?.isPublished ?? true,
            showPtrPtcPublicly: p.websiteSettings?.showPtrPtcPublicly ?? false,
            primaryDomain: p.domains[0]?.domainName ?? `${p.slug}.kodeeslabs.com`,
            medicineCount: p._count.medicines,
            pharmacistCount: p._count.pharmacists,
            licenceCount: p._count.licences,
            lastStockPublishedAt: p.lastStockPublishedAt,
            freshness: (0, time_1.getStockFreshness)(p.lastStockPublishedAt),
        }));
        return {
            session: user,
            pharmacies: enrichedPharmacies,
            tickets: tickets.map((t) => ({
                ...t,
                tenantName: t.tenant.name,
            })),
            rules,
            auditLogs,
            announcements,
        };
    }
    async onboardTenant(user, d) {
        try {
            const result = await this.prisma.$transaction(async (tx) => {
                const tenant = await tx.tenant.create({
                    data: {
                        name: d.name,
                        slug: d.slug,
                        status: "ACTIVE",
                    },
                });
                await tx.user.create({
                    data: {
                        tenantId: tenant.id,
                        email: d.ownerEmail.trim().toLowerCase(),
                        name: d.ownerName,
                        phone: d.phone,
                        passwordHash: this.authService.hashPassword(d.ownerPassword),
                        role: "PHARMACY_OWNER",
                    },
                });
                const fullAddress = `${d.addressLine}, ${d.city}, ${d.district}, Uttar Pradesh - ${d.pinCode}`;
                const pharmacy = await tx.pharmacy.create({
                    data: {
                        tenantId: tenant.id,
                        slug: d.slug,
                        name: d.name,
                        nameHi: d.nameHi || null,
                        pharmacyType: d.pharmacyType,
                        licenceHolderName: d.licenceHolderName,
                        phone: d.phone,
                        email: d.email,
                        openingHours: "Mon–Sun: 9:00 AM – 9:00 PM",
                        shopBuildingNo: d.addressLine,
                        street: "Main Road",
                        locality: d.city,
                        city: d.city,
                        district: d.district,
                        state: "Uttar Pradesh",
                        pinCode: d.pinCode,
                        fullAddress,
                        websiteSettings: {
                            create: {
                                defaultLanguage: "en",
                                showPtrPtcPublicly: d.pharmacyType === "HOSPITAL",
                                isPublished: true,
                            },
                        },
                        domains: {
                            create: {
                                domainName: d.customDomain?.trim() || `${d.slug}.kodeeslabs.com`,
                                domainType: d.customDomain ? "CUSTOM" : "SUBDOMAIN",
                                isPrimary: true,
                            },
                        },
                        qrCode: {
                            create: {
                                targetUrl: `/?pharmacy=${d.slug}`,
                                stableCode: d.slug,
                            },
                        },
                    },
                });
                return { tenantId: tenant.id, pharmacyId: pharmacy.id };
            });
            await this.authService.recordAuditLog({
                tenantId: result.tenantId,
                userId: user.userId,
                userEmail: user.email,
                action: "TENANT_ONBOARDED",
                entityType: "Tenant",
                entityId: result.tenantId,
                details: { slug: d.slug, pharmacyType: d.pharmacyType },
            });
            return result;
        }
        catch (err) {
            throw new common_1.BadRequestException(err instanceof Error ? err.message : "Failed to onboard pharmacy");
        }
    }
    async updateTenant(user, d) {
        if (d.status) {
            await this.prisma.tenant.update({
                where: { id: d.tenantId },
                data: { status: d.status },
            });
        }
        if (d.customDomain) {
            const pharm = await this.prisma.pharmacy.findUnique({
                where: { tenantId: d.tenantId },
            });
            if (pharm) {
                await this.prisma.domain.updateMany({
                    where: { pharmacyId: pharm.id },
                    data: { isPrimary: false },
                });
                await this.prisma.domain.upsert({
                    where: { domainName: d.customDomain.trim() },
                    update: { isPrimary: true },
                    create: {
                        pharmacyId: pharm.id,
                        domainName: d.customDomain.trim(),
                        domainType: "CUSTOM",
                        isPrimary: true,
                    },
                });
            }
        }
        await this.authService.recordAuditLog({
            tenantId: d.tenantId,
            userId: user.userId,
            userEmail: user.email,
            action: "TENANT_UPDATED",
            entityType: "Tenant",
            entityId: d.tenantId,
            details: d,
        });
        return { ok: true };
    }
    async updateRule(user, d) {
        await this.prisma.regulatoryRule.update({
            where: { id: d.id },
            data: {
                isActive: d.isActive,
                isRequired: d.isRequired,
                appliesTo: d.appliesTo,
            },
        });
        await this.authService.recordAuditLog({
            userId: user.userId,
            userEmail: user.email,
            action: "REGULATORY_RULE_UPDATED",
            entityType: "RegulatoryRule",
            entityId: d.id,
            details: d,
        });
        return { ok: true };
    }
    async broadcastAnnouncement(user, d) {
        const created = await this.prisma.notification.create({
            data: {
                pharmacyId: null,
                channel: "ANNOUNCEMENT",
                title: d.title,
                message: d.message,
            },
        });
        await this.authService.recordAuditLog({
            userId: user.userId,
            userEmail: user.email,
            action: "ANNOUNCEMENT_BROADCAST",
            entityType: "Notification",
            entityId: created.id,
        });
        return { id: created.id };
    }
    async updateTicketStatus(ticketId, status) {
        await this.prisma.supportTicket.update({
            where: { id: ticketId },
            data: { status },
        });
        return { ok: true };
    }
};
exports.SuperAdminService = SuperAdminService;
exports.SuperAdminService = SuperAdminService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        auth_service_1.AuthService])
], SuperAdminService);
//# sourceMappingURL=super-admin.service.js.map