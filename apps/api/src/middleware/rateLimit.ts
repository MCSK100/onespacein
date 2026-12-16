import type { NextFunction, Response } from "express";
import type { AuthenticatedRequest } from "./auth.js";

/**
 * Minimal in-memory fixed-window rate limiter for sensitive endpoints
 * (tenant creation, invitations). State is per-process, which matches the
 * single-instance API deployment; it blunts bursts and token guessing.
 */
const buckets = new Map<string, { count: number; resetAt: number }>();

export function rateLimit({ limit, windowMs, keyPrefix }: { limit: number; windowMs: number; keyPrefix: string }) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    const now = Date.now();
    const identity = req.auth?.userId || req.auth?.email || req.ip || "anonymous";
    const key = `${keyPrefix}:${identity}`;
    const bucket = buckets.get(key);

    if (!bucket || bucket.resetAt <= now) {
      buckets.set(key, { count: 1, resetAt: now + windowMs });
      return next();
    }
    bucket.count += 1;
    if (bucket.count > limit) {
      res.setHeader("Retry-After", String(Math.max(1, Math.ceil((bucket.resetAt - now) / 1000))));
      res.status(429).json({
        success: false,
        error: { code: "RATE_LIMITED", message: "Too many requests. Please wait and try again." },
      });
      return;
    }
    // Opportunistic cleanup so the map cannot grow without bound.
    if (buckets.size > 5000) {
      for (const [k, v] of buckets) if (v.resetAt <= now) buckets.delete(k);
    }
    next();
  };
}
