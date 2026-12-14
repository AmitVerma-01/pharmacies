import { PrismaService } from "../prisma/prisma.service";
export type ChecklistStatus = "COMPLETE" | "MISSING_INFORMATION" | "UPDATE_REQUIRED" | "NOT_APPLICABLE" | "VERIFICATION_REQUIRED";
export interface ChecklistItemResult {
    ruleCode: string;
    title: string;
    titleHi: string;
    description: string;
    appliesTo: string;
    isRequired: boolean;
    status: ChecklistStatus;
    detail: string;
}
export declare class DisclosureService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    evaluateReadiness(pharmacyId: string): Promise<{
        pharmacyId: string;
        pharmacyName: string;
        pharmacyType: string;
        evaluatedAt: string;
        completeCount: number;
        applicableCount: number;
        readinessPercent: number;
        disclaimer: string;
        disclaimerHi: string;
        items: ChecklistItemResult[];
    }>;
}
