import "dotenv/config";
import express, { type Response } from "express";
import cors from "cors";
import helmet from "helmet";
import pinoHttp from "pino-http";
import { env } from "./config/env.js";
import { companySettingsSchema, defaultCompanySettings } from "./config/companySettings.js";
import { authenticate, type AuthenticatedRequest } from "./middleware/auth.js";
import {
  createUserClient,
  fetchRoleKeys,
  organizationContext,
  requireOrganizationAdmin,
  requireOrganizationPolicy,
  requireOrganizationProduct,
  requireOrganizationRoles,
  supabaseAdmin
} from "./middleware/organization.js";
import { rateLimit } from "./middleware/rateLimit.js";
import { z } from "zod";
import { createHash, randomBytes } from "node:crypto";

const app = express();
app.use(helmet());
app.use(
  cors({
    origin(origin, callback) {
      if (!origin || origin === env.FRONTEND_URL) {
        callback(null, true);
        return;
      }
      // Vite picks the next free port when 5173 is taken during local development.
      if (env.NODE_ENV === "development" && /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) {
        callback(null, true);
        return;
      }
      callback(null, false);
    },
    credentials: true
  })
);
app.use(express.json({ limit: "1mb" }));
// Never write bearer tokens (or cookies) to logs.
app.use(pinoHttp({
  redact: ["req.headers.authorization", "req.headers.cookie", "res.headers['set-cookie']"],
  serializers: {
    req: (req: { method: string; url: string }) => ({ method: req.method, url: req.url }),
  },
}));

const PRIVILEGED_ROLES = ["ADMIN", "MANAGER"];

function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

function initialsOf(name: string) {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]?.toUpperCase()).join("") || "?";
}

/**
 * Privileged roles may act for any employee; other members may only act for
 * their own linked employee record (user_id match or email match).
 * Sends the error response itself and returns false when access is denied.
 */
async function requireEmployeeAccess(req: AuthenticatedRequest, res: Response, employeeId: string): Promise<boolean> {
  const { data: employee, error } = await supabaseAdmin
    .from("employees")
    .select("id,user_id,email")
    .eq("id", employeeId)
    .eq("organization_id", req.organizationId)
    .maybeSingle();
  if (error || !employee) {
    res.status(404).json({ success: false, error: { code: "EMPLOYEE_NOT_FOUND", message: "Employee not found in this organization" } });
    return false;
  }
  const roles = await fetchRoleKeys(req.organizationId, req.auth?.userId);
  const privileged = roles.some((role) => PRIVILEGED_ROLES.includes(role));
  const own = employee.user_id === req.auth?.userId
    || (employee.email && req.auth?.email && employee.email.toLowerCase() === req.auth.email.toLowerCase());
  if (!privileged && !own) {
    res.status(403).json({ success: false, error: { code: "EMPLOYEE_ACCESS_DENIED", message: "You can only do this for your own employee record" } });
    return false;
  }
  return true;
}

app.get("/api/v1/health", (_req, res) => {
  res.json({ success: true, data: { status: "ok", service: "workspace-api" } });
});

app.get("/api/v1/me", authenticate, (req: AuthenticatedRequest, res) => {
  res.json({ success: true, data: { userId: req.auth?.userId, email: req.auth?.email } });
});

app.get("/api/v1/organizations", authenticate, async (req: AuthenticatedRequest, res) => {
  const { data, error } = await supabaseAdmin
    .from("organization_members")
    .select("organization_id, organizations(id,name,slug,logo_url,status)")
    .eq("user_id", req.auth?.userId)
    .eq("status", "active")
    .is("deleted_at", null);

  if (error) {
    res.status(500).json({ success: false, error: { code: "QUERY_FAILED", message: "Could not load organizations" } });
    return;
  }
  res.json({ success: true, data });
});

app.get("/api/v1/organizations/settings", authenticate, organizationContext, async (req: AuthenticatedRequest, res) => {
  const { data, error } = await supabaseAdmin
    .from("organization_settings")
    .select("settings")
    .eq("organization_id", req.organizationId)
    .maybeSingle();

  if (error) {
    res.status(500).json({ success: false, error: { code: "SETTINGS_QUERY_FAILED", message: "Could not load company settings" } });
    return;
  }
  if (!data) {
    res.status(404).json({ success: false, error: { code: "SETTINGS_NOT_FOUND", message: "Company settings have not been initialized" } });
    return;
  }
  res.json({ success: true, data });
});

app.patch("/api/v1/organizations/settings", authenticate, organizationContext, requireOrganizationAdmin, async (req: AuthenticatedRequest, res) => {
  const parsed = companySettingsSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(422).json({ success: false, error: { code: "VALIDATION_ERROR", message: "Invalid company settings", fields: parsed.error.flatten().fieldErrors } });
    return;
  }

  const { data, error } = await supabaseAdmin
    .from("organization_settings")
    .update({ settings: parsed.data, updated_at: new Date().toISOString() })
    .eq("organization_id", req.organizationId)
    .select("settings")
    .maybeSingle();

  if (error) {
    res.status(500).json({ success: false, error: { code: "SETTINGS_UPDATE_FAILED", message: "Could not save company settings" } });
    return;
  }
  if (!data) {
    res.status(404).json({ success: false, error: { code: "SETTINGS_NOT_FOUND", message: "Company settings have not been initialized" } });
    return;
  }
  res.json({ success: true, data });
});

app.post("/api/v1/organizations", authenticate, rateLimit({ limit: 10, windowMs: 10 * 60 * 1000, keyPrefix: "org-create" }), async (req: AuthenticatedRequest, res) => {
  const schema = z.object({
    name: z.string().trim().min(2).max(100),
    slug: z.string().trim().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).max(80),
    settings: companySettingsSchema.optional()
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(422).json({ success: false, error: { code: "VALIDATION_ERROR", message: "Invalid organization details", fields: parsed.error.flatten().fieldErrors } });
    return;
  }

  const token = req.headers.authorization?.replace(/^Bearer\s+/i, "") ?? "";
  const { data, error } = await createUserClient(token).rpc("register_organization", {
    p_name: parsed.data.name,
    p_slug: parsed.data.slug,
    p_settings: parsed.data.settings ?? defaultCompanySettings
  });

  if (error) {
    res.status(409).json({ success: false, error: { code: "ORGANIZATION_CREATE_FAILED", message: "Could not create organization. Check that the workspace address is available." } });
    return;
  }
  res.status(201).json({ success: true, data: { id: data } });
});

app.get("/api/v1/employees", authenticate, organizationContext, requireOrganizationProduct("people"), async (req: AuthenticatedRequest, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const pageSize = Math.min(100, Math.max(1, Number(req.query.pageSize) || 25));
  const search = typeof req.query.search === "string" ? req.query.search.trim() : "";

  let query = supabaseAdmin
    .from("employees")
    .select("id,name,email,employee_code,employment_status,employment_type,department_id,designation_id,joining_date", { count: "exact" })
    .eq("organization_id", req.organizationId)
    .is("deleted_at", null)
    .order("name")
    .range((page - 1) * pageSize, page * pageSize - 1);

  // Strip PostgREST filter metacharacters so user input cannot alter the or() filter syntax.
  const safeSearch = search.replace(/[%_,()*"\\]/g, "").trim();
  if (safeSearch) query = query.or(`name.ilike.%${safeSearch}%,email.ilike.%${safeSearch}%,employee_code.ilike.%${safeSearch}%`);

  const { data, count, error } = await query;
  if (error) {
    res.status(500).json({ success: false, error: { code: "QUERY_FAILED", message: "Could not load employees" } });
    return;
  }
  res.json({ success: true, data, meta: { page, pageSize, total: count ?? 0 } });
});

app.post("/api/v1/employees", authenticate, organizationContext, requireOrganizationProduct("people"), requireOrganizationRoles("ADMIN", "MANAGER"), async (req: AuthenticatedRequest, res) => {
  const schema = z.object({
    name: z.string().trim().min(2).max(100),
    email: z.string().email().optional(),
    employeeCode: z.string().trim().min(1).max(40),
    departmentId: z.string().uuid().optional(),
    designationId: z.string().uuid().optional(),
    reportingManagerId: z.string().uuid().optional(),
    employmentType: z.enum(["full_time", "part_time", "contract", "intern"]).default("full_time")
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(422).json({ success: false, error: { code: "VALIDATION_ERROR", message: "Invalid employee details", fields: parsed.error.flatten().fieldErrors } });
    return;
  }

  const { data, error } = await supabaseAdmin.from("employees").insert({
    organization_id: req.organizationId,
    name: parsed.data.name,
    email: parsed.data.email,
    employee_code: parsed.data.employeeCode,
    department_id: parsed.data.departmentId,
    designation_id: parsed.data.designationId,
    reporting_manager_id: parsed.data.reportingManagerId,
    employment_type: parsed.data.employmentType
  }).select("id").single();

  if (error) {
    res.status(409).json({ success: false, error: { code: "EMPLOYEE_CREATE_FAILED", message: error.message } });
    return;
  }
  res.status(201).json({ success: true, data });
});

app.get("/api/v1/departments", authenticate, organizationContext, requireOrganizationProduct("people"), async (req: AuthenticatedRequest, res) => {
  const { data, error } = await supabaseAdmin
    .from("departments")
    .select("id,name,description")
    .eq("organization_id", req.organizationId)
    .is("deleted_at", null)
    .order("name");
  if (error) {
    res.status(500).json({ success: false, error: { code: "QUERY_FAILED", message: "Could not load departments" } });
    return;
  }
  res.json({ success: true, data });
});

app.post("/api/v1/departments", authenticate, organizationContext, requireOrganizationProduct("people"), requireOrganizationRoles("ADMIN", "MANAGER"), async (req: AuthenticatedRequest, res) => {
  const schema = z.object({ name: z.string().trim().min(2).max(100), description: z.string().trim().max(1000).optional() });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(422).json({ success: false, error: { code: "VALIDATION_ERROR", message: "Invalid department", fields: parsed.error.flatten().fieldErrors } });
    return;
  }
  const { data, error } = await supabaseAdmin.from("departments").insert({ organization_id: req.organizationId, ...parsed.data }).select("id,name").single();
  if (error) {
    res.status(409).json({ success: false, error: { code: "DEPARTMENT_CREATE_FAILED", message: error.message } });
    return;
  }
  res.status(201).json({ success: true, data });
});

app.get("/api/v1/projects", authenticate, organizationContext, requireOrganizationProduct("operations"), async (req: AuthenticatedRequest, res) => {
  const { data, error } = await supabaseAdmin
    .from("projects")
    .select("id,name,description,status,start_date,due_date")
    .eq("organization_id", req.organizationId)
    .is("deleted_at", null)
    .order("created_at", { ascending: false });
  if (error) {
    res.status(500).json({ success: false, error: { code: "QUERY_FAILED", message: "Could not load projects" } });
    return;
  }
  res.json({ success: true, data });
});

app.post("/api/v1/projects", authenticate, organizationContext, requireOrganizationProduct("operations"), requireOrganizationRoles("ADMIN", "MANAGER"), async (req: AuthenticatedRequest, res) => {
  const schema = z.object({
    name: z.string().trim().min(2).max(150),
    description: z.string().trim().max(5000).optional(),
    status: z.enum(["planned", "active", "on_hold", "completed", "cancelled"]).default("planned"),
    startDate: z.string().date().optional(),
    dueDate: z.string().date().optional()
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(422).json({ success: false, error: { code: "VALIDATION_ERROR", message: "Invalid project", fields: parsed.error.flatten().fieldErrors } });
    return;
  }
  const { data, error } = await supabaseAdmin.from("projects").insert({
    organization_id: req.organizationId,
    name: parsed.data.name,
    description: parsed.data.description,
    status: parsed.data.status,
    start_date: parsed.data.startDate,
    due_date: parsed.data.dueDate
  }).select("id,name,status").single();
  if (error) {
    res.status(409).json({ success: false, error: { code: "PROJECT_CREATE_FAILED", message: error.message } });
    return;
  }
  res.status(201).json({ success: true, data });
});

app.get("/api/v1/tasks", authenticate, organizationContext, requireOrganizationProduct("operations"), async (req: AuthenticatedRequest, res) => {
  const { data, error } = await supabaseAdmin
    .from("tasks")
    .select("id,title,description,status,priority,due_date,project_id")
    .eq("organization_id", req.organizationId)
    .is("deleted_at", null)
    .order("created_at", { ascending: false });
  if (error) {
    res.status(500).json({ success: false, error: { code: "QUERY_FAILED", message: "Could not load tasks" } });
    return;
  }
  res.json({ success: true, data });
});

app.post("/api/v1/tasks", authenticate, organizationContext, requireOrganizationProduct("operations"), requireOrganizationRoles("ADMIN", "MANAGER"), async (req: AuthenticatedRequest, res) => {
  const schema = z.object({
    title: z.string().trim().min(2).max(200),
    description: z.string().trim().max(5000).optional(),
    projectId: z.string().uuid().optional(),
    priority: z.enum(["low", "medium", "high", "urgent"]).default("medium"),
    dueDate: z.string().datetime().optional()
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(422).json({ success: false, error: { code: "VALIDATION_ERROR", message: "Invalid task", fields: parsed.error.flatten().fieldErrors } });
    return;
  }
  const { data, error } = await supabaseAdmin.from("tasks").insert({
    organization_id: req.organizationId,
    title: parsed.data.title,
    description: parsed.data.description,
    project_id: parsed.data.projectId,
    priority: parsed.data.priority,
    due_date: parsed.data.dueDate
  }).select("id,title,status,priority").single();
  if (error) {
    res.status(409).json({ success: false, error: { code: "TASK_CREATE_FAILED", message: error.message } });
    return;
  }
  res.status(201).json({ success: true, data });
});

app.post("/api/v1/attendance/check-in", authenticate, organizationContext, requireOrganizationProduct("operations"), requireOrganizationPolicy("attendanceCheckIn"), async (req: AuthenticatedRequest, res) => {
  const schema = z.object({ employeeId: z.string().uuid(), latitude: z.number().optional(), longitude: z.number().optional(), workDate: z.string().date().optional() });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(422).json({ success: false, error: { code: "VALIDATION_ERROR", message: "Invalid attendance request", fields: parsed.error.flatten().fieldErrors } });
    return;
  }
  const workDate = parsed.data.workDate ?? new Date().toISOString().slice(0, 10);
  if (!(await requireEmployeeAccess(req, res, parsed.data.employeeId))) return;
  const { data, error } = await supabaseAdmin.from("attendance_records").upsert({
    organization_id: req.organizationId,
    employee_id: parsed.data.employeeId,
    work_date: workDate,
    check_in_at: new Date().toISOString(),
    check_in_latitude: parsed.data.latitude,
    check_in_longitude: parsed.data.longitude,
    status: "present"
  }, { onConflict: "organization_id,employee_id,work_date" }).select("id,check_in_at").single();
  if (error) {
    res.status(409).json({ success: false, error: { code: "ATTENDANCE_CHECK_IN_FAILED", message: error.message } });
    return;
  }
  res.status(201).json({ success: true, data });
});

app.post("/api/v1/attendance/check-out", authenticate, organizationContext, requireOrganizationProduct("operations"), requireOrganizationPolicy("attendanceCheckIn"), async (req: AuthenticatedRequest, res) => {
  const schema = z.object({ employeeId: z.string().uuid(), workDate: z.string().date().optional() });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(422).json({ success: false, error: { code: "VALIDATION_ERROR", message: "Invalid attendance request", fields: parsed.error.flatten().fieldErrors } });
    return;
  }
  const workDate = parsed.data.workDate ?? new Date().toISOString().slice(0, 10);
  if (!(await requireEmployeeAccess(req, res, parsed.data.employeeId))) return;
  const { data, error } = await supabaseAdmin
    .from("attendance_records")
    .update({ check_out_at: new Date().toISOString(), updated_at: new Date().toISOString() })
    .eq("organization_id", req.organizationId)
    .eq("employee_id", parsed.data.employeeId)
    .eq("work_date", workDate)
    .not("check_in_at", "is", null)
    .is("check_out_at", null)
    .select("id,check_in_at,check_out_at")
    .maybeSingle();
  if (error || !data) {
    res.status(409).json({ success: false, error: { code: "ATTENDANCE_CHECK_OUT_FAILED", message: "No open attendance session found" } });
    return;
  }
  res.json({ success: true, data });
});

app.post("/api/v1/leave/requests", authenticate, organizationContext, requireOrganizationProduct("operations"), async (req: AuthenticatedRequest, res) => {
  const schema = z.object({
    employeeId: z.string().uuid(),
    leaveTypeId: z.string().uuid(),
    startDate: z.string().date(),
    endDate: z.string().date(),
    reason: z.string().trim().max(2000).optional()
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(422).json({ success: false, error: { code: "VALIDATION_ERROR", message: "Invalid leave request", fields: parsed.error.flatten().fieldErrors } });
    return;
  }
  if (parsed.data.endDate < parsed.data.startDate) {
    res.status(422).json({ success: false, error: { code: "INVALID_DATE_RANGE", message: "End date cannot precede start date" } });
    return;
  }
  if (!(await requireEmployeeAccess(req, res, parsed.data.employeeId))) return;
  const { data, error } = await supabaseAdmin.from("leave_requests").insert({
    organization_id: req.organizationId,
    employee_id: parsed.data.employeeId,
    leave_type_id: parsed.data.leaveTypeId,
    start_date: parsed.data.startDate,
    end_date: parsed.data.endDate,
    reason: parsed.data.reason,
    status: req.companyPolicies?.requireManagerApproval ? "pending" : "approved"
  }).select("id,status").single();
  if (error) {
    res.status(409).json({ success: false, error: { code: "LEAVE_REQUEST_FAILED", message: error.message } });
    return;
  }
  res.status(201).json({ success: true, data });
});

app.get("/api/v1/tickets", authenticate, organizationContext, requireOrganizationProduct("operations"), async (req: AuthenticatedRequest, res) => {
  const { data, error } = await supabaseAdmin
    .from("tickets")
    .select("id,title,description,status,priority,requester_employee_id,assignee_employee_id,created_at")
    .eq("organization_id", req.organizationId)
    .is("deleted_at", null)
    .order("created_at", { ascending: false });
  if (error) {
    res.status(500).json({ success: false, error: { code: "QUERY_FAILED", message: "Could not load tickets" } });
    return;
  }
  res.json({ success: true, data });
});

app.post("/api/v1/tickets", authenticate, organizationContext, requireOrganizationProduct("operations"), async (req: AuthenticatedRequest, res) => {
  const schema = z.object({
    title: z.string().trim().min(2).max(200),
    description: z.string().trim().max(5000).optional(),
    requesterEmployeeId: z.string().uuid(),
    assigneeEmployeeId: z.string().uuid().optional(),
    priority: z.enum(["low", "medium", "high", "urgent"]).default("medium")
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(422).json({ success: false, error: { code: "VALIDATION_ERROR", message: "Invalid ticket", fields: parsed.error.flatten().fieldErrors } });
    return;
  }
  if (!(await requireEmployeeAccess(req, res, parsed.data.requesterEmployeeId))) return;
  const { data, error } = await supabaseAdmin.from("tickets").insert({
    organization_id: req.organizationId,
    title: parsed.data.title,
    description: parsed.data.description,
    requester_employee_id: parsed.data.requesterEmployeeId,
    assignee_employee_id: parsed.data.assigneeEmployeeId,
    priority: parsed.data.priority
  }).select("id,title,status,priority").single();
  if (error) {
    res.status(409).json({ success: false, error: { code: "TICKET_CREATE_FAILED", message: error.message } });
    return;
  }
  res.status(201).json({ success: true, data });
});

app.get("/api/v1/courses", authenticate, organizationContext, requireOrganizationProduct("learning"), async (req: AuthenticatedRequest, res) => {
  const { data, error } = await supabaseAdmin
    .from("courses")
    .select("id,title,description,category,status")
    .eq("organization_id", req.organizationId)
    .is("deleted_at", null)
    .order("title");
  if (error) {
    res.status(500).json({ success: false, error: { code: "QUERY_FAILED", message: "Could not load courses" } });
    return;
  }
  res.json({ success: true, data });
});

app.post("/api/v1/courses", authenticate, organizationContext, requireOrganizationProduct("learning"), requireOrganizationRoles("ADMIN", "MANAGER"), async (req: AuthenticatedRequest, res) => {
  const schema = z.object({
    title: z.string().trim().min(2).max(200),
    description: z.string().trim().max(5000).optional(),
    category: z.string().trim().max(80).optional(),
    status: z.enum(["draft", "published", "archived"]).default("draft")
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(422).json({ success: false, error: { code: "VALIDATION_ERROR", message: "Invalid course", fields: parsed.error.flatten().fieldErrors } });
    return;
  }
  const { data, error } = await supabaseAdmin.from("courses").insert({
    organization_id: req.organizationId,
    ...parsed.data
  }).select("id,title,status").single();
  if (error) {
    res.status(409).json({ success: false, error: { code: "COURSE_CREATE_FAILED", message: error.message } });
    return;
  }
  res.status(201).json({ success: true, data });
});

app.post("/api/v1/courses/enrollments", authenticate, organizationContext, requireOrganizationProduct("learning"), async (req: AuthenticatedRequest, res) => {
  const schema = z.object({ courseId: z.string().uuid(), employeeId: z.string().uuid(), dueAt: z.string().datetime().optional() });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(422).json({ success: false, error: { code: "VALIDATION_ERROR", message: "Invalid enrollment", fields: parsed.error.flatten().fieldErrors } });
    return;
  }
  if (!(await requireEmployeeAccess(req, res, parsed.data.employeeId))) return;
  const { data: course, error: courseError } = await supabaseAdmin
    .from("courses")
    .select("id")
    .eq("id", parsed.data.courseId)
    .eq("organization_id", req.organizationId)
    .is("deleted_at", null)
    .maybeSingle();
  if (courseError || !course) {
    res.status(404).json({ success: false, error: { code: "COURSE_NOT_FOUND", message: "Course not found in this organization" } });
    return;
  }
  const { data, error } = await supabaseAdmin.from("course_enrollments").insert({
    organization_id: req.organizationId,
    course_id: parsed.data.courseId,
    employee_id: parsed.data.employeeId,
    due_at: parsed.data.dueAt
  }).select("id,status").single();
  if (error) {
    res.status(409).json({ success: false, error: { code: "COURSE_ENROLLMENT_FAILED", message: error.message } });
    return;
  }
  res.status(201).json({ success: true, data });
});

// ─── Members & invitations ──────────────────────────────────────────────────

app.get("/api/v1/organizations/members", authenticate, organizationContext, async (req: AuthenticatedRequest, res) => {
  const { data: members, error } = await supabaseAdmin
    .from("organization_members")
    .select("id,user_id,status,joined_at")
    .eq("organization_id", req.organizationId)
    .is("deleted_at", null)
    .order("joined_at", { ascending: true });
  if (error) {
    res.status(500).json({ success: false, error: { code: "QUERY_FAILED", message: "Could not load members" } });
    return;
  }
  const userIds = (members ?? []).map((m) => m.user_id);
  const [{ data: users }, { data: assignments }] = await Promise.all([
    userIds.length ? supabaseAdmin.from("users").select("id,email,name").in("id", userIds) : Promise.resolve({ data: [] as Array<{ id: string; email: string; name: string | null }> }),
    supabaseAdmin.from("user_roles").select("user_id,role_id").eq("organization_id", req.organizationId),
  ]);
  const roleIds = [...new Set((assignments ?? []).map((a) => a.role_id))];
  const { data: roles } = roleIds.length
    ? await supabaseAdmin.from("roles").select("id,key,name").in("id", roleIds)
    : { data: [] as Array<{ id: string; key: string; name: string }> };
  const userById = new Map((users ?? []).map((u) => [u.id, u]));
  const roleKeyById = new Map((roles ?? []).map((r) => [r.id, r.key]));
  const rolesByUser = new Map<string, string[]>();
  for (const assignment of assignments ?? []) {
    const list = rolesByUser.get(assignment.user_id) ?? [];
    const key = roleKeyById.get(assignment.role_id);
    if (key) list.push(key);
    rolesByUser.set(assignment.user_id, list);
  }
  res.json({
    success: true,
    data: (members ?? []).map((m) => ({
      id: m.id,
      userId: m.user_id,
      email: userById.get(m.user_id)?.email ?? null,
      name: userById.get(m.user_id)?.name ?? null,
      status: m.status,
      joinedAt: m.joined_at,
      roles: rolesByUser.get(m.user_id) ?? [],
    })),
  });
});

app.get("/api/v1/organizations/invitations", authenticate, organizationContext, requireOrganizationAdmin, async (req: AuthenticatedRequest, res) => {
  const { data, error } = await supabaseAdmin
    .from("invitations")
    .select("id,email,status,expires_at,created_at,accepted_at")
    .eq("organization_id", req.organizationId)
    .order("created_at", { ascending: false })
    .limit(100);
  if (error) {
    res.status(500).json({ success: false, error: { code: "QUERY_FAILED", message: "Could not load invitations" } });
    return;
  }
  res.json({ success: true, data });
});

app.post(
  "/api/v1/organizations/invitations",
  authenticate,
  organizationContext,
  requireOrganizationAdmin,
  rateLimit({ limit: 20, windowMs: 10 * 60 * 1000, keyPrefix: "invite-create" }),
  async (req: AuthenticatedRequest, res) => {
    const schema = z.object({
      email: z.string().trim().email().max(254),
      roleKey: z.enum(["ADMIN", "MANAGER", "EMPLOYEE"]).default("EMPLOYEE"),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(422).json({ success: false, error: { code: "VALIDATION_ERROR", message: "Invalid invitation", fields: parsed.error.flatten().fieldErrors } });
      return;
    }
    const email = parsed.data.email.toLowerCase();
    const { data: role, error: roleError } = await supabaseAdmin
      .from("roles")
      .select("id")
      .eq("organization_id", req.organizationId)
      .eq("key", parsed.data.roleKey)
      .maybeSingle();
    if (roleError || !role) {
      res.status(404).json({ success: false, error: { code: "ROLE_NOT_FOUND", message: `Role ${parsed.data.roleKey} does not exist in this organization` } });
      return;
    }
    // Supersede any previous pending invite for the same email.
    await supabaseAdmin
      .from("invitations")
      .update({ status: "revoked" })
      .eq("organization_id", req.organizationId)
      .eq("email", email)
      .eq("status", "pending");

    const token = randomBytes(32).toString("base64url");
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
    const { data, error } = await supabaseAdmin.from("invitations").insert({
      organization_id: req.organizationId,
      email,
      role_id: role.id,
      invited_by: req.auth?.userId,
      token_hash: hashToken(token),
      expires_at: expiresAt,
    }).select("id").single();
    if (error || !data) {
      res.status(500).json({ success: false, error: { code: "INVITE_CREATE_FAILED", message: "Could not create invitation" } });
      return;
    }
    await supabaseAdmin.from("audit_logs").insert({
      organization_id: req.organizationId,
      actor_user_id: req.auth?.userId,
      action: "member.invited",
      entity_type: "invitation",
      entity_id: data.id,
      metadata: { email, roleKey: parsed.data.roleKey },
    });
    // The raw token is returned once; only its hash is stored.
    res.status(201).json({ success: true, data: { id: data.id, email, token, expiresAt } });
  }
);

app.post(
  "/api/v1/invitations/accept",
  authenticate,
  rateLimit({ limit: 10, windowMs: 10 * 60 * 1000, keyPrefix: "invite-accept" }),
  async (req: AuthenticatedRequest, res) => {
    const schema = z.object({ token: z.string().trim().min(20).max(200) });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(422).json({ success: false, error: { code: "VALIDATION_ERROR", message: "Invalid invitation token" } });
      return;
    }
    const { data: invitation, error } = await supabaseAdmin
      .from("invitations")
      .select("id,organization_id,email,role_id,status,expires_at")
      .eq("token_hash", hashToken(parsed.data.token))
      .maybeSingle();
    if (error || !invitation || invitation.status !== "pending") {
      res.status(404).json({ success: false, error: { code: "INVITE_NOT_FOUND", message: "Invitation not found or already used" } });
      return;
    }
    if (new Date(invitation.expires_at).getTime() < Date.now()) {
      res.status(410).json({ success: false, error: { code: "INVITE_EXPIRED", message: "This invitation has expired. Ask an admin for a new one." } });
      return;
    }
    if (!req.auth?.email || invitation.email.toLowerCase() !== req.auth.email.toLowerCase()) {
      res.status(403).json({ success: false, error: { code: "EMAIL_MISMATCH", message: "Sign in with the email this invitation was sent to" } });
      return;
    }
    // Claim the invite atomically so it cannot be redeemed twice.
    const { data: claimed, error: claimError } = await supabaseAdmin
      .from("invitations")
      .update({ status: "accepted", accepted_at: new Date().toISOString() })
      .eq("id", invitation.id)
      .eq("status", "pending")
      .select("id");
    if (claimError || !claimed || claimed.length === 0) {
      res.status(409).json({ success: false, error: { code: "INVITE_ALREADY_USED", message: "This invitation has already been used" } });
      return;
    }
    const userId = req.auth.userId;
    await supabaseAdmin.from("users").upsert(
      { id: userId, email: req.auth.email },
      { onConflict: "id" }
    );
    const { error: memberError } = await supabaseAdmin.from("organization_members").upsert(
      { organization_id: invitation.organization_id, user_id: userId, status: "active", joined_at: new Date().toISOString() },
      { onConflict: "organization_id,user_id", ignoreDuplicates: true }
    );
    if (memberError) {
      res.status(500).json({ success: false, error: { code: "JOIN_FAILED", message: "Could not join the organization" } });
      return;
    }
    await supabaseAdmin.from("user_roles").upsert(
      { organization_id: invitation.organization_id, user_id: userId, role_id: invitation.role_id },
      { onConflict: "organization_id,user_id,role_id", ignoreDuplicates: true }
    );
    await supabaseAdmin.from("audit_logs").insert({
      organization_id: invitation.organization_id,
      actor_user_id: userId,
      action: "member.joined",
      entity_type: "organization",
      entity_id: invitation.organization_id,
    });
    res.json({ success: true, data: { organizationId: invitation.organization_id } });
  }
);

// ─── DashboardNow metrics ───────────────────────────────────────────────────

app.get("/api/v1/attendance/today", authenticate, organizationContext, requireOrganizationProduct("operations"), async (req: AuthenticatedRequest, res) => {
  const today = new Date().toISOString().slice(0, 10);
  const { data, error } = await supabaseAdmin
    .from("attendance_records")
    .select("employee_id")
    .eq("organization_id", req.organizationId)
    .eq("work_date", today)
    .not("check_in_at", "is", null);
  if (error) {
    res.status(500).json({ success: false, error: { code: "QUERY_FAILED", message: "Could not load attendance" } });
    return;
  }
  res.json({ success: true, data: { date: today, presentCount: new Set((data ?? []).map((r) => r.employee_id)).size } });
});

app.get("/api/v1/meetings", authenticate, organizationContext, requireOrganizationProduct("collaboration"), async (req: AuthenticatedRequest, res) => {
  const { data, error } = await supabaseAdmin
    .from("meetings")
    .select("id,title,status,starts_at,ends_at")
    .eq("organization_id", req.organizationId)
    .order("starts_at", { ascending: false })
    .limit(50);
  if (error) {
    res.status(500).json({ success: false, error: { code: "QUERY_FAILED", message: "Could not load meetings" } });
    return;
  }
  res.json({ success: true, data: data ?? [] });
});

// ─── Chat (persisted channels; tables created by migration) ────────────────

const DEFAULT_CHANNELS = [
  { name: "General", description: "Company-wide announcements" },
  { name: "Product Team", description: "Product development discussions" },
  { name: "Engineering", description: "Technical discussions" },
  { name: "Design Crew", description: "UI/UX and branding" },
];

interface ChatRow {
  id: string;
  sender_user_id: string;
  sender_name: string;
  body: string;
  created_at: string;
}

function mapChatMessage(roomId: string, row: ChatRow) {
  return {
    id: row.id,
    roomId,
    text: row.body,
    senderId: row.sender_user_id,
    senderName: row.sender_name,
    senderAvatar: initialsOf(row.sender_name),
    timestamp: new Date(row.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    type: "text" as const,
  };
}

async function assertRoomAccess(req: AuthenticatedRequest, res: Response, roomId: string) {
  const { data: room, error } = await supabaseAdmin
    .from("chat_rooms")
    .select("id,type")
    .eq("id", roomId)
    .eq("organization_id", req.organizationId)
    .maybeSingle();
  if (error || !room) {
    res.status(404).json({ success: false, error: { code: "ROOM_NOT_FOUND", message: "Chat room not found" } });
    return null;
  }
  if (room.type === "direct") {
    const { data: membership } = await supabaseAdmin
      .from("chat_room_members")
      .select("user_id")
      .eq("room_id", roomId)
      .eq("user_id", req.auth?.userId)
      .maybeSingle();
    if (!membership) {
      res.status(403).json({ success: false, error: { code: "ROOM_ACCESS_DENIED", message: "You are not a member of this conversation" } });
      return null;
    }
  }
  return room;
}

app.get("/api/v1/chat/rooms", authenticate, organizationContext, async (req: AuthenticatedRequest, res) => {
  const orgId = req.organizationId as string;
  const { data: existing, error } = await supabaseAdmin
    .from("chat_rooms")
    .select("id,name,type,description")
    .eq("organization_id", orgId)
    .order("created_at", { ascending: true });
  if (error) {
    res.status(500).json({ success: false, error: { code: "QUERY_FAILED", message: "Chat is not available yet" } });
    return;
  }
  let rooms = existing ?? [];
  if (rooms.length === 0) {
    const { data: seeded } = await supabaseAdmin
      .from("chat_rooms")
      .insert(DEFAULT_CHANNELS.map((c) => ({ organization_id: orgId, name: c.name, type: "channel", description: c.description, created_by: req.auth?.userId })))
      .select("id,name,type,description");
    rooms = seeded ?? rooms;
  }
  const withLast = await Promise.all(rooms.map(async (room) => {
    const { data: last } = await supabaseAdmin
      .from("chat_messages")
      .select("body")
      .eq("room_id", room.id)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    return { id: room.id, name: room.name, type: room.type, description: room.description ?? undefined, unreadCount: 0, lastMessage: last?.body, members: [] };
  }));
  res.json({ success: true, data: withLast });
});

app.get("/api/v1/chat/rooms/:roomId/messages", authenticate, organizationContext, async (req: AuthenticatedRequest, res) => {
  const room = await assertRoomAccess(req, res, String(req.params.roomId ?? ""));
  if (!room) return;
  const { data, error } = await supabaseAdmin
    .from("chat_messages")
    .select("id,sender_user_id,sender_name,body,created_at")
    .eq("room_id", room.id)
    .order("created_at", { ascending: true })
    .limit(200);
  if (error) {
    res.status(500).json({ success: false, error: { code: "QUERY_FAILED", message: "Could not load messages" } });
    return;
  }
  res.json({ success: true, data: (data ?? []).map((row) => mapChatMessage(room.id, row as ChatRow)) });
});

app.post(
  "/api/v1/chat/rooms/:roomId/messages",
  authenticate,
  organizationContext,
  rateLimit({ limit: 60, windowMs: 60 * 1000, keyPrefix: "chat-send" }),
  async (req: AuthenticatedRequest, res) => {
    const schema = z.object({ text: z.string().trim().min(1).max(4000) });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(422).json({ success: false, error: { code: "VALIDATION_ERROR", message: "Invalid message" } });
      return;
    }
    const room = await assertRoomAccess(req, res, String(req.params.roomId ?? ""));
    if (!room) return;
    const { data: sender } = await supabaseAdmin.from("users").select("name,email").eq("id", req.auth?.userId).maybeSingle();
    const senderName = sender?.name || sender?.email || req.auth?.email || "Member";
    const { data, error } = await supabaseAdmin
      .from("chat_messages")
      .insert({ organization_id: req.organizationId, room_id: room.id, sender_user_id: req.auth?.userId, sender_name: senderName, body: parsed.data.text })
      .select("id,sender_user_id,sender_name,body,created_at")
      .single();
    if (error || !data) {
      res.status(500).json({ success: false, error: { code: "MESSAGE_SEND_FAILED", message: "Could not send message" } });
      return;
    }
    res.status(201).json({ success: true, data: mapChatMessage(room.id, data as ChatRow) });
  }
);

app.use((_req, res) => {
  res.status(404).json({ success: false, error: { code: "NOT_FOUND", message: "Endpoint not found" } });
});

export { app };

if (process.env.NODE_ENV !== "test" && !process.env.VERCEL) {
  app.listen(env.PORT, () => {
    console.log(`Workspace API listening on port ${env.PORT}`);
  });
}
