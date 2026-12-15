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

  it("rejects invalid company policy values", () => {
    const result = companySettingsSchema.safeParse({
      ...defaultCompanySettings,
      policies: { ...defaultCompanySettings.policies, annualLeaveDays: 61, workWeek: [] }
    });

    expect(result.success).toBe(false);
  });
});
