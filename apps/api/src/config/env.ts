import { z } from "zod";

const envSchema = z.object({
  PORT: z.coerce.number().default(4000),
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  FRONTEND_URL: z.string().url().default("http://localhost:5173"),
  SUPABASE_URL: z.string().url().optional(),
  SUPABASE_ANON_KEY: z.string().min(1).optional(),
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1).optional(),
  DATABASE_URL: z.string().min(1).optional()
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  throw new Error(`Invalid API environment: ${parsed.error.message}`);
}

const missingSupabase = ["SUPABASE_URL", "SUPABASE_ANON_KEY", "SUPABASE_SERVICE_ROLE_KEY"].filter(
  (key) => !parsed.data[key as "SUPABASE_URL" | "SUPABASE_ANON_KEY" | "SUPABASE_SERVICE_ROLE_KEY"]
);

if (parsed.data.NODE_ENV === "production" && missingSupabase.length > 0) {
  throw new Error(
    `Missing required Supabase environment variables in production: ${missingSupabase.join(", ")}`
  );
}

if (missingSupabase.length > 0) {
  console.warn(
    `[api] ${missingSupabase.join(", ")} not set — using local placeholders. ` +
      "The health endpoint will work, but sign-in and data endpoints require a real Supabase project."
  );
}

export const env = {
  ...parsed.data,
  SUPABASE_URL: parsed.data.SUPABASE_URL ?? "http://localhost:54321",
  SUPABASE_ANON_KEY: parsed.data.SUPABASE_ANON_KEY ?? "local-development-anon-key",
  SUPABASE_SERVICE_ROLE_KEY: parsed.data.SUPABASE_SERVICE_ROLE_KEY ?? "local-development-service-role-key"
};
