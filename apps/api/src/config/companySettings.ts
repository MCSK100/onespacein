import { z } from "zod";

export const companySettingsSchema = z.object({
  version: z.literal(1),
  plan: z.enum(["starter", "growth", "enterprise"]),
  products: z.object({
    people: z.boolean(),
    operations: z.boolean(),
    learning: z.boolean(),
    collaboration: z.boolean(),
    growth: z.boolean(),
    insights: z.boolean()
  }).strict(),
  policies: z.object({
    annualLeaveDays: z.number().int().min(0).max(60),
    workWeek: z.array(z.enum(["mon", "tue", "wed", "thu", "fri", "sat", "sun"])).min(1),
    requireManagerApproval: z.boolean(),
    attendanceCheckIn: z.boolean()
  }).strict()
}).strict().superRefine((settings, context) => {
  if (settings.plan === "starter" && Object.entries(settings.products).some(([product, enabled]) => (
    enabled && product !== "people" && product !== "operations"
  ))) {
    context.addIssue({
      code: "custom",
      path: ["products"],
      message: "The Starter plan includes People and Operations products only"
    });
  }
});

export type CompanySettings = z.infer<typeof companySettingsSchema>;

export const defaultCompanySettings: CompanySettings = {
  version: 1,
  plan: "starter",
  products: {
    people: true,
    operations: true,
    learning: false,
    collaboration: false,
    growth: false,
    insights: false
  },
  policies: {
    annualLeaveDays: 20,
    workWeek: ["mon", "tue", "wed", "thu", "fri"],
    requireManagerApproval: true,
    attendanceCheckIn: true
  }
};
