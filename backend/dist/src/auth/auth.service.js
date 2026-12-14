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
exports.AuthService = void 0;
const node_crypto_1 = __importDefault(require("node:crypto"));
const common_1 = require("@nestjs/common");
const jwt_1 = require("@nestjs/jwt");
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const prisma_service_1 = require("../prisma/prisma.service");
let AuthService = class AuthService {
    prisma;
    jwtService;
    constructor(prisma, jwtService) {
        this.prisma = prisma;
        this.jwtService = jwtService;
    }
    hashPassword(plain) {
        return bcryptjs_1.default.hashSync(plain, 10);
    }
    verifyPassword(plain, hash) {
        return bcryptjs_1.default.compareSync(plain, hash);
    }
    hashToken(raw) {
        return node_crypto_1.default.createHash("sha256").update(raw).digest("hex");
    }
    async login(email, password) {
        const user = await this.prisma.user.findFirst({
            where: { email: email.trim().toLowerCase() },
            include: { tenant: true },
        });
        if (!user || !user.isActive || !this.verifyPassword(password, user.passwordHash)) {
            throw new common_1.UnauthorizedException("Invalid email or password.");
        }
        if (user.tenant && user.tenant.status === "SUSPENDED") {
            throw new common_1.ForbiddenException("This pharmacy account is currently suspended. Contact Kodees Labs.");
        }
        const session = {
            userId: user.id,
            email: user.email,
            name: user.name,
            role: user.role,
            tenantId: user.tenantId,
        };
        const accessToken = await this.jwtService.signAsync(session);
        const rawRefresh = node_crypto_1.default.randomBytes(32).toString("hex");
        await this.prisma.refreshToken.create({
            data: {
                userId: user.id,
                tokenHash: this.hashToken(rawRefresh),
                expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
            },
        });
        await this.recordAuditLog({
            tenantId: user.tenantId,
            userId: user.id,
            userEmail: user.email,
            action: "USER_LOGIN",
            entityType: "User",
            entityId: user.id,
        });
        return { user: session, accessToken, refreshToken: rawRefresh };
    }
    async refresh(rawRefresh) {
        const tokenHash = this.hashToken(rawRefresh);
        const existing = await this.prisma.refreshToken.findUnique({
            where: { tokenHash },
            include: { user: true },
        });
        if (!existing ||
            existing.revokedAt ||
            existing.expiresAt.getTime() < Date.now() ||
            !existing.user.isActive) {
            throw new common_1.UnauthorizedException("Invalid or expired refresh token.");
        }
        await this.prisma.refreshToken.update({
            where: { id: existing.id },
            data: { revokedAt: new Date() },
        });
        const session = {
            userId: existing.user.id,
            email: existing.user.email,
            name: existing.user.name,
            role: existing.user.role,
            tenantId: existing.user.tenantId,
        };
        const accessToken = await this.jwtService.signAsync(session);
        const newRefresh = node_crypto_1.default.randomBytes(32).toString("hex");
        await this.prisma.refreshToken.create({
            data: {
                userId: existing.user.id,
                tokenHash: this.hashToken(newRefresh),
                expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
            },
        });
        return { user: session, accessToken, refreshToken: newRefresh };
    }
    assertTenantAccess(user, targetTenantId) {
        if (user.role !== "SUPER_ADMIN" && user.tenantId !== targetTenantId) {
            throw new common_1.ForbiddenException("Cross-tenant access denied");
        }
    }
    async recordAuditLog(params) {
        await this.prisma.auditLog.create({
            data: {
                tenantId: params.tenantId ?? null,
                userId: params.userId ?? null,
                userEmail: params.userEmail ?? null,
                action: params.action,
                entityType: params.entityType,
                entityId: params.entityId ?? null,
                detailsJson: params.details ? JSON.stringify(params.details) : null,
            },
        });
    }
};
exports.AuthService = AuthService;
exports.AuthService = AuthService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        jwt_1.JwtService])
], AuthService);
//# sourceMappingURL=auth.service.js.map