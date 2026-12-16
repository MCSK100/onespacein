import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  Clock3,
  GraduationCap,
  Mail,
  Plus,
  Route,
  Sparkles,
  Users,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { supabase } from "../../lib/supabase";
import { useWorkspaceStore } from "../../stores/workspace";
import {
  Card,
  Badge,
  StatCard,
  Button,
  EmptyState,
} from "@worksphere/ui";

const API_BASE = (import.meta.env.VITE_API_BASE_URL ?? "http://localhost:4000/api/v1").replace(/\/+$/, "");

type MetricKey = "employees" | "openTasks" | "presentToday" | "meetings";

interface MetricCard {
  key: MetricKey;
  label: string;
  hint: string;
  Icon: LucideIcon;
  accentClassName: string;
}

const metricCards: MetricCard[] = [
  { key: "employees", label: "Employees", hint: "People in this workspace", Icon: Users, accentClassName: "bg-primary-soft text-primary" },
  { key: "openTasks", label: "Open tasks", hint: "Still in progress", Icon: Clock3, accentClassName: "bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300" },
  { key: "presentToday", label: "Present today", hint: "Checked in today", Icon: CheckCircle2, accentClassName: "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300" },
  { key: "meetings", label: "Meetings", hint: "On the calendar", Icon: CalendarDays, accentClassName: "bg-sky-100 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300" },
];

interface QuickAction {
  to: string;
  title: string;
  description: string;
  Icon: LucideIcon;
  accentClassName: string;
}

const quickActions: QuickAction[] = [
  { to: "/employees", title: "Add employee", description: "Invite a new team member", Icon: Users, accentClassName: "bg-primary-soft text-primary" },
  { to: "/tasks", title: "Create task", description: "Assign work to your team", Icon: Clock3, accentClassName: "bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300" },
  { to: "/announcements", title: "Send announcement", description: "Notify the whole team", Icon: Mail, accentClassName: "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300" },
  { to: "/automations", title: "Set up automation", description: "Streamline repetitive work", Icon: Zap, accentClassName: "bg-sky-100 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300" },
];

interface LearningLink {
  to: string;
  title: string;
  description: string;
  Icon: LucideIcon;
}

const learningLinks: LearningLink[] = [
  { to: "/courses", title: "Courses", description: "Browse the course catalog", Icon: GraduationCap },
  { to: "/learning-paths", title: "Learning paths", description: "Guided sequences by goal", Icon: Route },
  { to: "/assignments", title: "Assignments", description: "Required training to finish", Icon: ClipboardList },
  { to: "/certificates", title: "Certificates", description: "Earned credentials", Icon: Award },
];

export default function Dashboard() {
  const organizationId = useWorkspaceStore((state) => state.organizationId);
  const learningEnabled = useWorkspaceStore((state) => state.settings.products.learning);
  const lms = useWorkspaceStore((state) => state.settings.lms);
  const brandName = useWorkspaceStore((state) => state.settings.branding.name);
  const [metrics, setMetrics] = useState<Record<string, string | number>>({
    employees: "—",
    openTasks: "—",
    presentToday: "—",
    meetings: "—",
  });
  const [error, setError] = useState("");

  const now = new Date();
  const greeting =
    now.getHours() < 12 ? "Good morning" : now.getHours() < 18 ? "Good afternoon" : "Good evening";

  useEffect(() => {
    if (!supabase || !organizationId) {
      return;
    }
    let active = true;
    void (async () => {
      try {
        if (!supabase) return;
        const { data: sessionData } = await supabase.auth.getSession();
        const token = sessionData.session?.access_token;
        if (!token) return;
        const headers = { Authorization: `Bearer ${token}`, "x-organization-id": organizationId };

        const [employeesRes, tasksRes] = await Promise.all([
          fetch(`${API_BASE}/employees?pageSize=1`, { headers }),
          fetch(`${API_BASE}/tasks`, { headers }),
        ]);

        if (!employeesRes.ok || !tasksRes.ok) throw new Error("Could not load workspace overview");

        const employeesResult = await employeesRes.json();
        const tasksResult = await tasksRes.json();

        if (!active) return;
        setMetrics((prev) => ({
          ...prev,
          employees: employeesResult.meta?.total ?? 0,
          openTasks: (tasksResult.data ?? []).filter((t: { status: string }) => t.status !== "done").length,
        }));
        setError("");

        // Present-today + meetings are best-effort (they need Operations /
        // Collaboration products); failures keep the "—" placeholder.
        const [attendanceRes, meetingsRes] = await Promise.allSettled([
          fetch(`${API_BASE}/attendance/today`, { headers }),
          fetch(`${API_BASE}/meetings`, { headers }),
        ]);
        if (!active) return;
        setMetrics((prev) => {
          const next = { ...prev };
          if (attendanceRes.status === "fulfilled" && attendanceRes.value.ok) {
            void attendanceRes.value.json().then((r) => { if (active) setMetrics((p) => ({ ...p, presentToday: r.data?.presentCount ?? "—" })); }).catch(() => undefined);
          }
          if (meetingsRes.status === "fulfilled" && meetingsRes.value.ok) {
            void meetingsRes.value.json().then((r) => { if (active) setMetrics((p) => ({ ...p, meetings: Array.isArray(r.data) ? r.data.length : "—" })); }).catch(() => undefined);
          }
          return next;
        });
      } catch (loadError) {
        if (!active) return;
        setError(loadError instanceof Error ? loadError.message : "Could not load workspace overview");
      }
    });
    return () => { active = false; };
  }, [organizationId]);

  return (
    <div className="space-y-8">
      {/* Page heading */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <p className="text-sm font-medium text-faint">
            {now.toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })}
          </p>
          <h1 className="mt-1 font-display text-4xl leading-[1.1] tracking-tight text-ink">{greeting}.</h1>
          <p className="mt-2 max-w-xl text-[15px] leading-relaxed text-sub">
            Here is what is happening across your workspace today — people, work and learning in one place.
          </p>
        </div>
        <Button size="lg" className="shrink-0 px-5 sm:self-center">
          <Plus size={18} /> Quick create
        </Button>
      </div>

      {error && (
        <Card padding="p-4" className="border-red-200 bg-red-50 dark:border-red-500/30 dark:bg-red-500/10">
          <p className="flex items-start gap-2.5 text-sm font-medium text-red-700 dark:text-red-300">
            <CalendarDays size={17} className="mt-0.5 shrink-0" />
            <span>{error}</span>
          </p>
        </Card>
      )}

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {metricCards.map((card) => (
          <StatCard
            key={card.key}
            value={metrics[card.key] ?? "—"}
            label={card.label}
            hint={card.hint}
            icon={card.Icon}
            accentClassName={card.accentClassName}
          />
        ))}
      </div>

      {/* Learning hub */}
      <section aria-labelledby="learning-heading" className="overflow-hidden rounded-2xl bg-primary text-white shadow-soft dark:text-[#14121F]">
        <div className="grid gap-6 p-6 sm:p-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-center">
          <div>
            <p className="flex items-center gap-2 text-sm font-semibold text-white/80 dark:text-black/60">
              <Sparkles size={16} /> {brandName} Learning
            </p>
            <h2 id="learning-heading" className="mt-2 font-display text-3xl leading-tight tracking-tight">
              Grow a little every day.
            </h2>
            <p className="mt-2 max-w-md text-[15px] leading-relaxed text-white/85 dark:text-black/70">
              {learningEnabled
                ? lms.welcomeMessage
                : "Training, courses and certificates are one switch away in Products & Policies."}
            </p>
            {learningEnabled && (lms.gamificationEnabled || lms.leaderboardEnabled) && (
              <p className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold ring-1 ring-white/25 dark:bg-black/15 dark:ring-black/10">
                <Sparkles size={13} />
                {lms.gamificationEnabled && lms.leaderboardEnabled ? "Points and leaderboard on" : lms.gamificationEnabled ? "Points on" : "Leaderboard on"} · pass mark {lms.passingScorePercent}%
              </p>
            )}
            <Link
              to={learningEnabled ? "/courses" : "/settings"}
              className="mt-5 inline-flex h-11 items-center gap-2 rounded-xl bg-white px-5 text-sm font-bold text-primary shadow-sm transition-all hover:-translate-y-px hover:shadow-medium active:scale-[0.98] dark:bg-[#14121F] dark:text-primary"
            >
              {learningEnabled ? "Browse courses" : "Enable Learning"} <ArrowRight size={16} />
            </Link>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {learningLinks.filter((item) => item.to !== "/certificates" || lms.certificatesEnabled).map((item) => (
              <Link
                key={item.to}
                to={learningEnabled ? item.to : "/settings"}
                className="group flex items-start gap-3 rounded-xl bg-white/10 p-4 ring-1 ring-white/20 transition-colors hover:bg-white/20 dark:bg-black/15 dark:ring-black/10 dark:hover:bg-black/25"
              >
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-white/20 text-white dark:bg-black/20 dark:text-white">
                  <item.Icon size={19} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center justify-between gap-2">
                    <span className="truncate text-sm font-bold">{item.title}</span>
                    <ArrowUpRight size={15} className="shrink-0 opacity-60 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </span>
                  <span className="mt-0.5 block text-[13px] leading-snug text-white/80 dark:text-black/65">{item.description}</span>
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Quick actions + activity */}
      <div className="grid items-start gap-6 lg:grid-cols-3">
        <section aria-labelledby="quick-actions-heading" className="lg:col-span-2">
          <div className="mb-4">
            <h2 id="quick-actions-heading" className="text-lg font-bold tracking-tight text-ink">What would you like to do?</h2>
            <p className="mt-0.5 text-sm text-sub">Common tasks to keep your workspace moving.</p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {quickActions.map((action) => (
              <Link
                key={action.title}
                to={action.to}
                className="group flex items-center gap-3.5 rounded-2xl border border-line bg-surface p-4 text-left shadow-soft transition-all hover:-translate-y-px hover:shadow-medium"
              >
                <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl ${action.accentClassName}`}>
                  <action.Icon size={20} />
                </span>
                <span className="min-w-0 flex-1 leading-tight">
                  <span className="block truncate text-sm font-semibold text-ink">{action.title}</span>
                  <span className="mt-0.5 block truncate text-[13px] text-sub">{action.description}</span>
                </span>
                <ArrowRight size={16} className="shrink-0 text-faint transition-all group-hover:translate-x-0.5 group-hover:text-primary" />
              </Link>
            ))}
          </div>
        </section>

        <Card padding="p-5">
          <div className="mb-1 flex items-start justify-between gap-3">
            <div>
              <h2 className="text-base font-bold tracking-tight text-ink">Recent activity</h2>
              <p className="mt-0.5 text-sm text-sub">Everything’s quiet so far.</p>
            </div>
            <Badge variant="success">All caught up</Badge>
          </div>
          <EmptyState
            title="No recent activity"
            description="Your workspace is ready. Invite your team and start working together."
            icon={Users}
            action={
              <Button variant="outline" size="sm" asChild>
                <Link to="/employees">Invite team</Link>
              </Button>
            }
          />
        </Card>
      </div>
    </div>
  );
}
