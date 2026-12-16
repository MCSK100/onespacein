import type { NextFunction, Response } from "express";
import { createClient } from "@supabase/supabase-js";
import { env } from "../config/env.js";
import { companySettingsSchema } from "../config/companySettings.js";
import type { AuthenticatedRequest } from "./auth.js";

export const supabaseAdmin = createClient(env.SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY);

/**
 * Client carrying the caller's JWT so Postgres auth.uid() resolves to the
 * signed-in user (register_organization depends on it); the service-role
 * client has no uid and would fail that check.
 */
export function createUserClient(token: string) {
  return createClient(env.SUPABASE_URL, env.SUPABASE_ANON_KEY, {
    global: { headers: { Authorization: `Bearer ${token}` } }
  });
}

export async function organizationContext(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  const organizationId = req.header("x-organization-id");
  if (!organizationId) {
    res.status(400).json({ success: false, error: { code: "ORGANIZATION_REQUIRED", message: "Organization context is required" } });
    return;
  }

  const { data: membership, error } = await supabaseAdmin
    .from("organization_members")
    .select("id, status")
    .eq("organization_id", organizationId)
    .eq("user_id", req.auth?.userId)
    .is("deleted_at", null)
    .maybeSingle();

  if (error) {
    res.status(500).json({ success: false, error: { code: "ORGANIZATION_LOOKUP_FAILED", message: "Could not verify organization membership" } });
    return;
  }

  if (!membership || membership.status !== "active") {
    res.status(403).json({ success: false, error: { code: "NOT_ORGANIZATION_MEMBER", message: "You do not belong to this organization" } });
    return;
  }

  const { data: companySettings, error: settingsError } = await supabaseAdmin
    .from("organization_settings")
    .select("settings")
    .eq("organization_id", organizationId)
    .maybeSingle();

  if (settingsError) {
    res.status(500).json({ success: false, error: { code: "SETTINGS_LOOKUP_FAILED", message: "Could not load organization settings" } });
    return;
  }
  const parsedSettings = companySettingsSchema.safeParse(companySettings?.settings);
  if (!companySettings || !parsedSettings.success) {
    res.status(500).json({ success: false, error: { code: "INVALID_ORGANIZATION_SETTINGS", message: "Organization settings are missing or invalid" } });
    return;
  }

  const { data: organization, error: orgError } = await supabaseAdmin
    .from("organizations")
    .select("status")
    .eq("id", organizationId)
    .maybeSingle();

  if (orgError) {
    res.status(500).json({ success: false, error: { code: "ORGANIZATION_LOOKUP_FAILED", message: "Could not verify organization membership" } });
    return;
  }
  if (!organization || organization.status !== "active") {
    res.status(403).json({ success: false, error: { code: "ORGANIZATION_INACTIVE", message: "This organization is not active" } });
    return;
  }

  req.organizationId = organizationId;
  req.companyProducts = parsedSettings.data.products;
  req.companyPolicies = parsedSettings.data.policies;
  req.companyBranding = parsedSettings.data.branding;
  req.companyLms = parsedSettings.data.lms;
  next();
}

export function requireOrganizationProduct(product: string) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!req.companyProducts?.[product]) {
      res.status(403).json({ success: false, error: { code: "PRODUCT_NOT_ENABLED", message: "This product is not enabled for your organization" } });
      return;
    }
    next();
  };
}

export function requireOrganizationPolicy(policy: "attendanceCheckIn") {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!req.companyPolicies?.[policy]) {
      res.status(403).json({ success: false, error: { code: "POLICY_DISABLED", message: "This action is disabled by your organization policy" } });
      return;
    }
    next();
  };
}

export async function fetchRoleKeys(organizationId: string | undefined, userId: string | undefined): Promise<string[]> {
  if (!organizationId || !userId) return [];
  const { data: assignments, error } = await supabaseAdmin
    .from("user_roles")
    .select("role_id")
    .eq("organization_id", organizationId)
    .eq("user_id", userId);
  if (error || !assignments || assignments.length === 0) return [];

  const { data: roles, error: roleError } = await supabaseAdmin
    .from("roles")
    .select("key")
    .eq("organization_id", organizationId)
    .in("id", assignments.map((assignment) => assignment.role_id));
  if (roleError || !roles) return [];
  return roles.map((role) => role.key);
}

function requireRoles(keys: string[], code: string, message: string) {
  return async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    req.roleKeys = await fetchRoleKeys(req.organizationId, req.auth?.userId);
    if (!keys.some((key) => req.roleKeys?.includes(key))) {
      res.status(403).json({ success: false, error: { code, message } });
      return;
    }
    next();
  };
}

export function requireOrganizationAdmin(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  return requireRoles(["ADMIN"], "ADMIN_REQUIRED", "Organization administrator access is required")(req, res, next);
}

/** Gate write endpoints to privileged roles (e.g. ADMIN/MANAGER course and employee creation). */
export function requireOrganizationRoles(...keys: string[]) {
  return requireRoles(keys, "ROLE_REQUIRED", `This action requires one of these roles: ${keys.join(", ")}`);
}
