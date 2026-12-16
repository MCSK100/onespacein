import { describe, expect, it } from "vitest";
import { companySettingsSchema, defaultCompanySettings } from "./companySettings.js";

describe("company settings validation", () => {
  it("accepts the default Starter workspace configuration", () => {
    expect(companySettingsSchema.safeParse(defaultCompanySettings).success).toBe(true);
  });

  it("rejects premium products on the Starter plan", () => {
    const result = companySettingsSchema.safeParse({
      ...defaultCompanySettings,
      products: { ...defaultCompanySettings.products, learning: true }
    });

    expect(result.success).toBe(false);
  });

  it("fills branding and LMS defaults for settings stored before those sections existed", () => {
    const legacy = {
      version: 1,
      plan: "starter",
      products: { people: true, operations: true, learning: false, collaboration: false, growth: false, insights: false },
      policies: { annualLeaveDays: 20, workWeek: ["mon"], requireManagerApproval: true, attendanceCheckIn: true },
    };
    const result = companySettingsSchema.safeParse(legacy);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.branding.primaryColor).toBe("#5B5CE2");
      expect(result.data.lms.passingScorePercent).toBe(70);
    }
  });

  it("rejects an invalid tenant primary color and non-http logo URL", () => {
    const badColor = companySettingsSchema.safeParse({
      ...defaultCompanySettings,
      branding: { ...defaultCompanySettings.branding, primaryColor: "blue" },
    });
    expect(badColor.success).toBe(false);

    const badLogo = companySettingsSchema.safeParse({
      ...defaultCompanySettings,
      branding: { ...defaultCompanySettings.branding, logoUrl: "javascript:alert(1)" },
    });
    expect(badLogo.success).toBe(false);
  });

  it("rejects invalid company policy values", () => {
    const result = companySettingsSchema.safeParse({
      ...defaultCompanySettings,
      policies: { ...defaultCompanySettings.policies, annualLeaveDays: 61, workWeek: [] }
    });

    expect(result.success).toBe(false);
  });
});
