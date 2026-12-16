import { supabase } from "./supabase";

export const API_BASE = (import.meta.env.VITE_API_BASE_URL ?? "http://localhost:4000/api/v1").replace(/\/+$/, "");

async function authHeaders(organizationId?: string | null): Promise<Record<string, string>> {
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (supabase) {
    const { data } = await supabase.auth.getSession();
    const token = data.session?.access_token;
    if (token) headers.Authorization = `Bearer ${token}`;
  }
  if (organizationId) headers["x-organization-id"] = organizationId;
  return headers;
}

export interface ApiEnvelope<T = unknown> {
  success?: boolean;
  data?: T;
  error?: { code?: string; message?: string };
}

export interface ApiResult<T = unknown> {
  status: number;
  json: ApiEnvelope<T> | null;
}

export async function apiRequest<T = unknown>(path: string, options: { method?: string; organizationId?: string | null; body?: unknown } = {}): Promise<ApiResult<T>> {
  const response = await fetch(`${API_BASE}${path}`, {
    method: options.method ?? "GET",
    headers: await authHeaders(options.organizationId),
    body: options.body ? JSON.stringify(options.body) : undefined,
  });
  let json: ApiResult<T>["json"];
  try {
    json = await response.json();
  } catch {
    json = null;
  }
  return { status: response.status, json };
}

export function apiErrorMessage(result: ApiResult, fallback: string): string {
  return result.json?.error?.message ?? fallback;
}
