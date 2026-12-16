import { FormEvent, useCallback, useEffect, useState } from "react";
import { Building2, Plus } from "lucide-react";
import { useWorkspaceStore } from "../../stores/workspace";
import { apiErrorMessage, apiRequest } from "../../lib/api";
import { useMyRoles } from "../../lib/useRoles";
import { Button, Card, EmptyState, Input } from "@worksphere/ui";

interface Department { id: string; name: string; description: string | null }

export default function DepartmentsPage() {
  const organizationId = useWorkspaceStore((state) => state.organizationId);
  const { isPrivileged } = useMyRoles();
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  const load = useCallback(async () => {
    if (!organizationId) { setLoading(false); return; }
    setLoading(true);
    const result = await apiRequest<Department[]>("/departments", { organizationId });
    setLoading(false);
    if (result.status !== 200) { setError(apiErrorMessage(result, "Could not load departments")); return; }
    setDepartments(result.json?.data ?? []);
    setError("");
  }, [organizationId]);

  useEffect(() => { void load(); }, [load]);

  async function create(event: FormEvent) {
    event.preventDefault();
    if (!organizationId) return;
    setError("");
    const result = await apiRequest("/departments", { method: "POST", organizationId, body: { name, description: description || undefined } });
    if (result.status !== 201) { setError(apiErrorMessage(result, "Could not create department")); return; }
    setName(""); setDescription("");
    await load();
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium text-faint">People / Departments</p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-ink">Departments</h1>
      </div>

      {error && <Card padding="p-4" className="border-red-200 bg-red-50 dark:border-red-500/30 dark:bg-red-500/10"><p className="text-sm font-medium text-red-700 dark:text-red-300">{error}</p></Card>}

      {isPrivileged && (
        <Card>
          <form onSubmit={create} className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] sm:items-end">
            <div className="space-y-2">
              <label htmlFor="dept-name" className="text-sm font-medium text-ink">Department name</label>
              <Input id="dept-name" required value={name} onChange={(e) => setName(e.target.value)} placeholder="Engineering" />
            </div>
            <div className="space-y-2">
              <label htmlFor="dept-desc" className="text-sm font-medium text-ink">Description <span className="text-faint">(optional)</span></label>
              <Input id="dept-desc" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="What this team owns" />
            </div>
            <Button type="submit"><Plus size={16} /> Add department</Button>
          </form>
        </Card>
      )}

      {loading ? (
        <div className="flex h-48 items-center justify-center text-sm text-sub">Loading departments…</div>
      ) : departments.length === 0 ? (
        <Card padding="p-0"><EmptyState title="No departments yet" description="Add the first department to structure your workspace." icon={Building2} /></Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {departments.map((dept) => (
            <Card key={dept.id} hover>
              <span className="mb-3 grid h-11 w-11 place-items-center rounded-xl bg-primary-soft text-primary"><Building2 size={20} /></span>
              <h3 className="text-base font-bold tracking-tight text-ink">{dept.name}</h3>
              <p className="mt-1 text-sm leading-relaxed text-sub">{dept.description || "No description yet."}</p>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
