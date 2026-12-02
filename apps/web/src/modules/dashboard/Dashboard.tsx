import { useEffect, useState } from "react";
import { CalendarDays, CheckCircle2, Clock3, Users } from "lucide-react";
import { supabase } from "../../lib/supabase";
import { useWorkspaceStore } from "../../stores/workspace";

export default function Dashboard() {
  const organizationId = useWorkspaceStore((state) => state.organizationId);
  const [employeeCount, setEmployeeCount] = useState<number | null>(null);
  const [taskCount, setTaskCount] = useState<number | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!supabase || !organizationId) return;
    void supabase.auth.getSession().then(async ({ data }) => {
      const token = data.session?.access_token;
      if (!token) return;
      const headers = { Authorization: `Bearer ${token}`, "x-organization-id": organizationId };
      try {
        const [employeesResponse, tasksResponse] = await Promise.all([
          fetch(`${import.meta.env.VITE_API_BASE_URL ?? "http://localhost:4000/api/v1"}/employees?pageSize=1`, { headers }),
          fetch(`${import.meta.env.VITE_API_BASE_URL ?? "http://localhost:4000/api/v1"}/tasks`, { headers })
        ]);
        const employeesResult = await employeesResponse.json();
        const tasksResult = await tasksResponse.json();
        if (!employeesResponse.ok || !tasksResponse.ok) throw new Error("Could not load workspace overview");
        setEmployeeCount(employeesResult.meta?.total ?? 0);
        setTaskCount((tasksResult.data ?? []).filter((task: { status: string }) => task.status !== "done").length);
        setError("");
      } catch (loadError) {
        setError(loadError instanceof Error ? loadError.message : "Could not load workspace overview");
      }
    });
  }, [organizationId]);

  const now = new Date();
  const greeting = now.getHours() < 12 ? "Good morning" : now.getHours() < 18 ? "Good afternoon" : "Good evening";
  const metrics = [
    { label: "Employees", value: employeeCount === null ? "—" : String(employeeCount), detail: employeeCount === null ? "Loading workspace data" : "Active organization members", icon: Users, color: "text-[#5B5CE2]", bg: "bg-[#EFEEFF]" },
    { label: "Present today", value: "—", detail: "Attendance not loaded", icon: CheckCircle2, color: "text-[#21B8A6]", bg: "bg-[#E9F8F5]" },
    { label: "Open tasks", value: taskCount === null ? "—" : String(taskCount), detail: taskCount === null ? "Loading workspace data" : "Across active projects", icon: Clock3, color: "text-[#4388F5]", bg: "bg-[#EDF4FF]" },
    { label: "Meetings", value: "—", detail: "Meetings not scheduled", icon: CalendarDays, color: "text-[#F47C72]", bg: "bg-[#FFF1EF]" }
  ];

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div><p className="mb-1 text-sm text-[#747B91] dark:text-[#A3ACC0]">{now.toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })}</p><h1 className="text-2xl font-semibold">{greeting}</h1></div>
        <button onClick={() => window.location.assign("/tasks")} className="rounded-lg bg-[#5B5CE2] px-4 py-2.5 text-sm font-medium text-white">Quick create</button>
      </div>
      {error && <p role="alert" className="mb-5 rounded-lg border border-[#F4C5C0] bg-[#FFF1EF] px-4 py-3 text-sm text-[#B54A42]">{error}</p>}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map(({ label, value, detail, icon: Icon, color, bg }) => (
          <article key={label} className="rounded-xl border border-[#E9EBF2] bg-white p-5 shadow-soft dark:border-white/10 dark:bg-[#191F30]">
            <div className="mb-5 flex items-center justify-between"><span className="text-sm text-[#747B91] dark:text-[#A3ACC0]">{label}</span><div className={`grid h-9 w-9 place-items-center rounded-lg ${bg} ${color}`}><Icon size={18} /></div></div>
            <p className="text-2xl font-semibold">{value}</p><p className="mt-1 text-xs text-[#747B91] dark:text-[#A3ACC0]">{detail}</p>
          </article>
        ))}
      </section>
      <section className="mt-5 grid gap-5 xl:grid-cols-[1.6fr_1fr]">
        <article className="min-h-72 rounded-xl border border-[#E9EBF2] bg-white p-5 dark:border-white/10 dark:bg-[#191F30]">
          <h2 className="font-semibold">Today’s work</h2>
          <div className="mt-5 grid min-h-52 place-items-center rounded-lg border border-dashed border-[#E9EBF2] text-center text-sm text-[#747B91] dark:border-white/10">No workspace tasks loaded</div>
        </article>
        <article className="min-h-72 rounded-xl border border-[#E9EBF2] bg-white p-5 dark:border-white/10 dark:bg-[#191F30]">
          <h2 className="font-semibold">Upcoming</h2>
          <div className="mt-5 grid min-h-52 place-items-center rounded-lg border border-dashed border-[#E9EBF2] text-center text-sm text-[#747B91] dark:border-white/10">No upcoming events loaded</div>
        </article>
      </section>
    </div>
  );
}
