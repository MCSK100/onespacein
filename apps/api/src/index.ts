import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import pinoHttp from "pino-http";
import { env } from "./config/env.js";
import { companySettingsSchema, defaultCompanySettings } from "./config/companySettings.js";
import { authenticate, type AuthenticatedRequest } from "./middleware/auth.js";
import {
  createUserClient,
  organizationContext,
  requireOrganizationAdmin,
  requireOrganizationPolicy,
  requireOrganizationProduct,
  supabaseAdmin
} from "./middleware/organization.js";
import { z } from "zod";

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
app.use(pinoHttp());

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

app.post("/api/v1/organizations", authenticate, async (req: AuthenticatedRequest, res) => {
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

app.post("/api/v1/employees", authenticate, organizationContext, requireOrganizationProduct("people"), async (req: AuthenticatedRequest, res) => {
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

app.post("/api/v1/departments", authenticate, organizationContext, requireOrganizationProduct("people"), async (req: AuthenticatedRequest, res) => {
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

app.post("/api/v1/projects", authenticate, organizationContext, requireOrganizationProduct("operations"), async (req: AuthenticatedRequest, res) => {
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

app.post("/api/v1/tasks", authenticate, organizationContext, requireOrganizationProduct("operations"), async (req: AuthenticatedRequest, res) => {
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
  const { data: employee, error: employeeError } = await supabaseAdmin.from("employees").select("id").eq("id", parsed.data.employeeId).eq("organization_id", req.organizationId).maybeSingle();
  if (employeeError || !employee) {
    res.status(404).json({ success: false, error: { code: "EMPLOYEE_NOT_FOUND", message: "Employee not found in this organization" } });
    return;
  }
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

app.post("/api/v1/courses", authenticate, organizationContext, requireOrganizationProduct("learning"), async (req: AuthenticatedRequest, res) => {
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

app.use((_req, res) => {
  res.status(404).json({ success: false, error: { code: "NOT_FOUND", message: "Endpoint not found" } });
});

export { app };

if (process.env.NODE_ENV !== "test" && !process.env.VERCEL) {
  app.listen(env.PORT, () => {
    console.log(`Workspace API listening on port ${env.PORT}`);
  });
}
