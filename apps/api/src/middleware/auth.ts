import type { NextFunction, Request, Response } from "express";
import { createClient } from "@supabase/supabase-js";
import { env } from "../config/env.js";

export interface AuthenticatedRequest extends Request {
  auth?: {
    userId: string;
    email?: string;
  };
  organizationId?: string;
  companyProducts?: Record<string, boolean>;
  companyPolicies?: {
    annualLeaveDays: number;
    workWeek: string[];
    requireManagerApproval: boolean;
    attendanceCheckIn: boolean;
  };
  companyBranding?: {
    name: string;
    tagline: string;
    primaryColor: string;
    logoUrl: string;
  };
  companyLms?: {
    welcomeMessage: string;
    passingScorePercent: number;
    selfEnrollment: boolean;
    certificatesEnabled: boolean;
    gamificationEnabled: boolean;
    leaderboardEnabled: boolean;
  };
  roleKeys?: string[];
}

const supabase = createClient(env.SUPABASE_URL, env.SUPABASE_ANON_KEY);

export async function authenticate(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  const token = req.headers.authorization?.replace(/^Bearer\s+/i, "");
  if (!token) {
    res.status(401).json({ success: false, error: { code: "UNAUTHENTICATED", message: "Authentication required" } });
    return;
  }

  const { data, error } = await supabase.auth.getUser(token);
  if (error || !data.user) {
    res.status(401).json({ success: false, error: { code: "INVALID_SESSION", message: "Invalid or expired session" } });
    return;
  }

  req.auth = { userId: data.user.id, email: data.user.email };
  next();
}
