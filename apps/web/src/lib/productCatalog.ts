import { z } from "zod";

export const products = [
  { id: "people", name: "People", description: "Employee records, teams and organization structure", routes: ["employees", "departments", "teams", "organization-chart", "employee-onboarding"] },
  { id: "operations", name: "Operations", description: "Attendance, leave, projects, tasks and service desk", routes: ["attendance", "leave", "timesheets", "projects", "boards", "tasks", "tickets"] },
  { id: "learning", name: "Learning", description: "Courses, learning paths, assignments and certificates", routes: ["courses", "learning-paths", "assignments", "assessments", "certificates"] },
  { id: "collaboration", name: "Collaboration", description: "Meetings, recordings, calendar and team discussions", routes: ["calendar", "meetings", "recordings", "discussions", "announcements"] },
  { id: "growth", name: "Growth", description: "Skills, goals, levels and performance reviews", routes: ["skills", "levels", "goals", "reviews"] },
  { id: "insights", name: "Insights", description: "Reports, analytics and workflow automations", routes: ["assistant", "automations", "reports", "analytics"] }
] as const;

export type ProductId = (typeof products)[number]["id"];

export const plans = [
  { id: "starter", name: "Starter", price: "$0", interval: "forever", description: "A thoughtful start for small teams.", features: ["People and operations", "Core company policies", "Choose which tools to surface", "No payment during setup"] },
  { id: "growth", name: "Growth", price: "$8", interval: "per person / month", description: "A connected workspace as you grow.", features: ["All six product areas", "Custom products and policies", "Multiple company workspaces", "No payment during setup"] },
  { id: "enterprise", name: "Enterprise", price: "Let’s talk", interval: "tailored to your team", description: "A flexible workspace for complex organizations.", features: ["Everything in Growth", "Flexible company configuration", "Workspace-specific setup", "Discuss a tailored agreement"] }
] as const;

export type PlanId = (typeof plans)[number]["id"];

export interface CompanySettings {
  version: 1;
  plan: PlanId;
  products: Record<ProductId, boolean>;
  policies: {
    annualLeaveDays: number;
    workWeek: string[];
    requireManagerApproval: boolean;
    attendanceCheckIn: boolean;
  };
  branding: {
    name: string;
    tagline: string;
    primaryColor: string;
    logoUrl: string;
  };
  lms: {
    welcomeMessage: string;
    passingScorePercent: number;
    selfEnrollment: boolean;
    certificatesEnabled: boolean;
    gamificationEnabled: boolean;
    leaderboardEnabled: boolean;
  };
}

export const defaultBranding: CompanySettings["branding"] = {
  name: "Workspace",
  tagline: "Learning hub",
  primaryColor: "#5B5CE2",
  logoUrl: "",
};

export const defaultLmsSettings: CompanySettings["lms"] = {
  welcomeMessage: "Courses, guided paths and certificates for the whole team — pick up where you left off.",
  passingScorePercent: 70,
  selfEnrollment: true,
  certificatesEnabled: true,
  gamificationEnabled: false,
  leaderboardEnabled: false,
};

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

export function productsForPlan(plan: PlanId, current?: CompanySettings["products"]): CompanySettings["products"] {
  const isStarter = plan === "starter";
  return {
    people: true,
    operations: true,
    learning: isStarter ? false : current?.learning ?? true,
    collaboration: isStarter ? false : current?.collaboration ?? true,
    growth: isStarter ? false : current?.growth ?? true,
    insights: isStarter ? false : current?.insights ?? true
  };
}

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
  }),
  policies: z.object({
    annualLeaveDays: z.number().int().min(0).max(60),
    workWeek: z.array(z.enum(["mon", "tue", "wed", "thu", "fri", "sat", "sun"])).min(1),
    requireManagerApproval: z.boolean(),
    attendanceCheckIn: z.boolean()
  }),
  branding: z.object({
    name: z.string().trim().min(2).max(60).default(defaultBranding.name),
    tagline: z.string().trim().max(80).default(defaultBranding.tagline),
    primaryColor: hexColor.default(defaultBranding.primaryColor),
    logoUrl: logoUrl.default(defaultBranding.logoUrl),
  }).default({ ...defaultBranding }),
  lms: z.object({
    welcomeMessage: z.string().trim().max(300).default(defaultLmsSettings.welcomeMessage),
    passingScorePercent: z.number().int().min(0).max(100).default(defaultLmsSettings.passingScorePercent),
    selfEnrollment: z.boolean().default(defaultLmsSettings.selfEnrollment),
    certificatesEnabled: z.boolean().default(defaultLmsSettings.certificatesEnabled),
    gamificationEnabled: z.boolean().default(defaultLmsSettings.gamificationEnabled),
    leaderboardEnabled: z.boolean().default(defaultLmsSettings.leaderboardEnabled),
  }).default({ ...defaultLmsSettings }),
});

export function parseCompanySettings(value: unknown): CompanySettings {
  return companySettingsSchema.parse(value);
}

