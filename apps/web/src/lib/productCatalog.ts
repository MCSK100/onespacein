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
}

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
  })
});

export function parseCompanySettings(value: unknown): CompanySettings {
  return companySettingsSchema.parse(value);
}

import { z } from "zod";

