import { describe, expect, it } from "vitest";
import { ForbiddenException } from "@nestjs/common";
import { PrismaService } from "../src/prisma/prisma.service";
import { AuthService } from "../src/auth/auth.service";
import { DisclosureService } from "../src/admin/disclosure.service";
import { validateAndMapRows } from "../src/admin/import-parser";
import { getStockFreshness } from "../src/common/time";

describe("UPFSDA Platform Core Tests", () => {
  it("validates bulk import rows: detects duplicates, negative qty, and invalid MRP", () => {
    const headers = [
      "Medicine Name",
      "Generic Name",
      "Manufacturer",
      "Strength",
      "Quantity",
      "MRP",
      "Selling Price",
    ];
    const rows = [
      {
        "Medicine Name": "Dolo 650",
        "Generic Name": "Paracetamol",
        Manufacturer: "Micro Labs",
        Strength: "650 mg",
        Quantity: 50,
        MRP: 33.76,
        "Selling Price": 32,
      },
      {
        // Duplicate
        "Medicine Name": "Dolo 650",
        "Generic Name": "Paracetamol",
        Manufacturer: "Micro Labs",
        Strength: "650 mg",
        Quantity: 10,
        MRP: 33.76,
        "Selling Price": 32,
      },
      {
        // Negative quantity + selling > MRP
        "Medicine Name": "Bad Med",
        "Generic Name": "Test",
        Manufacturer: "Test",
        Strength: "10 mg",
        Quantity: -5,
        MRP: 50,
        "Selling Price": 80,
      },
    ];

    const res = validateAndMapRows(headers, rows);
    expect(res.validRows.length).toBe(1);
    expect(res.errors.length).toBe(3);
    expect(res.errors[0].field).toBe("medicineName");
    expect(res.errors[1].field).toBe("quantity");
    expect(res.errors[2].field).toBe("sellingPrice");
  });

  it("enforces strict cross-tenant isolation in AuthService", () => {
    const authService = new AuthService(null as never, null as never);
    expect(() =>
      authService.assertTenantAccess(
        {
          userId: "u1",
          email: "rajesh@sharmamedical.in",
          name: "Rajesh",
          role: "PHARMACY_OWNER",
          tenantId: "tenant_sharma",
        },
        "tenant_arogya"
      )
    ).toThrow(ForbiddenException);

    // Super Admin can access any tenant
    expect(() =>
      authService.assertTenantAccess(
        {
          userId: "sa",
          email: "superadmin@kodeeslabs.com",
          name: "Super Admin",
          role: "SUPER_ADMIN",
          tenantId: null,
        },
        "tenant_arogya"
      )
    ).not.toThrow();
  });

  it("computes weekly stock freshness accurately", () => {
    const now = new Date();
    const twoDaysAgo = new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000);
    const tenDaysAgo = new Date(now.getTime() - 10 * 24 * 60 * 60 * 1000);

    expect(getStockFreshness(twoDaysAgo).status).toBe("CURRENT");
    expect(getStockFreshness(tenDaysAgo).status).toBe("OVERDUE");
    expect(getStockFreshness(null).status).toBe("NEVER_PUBLISHED");
  });

  it("evaluates disclosure readiness rules for Retail and Hospital pharmacies", async () => {
    const prisma = new PrismaService();
    await prisma.$connect();
    try {
      const disclosure = new DisclosureService(prisma);
      const retail = await disclosure.evaluateReadiness("pharm_sharma");
      expect(retail.readinessPercent).toBe(100);
      const hospitalRuleOnRetail = retail.items.find(
        (i) => i.ruleCode === "HOSPITAL_PTR_PTC_PUBLISHED"
      );
      expect(hospitalRuleOnRetail?.status).toBe("NOT_APPLICABLE");

      const hospital = await disclosure.evaluateReadiness("pharm_arogya");
      expect(hospital.readinessPercent).toBe(100);
      const hospitalRuleOnHospital = hospital.items.find(
        (i) => i.ruleCode === "HOSPITAL_PTR_PTC_PUBLISHED"
      );
      expect(hospitalRuleOnHospital?.status).toBe("COMPLETE");
    } finally {
      await prisma.$disconnect();
    }
  });
});
