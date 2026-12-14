import crypto from "node:crypto";
import {
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import bcrypt from "bcryptjs";
import { PrismaService } from "../prisma/prisma.service";
import type { AuthUser, UserRole } from "./auth.types";

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService
  ) {}

  hashPassword(plain: string): string {
    return bcrypt.hashSync(plain, 10);
  }

  verifyPassword(plain: string, hash: string): boolean {
    return bcrypt.compareSync(plain, hash);
  }

  hashToken(raw: string): string {
    return crypto.createHash("sha256").update(raw).digest("hex");
  }

  async login(email: string, password: string) {
    const user = await this.prisma.user.findFirst({
      where: { email: email.trim().toLowerCase() },
      include: { tenant: true },
    });

    if (!user || !user.isActive || !this.verifyPassword(password, user.passwordHash)) {
      throw new UnauthorizedException("Invalid email or password.");
    }

    if (user.tenant && user.tenant.status === "SUSPENDED") {
      throw new ForbiddenException(
        "This pharmacy account is currently suspended. Contact Kodees Labs."
      );
    }

    const session: AuthUser = {
      userId: user.id,
      email: user.email,
      name: user.name,
      role: user.role as UserRole,
      tenantId: user.tenantId,
    };

    const accessToken = await this.jwtService.signAsync(session);
    const rawRefresh = crypto.randomBytes(32).toString("hex");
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

  async refresh(rawRefresh: string) {
    const tokenHash = this.hashToken(rawRefresh);
    const existing = await this.prisma.refreshToken.findUnique({
      where: { tokenHash },
      include: { user: true },
    });

    if (
      !existing ||
      existing.revokedAt ||
      existing.expiresAt.getTime() < Date.now() ||
      !existing.user.isActive
    ) {
      throw new UnauthorizedException("Invalid or expired refresh token.");
    }

    await this.prisma.refreshToken.update({
      where: { id: existing.id },
      data: { revokedAt: new Date() },
    });

    const session: AuthUser = {
      userId: existing.user.id,
      email: existing.user.email,
      name: existing.user.name,
      role: existing.user.role as UserRole,
      tenantId: existing.user.tenantId,
    };

    const accessToken = await this.jwtService.signAsync(session);
    const newRefresh = crypto.randomBytes(32).toString("hex");
    await this.prisma.refreshToken.create({
      data: {
        userId: existing.user.id,
        tokenHash: this.hashToken(newRefresh),
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      },
    });

    return { user: session, accessToken, refreshToken: newRefresh };
  }

  assertTenantAccess(user: AuthUser, targetTenantId: string): void {
    if (user.role !== "SUPER_ADMIN" && user.tenantId !== targetTenantId) {
      throw new ForbiddenException("Cross-tenant access denied");
    }
  }

  async recordAuditLog(params: {
    tenantId?: string | null;
    userId?: string | null;
    userEmail?: string | null;
    action: string;
    entityType: string;
    entityId?: string | null;
    details?: Record<string, unknown>;
  }): Promise<void> {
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
}
