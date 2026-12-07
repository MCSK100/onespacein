import { useEffect, useState } from "react";
import { CalendarDays, CheckCircle2, Clock3, Users, Mail, Zap } from "lucide-react";
import { supabase } from "../../lib/supabase";
import { useWorkspaceStore } from "../../stores/workspace";
import {
  Card,
  SectionHeading,
  Badge,
  StatCard,
  Separator,
  Button,
  EmptyState,
} from "@worksphere/ui";

const API_BASE = (import.meta.env.VITE_API_BASE_URL ?? "http://localhost:4000/api/v1").replace(/\/+$/, "");

interface MetricCard {
  label: string;
  value: string | number;
  detail: string;
  Icon: React.ComponentType<{ size?: number; className?: string }>;
  color: string;
  bg: string;
}

const metricCards: MetricCard[] = [
  {
    label: "Employees",
    value: "—",
    detail: "Active organization members",
    Icon: Users,
    color: "text-[#0F766E]",
    bg: "bg-[#ECFDF5]",
  },
  {
    label: "Open tasks",
    value: "—",
    detail: "Across active projects",
    Icon: Clock3,
    color: "text-[#B45309]",
    bg: "bg-[#FFFBEB]",
  },
  {
    label: "Present today",
    value: "—",
    detail: "Attendance tracked",
    Icon: CheckCircle2,
    color: "text-[#16A34A]",
    bg: "bg-[#F0FDF4]",
  },
  {
    label: "Meetings",
    value: "—",
    detail: "Scheduled this week",
    Icon: CalendarDays,
    color: "text-[#374151]",
    bg: "bg-[#F9FAFB]",
  },
];

export default function Dashboard() {
  const organizationId = useWorkspaceStore((state) => state.organizationId);
  const [metrics, setMetrics] = useState<Record<string, string | number>>({
    employees: "—",
    openTasks: "—",
    presentToday: "—",
    meetings: "—",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const now = new Date();
  const greeting =
    now.getHours() < 12 ? "Good morning" : now.getHours() < 18 ? "Good afternoon" : "Good evening";

  useEffect(() => {
    if (!supabase || !organizationId) {
      setLoading(false);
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
      } catch (loadError) {
        if (!active) return;
        setError(loadError instanceof Error ? loadError.message : "Could not load workspace overview");
      } finally {
        if (active) setLoading(false);
      }
    });
    return () => { active = false; };
  }, [organizationId]);

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <p className="mb-1 text-xs font-medium tracking-wider text-[#9CA3AF] uppercase">
            {now.toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })}
          </p>
          <h1 className="text-3xl font-semibold text-[#111827] tracking-tight">{greeting}</h1>
        </div>
        <Button size="lg" className="px-8">
          Quick create <span className="ml-2">+</span>
        </Button>
      </div>

      {error && (
        <Card className="border-[#FCA5A5] bg-[#FEF2F2]">
          <div className="flex items-start gap-3">
            <div className="h-5 w-5 flex-shrink-0 text-[#DC2626]"><CalendarDays size={18} /></div>
            <p className="text-sm text-[#991B1B]">{error}</p>
          </div>
        </Card>
      )}

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {metricCards.map((card) => {
          const valueMap: Record<string, string | number> = {
            employees: metrics.employees ?? "—",
            openTasks: metrics.openTasks ?? "—",
            presentToday: metrics.presentToday ?? "—",
            meetings: metrics.meetings ?? "—",
          };
          return (
            <StatCard
              key={card.label}
              value={valueMap[card.label] ?? "—"}
              label={card.label}
              icon={card.Icon}
            />
          );
        })}
      </div>

      <Separator />

      <div className="grid gap-6 lg:grid-cols-3 lg:gap-8">
        <div className="lg:col-span-2 space-y-6">
          <SectionHeading
            kicker="Quick actions"
            title="What would you like to do?"
            description="Common tasks to keep your workspace moving."
            className="pb-4"
          />
          <div className="grid gap-3 sm:grid-cols-2">
            <Button variant="outline" className="w-full text-left gap-4 px-5 py-4">
              <div className="h-10 w-10 rounded-lg bg-[#F3F4F6] flex items-center justify-center text-[#0F766E]">
                <Users className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-medium text-[#111827]">Add employee</p>
                <p className="text-xs text-[#6B7280]">Invite a new team member</p>
              </div>
            </Button>
            <Button variant="outline" className="w-full text-left gap-4 px-5 py-4">
              <div className="h-10 w-10 rounded-lg bg-[#F3F4F6] flex items-center justify-center text-[#B45309]">
                <Clock3 className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-medium text-[#111827]">Create task</p>
                <p className="text-xs text-[#6B7280]">Assign work to your team</p>
              </div>
            </Button>
            <Button variant="outline" className="w-full text-left gap-4 px-5 py-4">
              <div className="h-10 w-10 rounded-lg bg-[#F3F4F6] flex items-center justify-center text-[#16A34A]">
                <Mail className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-medium text-[#111827]">Send announcement</p>
                <p className="text-xs text-[#6B7280]">Notify the whole team</p>
              </div>
            </Button>
            <Button variant="outline" className="w-full text-left gap-4 px-5 py-4">
              <div className="h-10 w-10 rounded-lg bg-[#F3F4F6] flex items-center justify-center text-[#374151]">
                <Zap className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-medium text-[#111827]">Set up automation</p>
                <p className="text-xs text-[#6B7280]">Streamline repetitive work</p>
              </div>
            </Button>
          </div>
        </div>

        <Card>
          <div className="flex items-center justify-between mb-5">
            <div>
              <p className="text-xs font-medium tracking-wider text-[#9CA3AF] uppercase">Recent activity</p>
              <h2 className="text-lg font-semibold text-[#111827]">Everything's quiet</h2>
            </div>
            <Badge variant="secondary">All caught up</Badge>
          </div>
          <EmptyState
            title="No recent activity"
            description="Your workspace is ready. Invite your team and start working together."
            action={
              <Button variant="outline" size="sm">
                Invite team <span className="ml-1">→</span>
              </Button>
            }
            icon={Users}
          />
        </Card>
      </div>
    </div>
  );
}
