import { FormEvent, useCallback, useEffect, useState } from "react";
import { ListChecks, Plus, Search } from "lucide-react";
import { useWorkspaceStore } from "../../stores/workspace";
import { apiErrorMessage, apiRequest } from "../../lib/api";
import { useMyRoles } from "../../lib/useRoles";
import { Badge, Button, Card, EmptyState, Input } from "@worksphere/ui";

interface Task { id: string; title: string; description: string | null; status: string; priority: string; due_date: string | null }

const priorityVariant = (p: string) => (p === "urgent" || p === "high" ? "warning" : "secondary") as "warning" | "secondary";

export default function TasksPage() {
  const organizationId = useWorkspaceStore((state) => state.organizationId);
  const { isPrivileged } = useMyRoles();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [title, setTitle] = useState("");
  const [priority, setPriority] = useState<"low" | "medium" | "high" | "urgent">("medium");
  const [dueDate, setDueDate] = useState("");

  const load = useCallback(async () => {
    if (!organizationId) { setLoading(false); return; }
    setLoading(true);
    const result = await apiRequest<Task[]>("/tasks", { organizationId });
    setLoading(false);
    if (result.status !== 200) { setError(apiErrorMessage(result, "Could not load tasks")); return; }
    setTasks(result.json?.data ?? []);
    setError("");
  }, [organizationId]);

  useEffect(() => { void load(); }, [load]);

  async function create(event: FormEvent) {
    event.preventDefault();
    if (!organizationId) return;
    setError("");
    const result = await apiRequest("/tasks", {
      method: "POST", organizationId,
      body: { title, priority, dueDate: dueDate ? new Date(dueDate).toISOString() : undefined },
    });
    if (result.status !== 201) { setError(apiErrorMessage(result, "Could not create task")); return; }
    setTitle(""); setDueDate("");
    await load();
  }

  const visible = tasks.filter((t) => !query.trim() || t.title.toLowerCase().includes(query.trim().toLowerCase()));

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium text-faint">Operations / Tasks</p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-ink">Tasks</h1>
      </div>

      {error && <Card padding="p-4" className="border-red-200 bg-red-50 dark:border-red-500/30 dark:bg-red-500/10"><p className="text-sm font-medium text-red-700 dark:text-red-300">{error}</p></Card>}

      {isPrivileged && (
        <Card>
          <form onSubmit={create} className="grid gap-4 md:grid-cols-[minmax(0,1fr)_160px_200px_auto] md:items-end">
            <div className="space-y-2">
              <label htmlFor="task-title" className="text-sm font-medium text-ink">Task title</label>
              <Input id="task-title" required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Ship the onboarding flow" />
            </div>
            <div className="space-y-2">
              <label htmlFor="task-priority" className="text-sm font-medium text-ink">Priority</label>
              <select id="task-priority" value={priority} onChange={(e) => setPriority(e.target.value as typeof priority)} className="flex h-10 w-full rounded-xl border border-line bg-surface px-3 text-sm text-ink shadow-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary">
                <option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option><option value="urgent">Urgent</option>
              </select>
            </div>
            <div className="space-y-2">
              <label htmlFor="task-due" className="text-sm font-medium text-ink">Due <span className="text-faint">(optional)</span></label>
              <Input id="task-due" type="datetime-local" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
            </div>
            <Button type="submit"><Plus size={16} /> Add task</Button>
          </form>
        </Card>
      )}

      <div className="relative w-full max-w-xs">
        <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-faint" />
        <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search tasks" aria-label="Search tasks"
          className="h-10 w-full rounded-xl border border-line bg-surface py-2 pl-9 pr-3 text-sm text-ink shadow-sm placeholder:text-faint focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary" />
      </div>

      {loading ? (
        <div className="flex h-48 items-center justify-center text-sm text-sub">Loading tasks…</div>
      ) : visible.length === 0 ? (
        <Card padding="p-0"><EmptyState title="No tasks yet" description={query ? `Nothing matches “${query.trim()}”.` : "Create the first task to get work moving."} icon={ListChecks} /></Card>
      ) : (
        <Card padding="p-0" className="overflow-hidden">
          <div className="nice-scroll overflow-x-auto">
            <table className="w-full min-w-[560px] text-left text-sm">
              <thead className="border-b border-line bg-raised/60 text-xs font-semibold text-sub">
                <tr><th className="px-5 py-3.5">Task</th><th className="px-5 py-3.5">Status</th><th className="px-5 py-3.5">Priority</th><th className="px-5 py-3.5">Due</th></tr>
              </thead>
              <tbody>
                {visible.map((task) => (
                  <tr key={task.id} className="border-b border-line/70 transition-colors last:border-0 hover:bg-raised/60">
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-ink">{task.title}</p>
                      {task.description && <p className="mt-0.5 text-xs text-sub">{task.description}</p>}
                    </td>
                    <td className="px-5 py-3.5"><Badge className="capitalize">{task.status}</Badge></td>
                    <td className="px-5 py-3.5"><Badge variant={priorityVariant(task.priority)} className="capitalize">{task.priority}</Badge></td>
                    <td className="px-5 py-3.5 text-xs text-sub">{task.due_date ? new Date(task.due_date).toLocaleDateString() : "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}
