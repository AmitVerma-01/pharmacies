import { SetMetadata } from "@nestjs/common";

export type UserRole =
  | "SUPER_ADMIN"
  | "PHARMACY_OWNER"
  | "PHARMACY_MANAGER"
  | "INVENTORY_OPERATOR";

export interface AuthUser {
  userId: string;
  email: string;
  name: string;
  role: UserRole;
  tenantId: string | null;
}

export const ROLES_KEY = "roles";
export const Roles = (...roles: UserRole[]) => SetMetadata(ROLES_KEY, roles);
