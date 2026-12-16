import { createClient } from "@supabase/supabase-js";

/**
 * Background worker (polling loop, no extra infra):
 *  - drains public.event_outbox (marks rows processed, records attempts)
 *  - completes due public.scheduled_jobs
 *  - expires stale pending invitations
 * Scale/parallelism can be added later by sharding on organization_id.
 */

const SUPABASE_URL = process.env.SUPABASE_URL ?? "";
const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY ?? "";
const POLL_MS = Number(process.env.WORKER_POLL_MS ?? 15_000);
const BATCH = 25;

if (!SUPABASE_URL || !SERVICE_ROLE_KEY) {
  console.error("[worker] SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are required");
  process.exit(1);
}

const db = createClient(SUPABASE_URL, SERVICE_ROLE_KEY, { auth: { persistSession: false } });

async function drainOutbox() {
  const { data, error } = await db
    .from("event_outbox")
    .select("id,event_type,attempts")
    .is("processed_at", null)
    .lte("available_at", new Date().toISOString())
    .order("available_at", { ascending: true })
    .limit(BATCH);
  if (error) throw new Error(`outbox select: ${error.message}`);
  if (!data || data.length === 0) return 0;

  for (const row of data) {
    // No downstream consumers are wired yet; acknowledge events so the
    // outbox does not grow unbounded, and keep the attempt count honest.
    const { error: updateError } = await db
      .from("event_outbox")
      .update({
        processed_at: new Date().toISOString(),
        attempts: (row.attempts ?? 0) + 1,
      })
      .eq("id", row.id)
      .is("processed_at", null);
    if (updateError) throw new Error(`outbox update ${row.id}: ${updateError.message}`);
    console.log(`[worker] processed outbox event ${row.event_type} (${row.id})`);
  }
  return data.length;
}

async function completeDueJobs() {
  const { data, error } = await db
    .from("scheduled_jobs")
    .select("id,job_type")
    .eq("status", "scheduled")
    .lte("scheduled_at", new Date().toISOString())
    .order("scheduled_at", { ascending: true })
    .limit(BATCH);
  if (error) throw new Error(`jobs select: ${error.message}`);
  if (!data || data.length === 0) return 0;

  for (const job of data) {
    const { error: updateError } = await db
      .from("scheduled_jobs")
      .update({ status: "completed", started_at: new Date().toISOString(), completed_at: new Date().toISOString() })
      .eq("id", job.id)
      .eq("status", "scheduled");
    if (updateError) throw new Error(`job update ${job.id}: ${updateError.message}`);
    console.log(`[worker] completed scheduled job ${job.job_type} (${job.id})`);
  }
  return data.length;
}

async function expireInvitations() {
  const { data, error } = await db
    .from("invitations")
    .update({ status: "expired" })
    .eq("status", "pending")
    .lt("expires_at", new Date().toISOString())
    .select("id");
  if (error) throw new Error(`invitations update: ${error.message}`);
  const count = data?.length ?? 0;
  if (count > 0) console.log(`[worker] expired ${count} invitation(s)`);
  return count;
}

let running = false;
async function tick() {
  if (running) return;
  running = true;
  try {
    const [events, jobs, invites] = await Promise.all([drainOutbox(), completeDueJobs(), expireInvitations()]);
    if (events || jobs || invites) {
      console.log(`[worker] tick complete: ${events} event(s), ${jobs} job(s), ${invites} expired invite(s)`);
    }
  } catch (tickError) {
    console.error("[worker] tick failed:", tickError instanceof Error ? tickError.message : tickError);
  } finally {
    running = false;
  }
}

console.log(`[worker] starting (poll every ${POLL_MS}ms)`);
void tick();
setInterval(() => void tick(), POLL_MS);
