import { z } from "zod";

export const defaultBranding = {
  name: "Workspace",
  tagline: "Learning hub",
  primaryColor: "#5B5CE2",
  logoUrl: "",
};

export const defaultLmsSettings = {
  welcomeMessage: "Courses, guided paths and certificates for the whole team — pick up where you left off.",
  passingScorePercent: 70,
  selfEnrollment: true,
  certificatesEnabled: true,
  gamificationEnabled: false,
  leaderboardEnabled: false,
};

const hexColor = z
  .string()
  .trim()
  .regex(/^#[0-9a-fA-F]{6}$/, "Primary color must be a 6-digit hex color");

const logoUrl = z
  .string()
  .trim()
  .max(2048)
  .refine((value) => value === "" || /^https?:\/\/\S+$/.test(value), "Logo URL must be an http(s) URL or empty");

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
  }).strict(),
  // Per-tenant branding + LMS experience. Defaults keep settings stored
  // before these sections existed valid.
  branding: z.object({
    name: z.string().trim().min(2).max(60).default(defaultBranding.name),
    tagline: z.string().trim().max(80).default(defaultBranding.tagline),
    primaryColor: hexColor.default(defaultBranding.primaryColor),
    logoUrl: logoUrl.default(defaultBranding.logoUrl),
  }).strict().default({ ...defaultBranding }),
  lms: z.object({
    welcomeMessage: z.string().trim().max(300).default(defaultLmsSettings.welcomeMessage),
    passingScorePercent: z.number().int().min(0).max(100).default(defaultLmsSettings.passingScorePercent),
    selfEnrollment: z.boolean().default(defaultLmsSettings.selfEnrollment),
    certificatesEnabled: z.boolean().default(defaultLmsSettings.certificatesEnabled),
    gamificationEnabled: z.boolean().default(defaultLmsSettings.gamificationEnabled),
    leaderboardEnabled: z.boolean().default(defaultLmsSettings.leaderboardEnabled),
  }).strict().default({ ...defaultLmsSettings }),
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
  },
  branding: { ...defaultBranding },
  lms: { ...defaultLmsSettings }
};
