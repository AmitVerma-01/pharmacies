import { JwtService } from "@nestjs/jwt";
import { PrismaService } from "../prisma/prisma.service";
import type { AuthUser } from "./auth.types";
export declare class AuthService {
    private readonly prisma;
    private readonly jwtService;
    constructor(prisma: PrismaService, jwtService: JwtService);
    hashPassword(plain: string): string;
    verifyPassword(plain: string, hash: string): boolean;
    hashToken(raw: string): string;
    login(email: string, password: string): Promise<{
        user: AuthUser;
        accessToken: string;
        refreshToken: string;
    }>;
    refresh(rawRefresh: string): Promise<{
        user: AuthUser;
        accessToken: string;
        refreshToken: string;
    }>;
    assertTenantAccess(user: AuthUser, targetTenantId: string): void;
    recordAuditLog(params: {
        tenantId?: string | null;
        userId?: string | null;
        userEmail?: string | null;
        action: string;
        entityType: string;
        entityId?: string | null;
        details?: Record<string, unknown>;
    }): Promise<void>;
}
