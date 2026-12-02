export declare const products: readonly [{
    readonly id: "people";
    readonly name: "People";
    readonly description: "Employee records, teams and organization structure";
    readonly routes: readonly ["employees", "departments", "teams", "organization-chart", "employee-onboarding"];
}, {
    readonly id: "operations";
    readonly name: "Operations";
    readonly description: "Attendance, leave, projects, tasks and service desk";
    readonly routes: readonly ["attendance", "leave", "timesheets", "projects", "boards", "tasks", "tickets"];
}, {
    readonly id: "learning";
    readonly name: "Learning";
    readonly description: "Courses, learning paths, assignments and certificates";
    readonly routes: readonly ["courses", "learning-paths", "assignments", "assessments", "certificates"];
}, {
    readonly id: "collaboration";
    readonly name: "Collaboration";
    readonly description: "Meetings, recordings, calendar and team discussions";
    readonly routes: readonly ["calendar", "meetings", "recordings", "discussions", "announcements"];
}, {
    readonly id: "growth";
    readonly name: "Growth";
    readonly description: "Skills, goals, levels and performance reviews";
    readonly routes: readonly ["skills", "levels", "goals", "reviews"];
}, {
    readonly id: "insights";
    readonly name: "Insights";
    readonly description: "Reports, analytics and workflow automations";
    readonly routes: readonly ["assistant", "automations", "reports", "analytics"];
}];
export type ProductId = (typeof products)[number]["id"];
export declare const plans: readonly [{
    readonly id: "starter";
    readonly name: "Starter";
    readonly price: "$0";
    readonly interval: "forever";
    readonly description: "A thoughtful start for small teams.";
    readonly features: readonly ["People and operations", "Core company policies", "Choose which tools to surface", "No payment during setup"];
}, {
    readonly id: "growth";
    readonly name: "Growth";
    readonly price: "$8";
    readonly interval: "per person / month";
    readonly description: "A connected workspace as you grow.";
    readonly features: readonly ["All six product areas", "Custom products and policies", "Multiple company workspaces", "No payment during setup"];
}, {
    readonly id: "enterprise";
    readonly name: "Enterprise";
    readonly price: "Let’s talk";
    readonly interval: "tailored to your team";
    readonly description: "A flexible workspace for complex organizations.";
    readonly features: readonly ["Everything in Growth", "Flexible company configuration", "Workspace-specific setup", "Discuss a tailored agreement"];
}];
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
export declare const defaultCompanySettings: CompanySettings;
export declare function productsForPlan(plan: PlanId, current?: CompanySettings["products"]): CompanySettings["products"];
export declare const companySettingsSchema: z.ZodObject<{
    version: z.ZodLiteral<1>;
    plan: z.ZodEnum<{
        growth: "growth";
        starter: "starter";
        enterprise: "enterprise";
    }>;
    products: z.ZodObject<{
        people: z.ZodBoolean;
        operations: z.ZodBoolean;
        learning: z.ZodBoolean;
        collaboration: z.ZodBoolean;
        growth: z.ZodBoolean;
        insights: z.ZodBoolean;
    }, z.core.$strip>;
    policies: z.ZodObject<{
        annualLeaveDays: z.ZodNumber;
        workWeek: z.ZodArray<z.ZodEnum<{
            mon: "mon";
            tue: "tue";
            wed: "wed";
            thu: "thu";
            fri: "fri";
            sat: "sat";
            sun: "sun";
        }>>;
        requireManagerApproval: z.ZodBoolean;
        attendanceCheckIn: z.ZodBoolean;
    }, z.core.$strip>;
}, z.core.$strip>;
export declare function parseCompanySettings(value: unknown): CompanySettings;
import { z } from "zod";
