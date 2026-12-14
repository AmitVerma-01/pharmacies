export type UserRole = "SUPER_ADMIN" | "PHARMACY_OWNER" | "PHARMACY_MANAGER" | "INVENTORY_OPERATOR";
export interface AuthUser {
    userId: string;
    email: string;
    name: string;
    role: UserRole;
    tenantId: string | null;
}
export declare const ROLES_KEY = "roles";
export declare const Roles: (...roles: UserRole[]) => import("@nestjs/common").CustomDecorator<string>;
