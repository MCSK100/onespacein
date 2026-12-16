import { FormEvent, useCallback, useEffect, useState } from "react";
import { Plus, Search, Users } from "lucide-react";
import { supabase } from "../../lib/supabase";
import { useWorkspaceStore } from "../../stores/workspace";
import { Card, Button, Input, Badge, EmptyState } from "@worksphere/ui";

interface Employee {
  id: string;
  name: string;
  email?: string;
  employee_code: string;
  employment_status: string;
  employment_type: string;
}

export default function EmployeesPage() {
  const organizationId = useWorkspaceStore((state) => state.organizationId);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [employeeCode, setEmployeeCode] = useState("");
  const [search, setSearch] = useState("");

  const load = useCallback(async () => {
    if (!supabase || !organizationId) {
      setLoading(false);
      setError("Create or switch to a workspace to load employees.");
      return;
    }
    setLoading(true);
    setError("");
    const session = await supabase.auth.getSession();
    const token = session.data.session?.access_token;
    if (!token) {
      setLoading(false);
      setError("Sign in to continue.");
      return;
    }
    const params = new URLSearchParams({ page: "1", pageSize: "25", search });
    const response = await fetch(
      `${import.meta.env.VITE_API_BASE_URL ?? "http://localhost:4000/api/v1"}/employees?${params}`,
      { headers: { Authorization: `Bearer ${token}`, "x-organization-id": organizationId } }
    );
    const result = await response.json();
    setLoading(false);
    if (!response.ok) {
      setError(result.error?.message ?? "Could not load employees");
      return;
    }
    setEmployees(result.data ?? []);
  }, [organizationId, search]);

  useEffect(() => {
    void load();
  }, [load]);

  async function createEmployee(event: FormEvent) {
    event.preventDefault();
    if (!supabase || !organizationId) return;
    const session = await supabase.auth.getSession();
    const token = session.data.session?.access_token;
    const response = await fetch(`${import.meta.env.VITE_API_BASE_URL ?? "http://localhost:4000/api/v1"}/employees`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}`, "x-organization-id": organizationId },
      body: JSON.stringify({ name, email: email || undefined, employeeCode }),
    });
    const result = await response.json();
    if (!response.ok) {
      setError(result.error?.message ?? "Could not create employee");
      return;
    }
    setOpen(false);
    setName("");
    setEmail("");
    setEmployeeCode("");
    await load();
  }

  const filtered = employees.filter(
    (e) => !search || e.name.toLowerCase().includes(search.toLowerCase()) || e.email?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <p className="text-sm font-medium text-faint">People / Employees</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-ink">Employees</h1>
        </div>
        <Button onClick={() => setOpen(true)} className="shrink-0 px-4 sm:self-center">
          <Plus size={16} /> Add employee
        </Button>
      </div>

      {error && (
        <Card padding="p-4" className="border-red-200 bg-red-50 dark:border-red-500/30 dark:bg-red-500/10">
          <p className="text-sm font-medium text-red-700 dark:text-red-300">{error}</p>
        </Card>
      )}

      <Card padding="p-0" className="overflow-hidden">
        <div className="border-b border-line p-4">
          <div className="relative w-full max-w-xs">
            <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-faint" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search employees"
              aria-label="Search employees"
              className="h-10 w-full rounded-xl border border-line bg-canvas py-2 pl-9 pr-3 text-sm text-ink shadow-sm transition-colors placeholder:text-faint focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>
        </div>

        {loading ? (
          <div className="flex h-64 items-center justify-center text-sm text-sub">Loading employees…</div>
        ) : error ? (
          <div className="flex h-64 items-center justify-center px-6 text-center text-sm text-sub">{error}</div>
        ) : filtered.length === 0 ? (
          <EmptyState title="No employees yet" description="Add the first employee to this workspace." icon={Users} />
        ) : (
          <div className="nice-scroll overflow-x-auto">
            <table className="w-full min-w-[560px] text-left text-sm">
              <thead className="border-b border-line bg-raised/60 text-xs font-semibold text-sub">
                <tr>
                  <th className="px-5 py-3.5">Employee</th>
                  <th className="px-5 py-3.5">Code</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5">Type</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((employee) => (
                  <tr key={employee.id} className="border-b border-line/70 transition-colors last:border-0 hover:bg-raised/60">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-primary-soft text-xs font-bold text-primary">
                          {employee.name.charAt(0).toUpperCase()}
                        </span>
                        <span className="min-w-0 leading-tight">
                          <span className="block truncate font-semibold text-ink">{employee.name}</span>
                          <span className="mt-0.5 block truncate text-xs text-sub">{employee.email ?? "No email"}</span>
                        </span>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 font-mono text-xs text-sub">{employee.employee_code}</td>
                    <td className="px-5 py-3.5">
                      <Badge variant="success" className="text-xs capitalize">{employee.employment_status}</Badge>
                    </td>
                    <td className="px-5 py-3.5 text-xs capitalize text-sub">{employee.employment_type.replace("_", " ")}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {open && (
        <div className="fixed inset-0 z-[60] grid place-items-center bg-black/40 p-4 backdrop-blur-[2px]" onClick={() => setOpen(false)}>
          <Card className="w-full max-w-md shadow-large" >
            <form onSubmit={createEmployee} className="space-y-4" onClick={(e) => e.stopPropagation()}>
              <h2 className="text-lg font-bold tracking-tight text-ink">Add employee</h2>
              <div className="space-y-2">
                <label htmlFor="employee-name" className="text-sm font-medium text-ink">Full name</label>
                <Input id="employee-name" required value={name} onChange={(e) => setName(e.target.value)} />
              </div>
              <div className="space-y-2">
                <label htmlFor="employee-email" className="text-sm font-medium text-ink">Email</label>
                <Input id="employee-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
              </div>
              <div className="space-y-2">
                <label htmlFor="employee-code" className="text-sm font-medium text-ink">Employee code</label>
                <Input id="employee-code" required value={employeeCode} onChange={(e) => setEmployeeCode(e.target.value)} />
              </div>
              <div className="flex justify-end gap-3 pt-4">
                <button type="button" onClick={() => setOpen(false)} className="h-10 rounded-xl px-4 text-sm font-semibold text-sub transition-colors hover:bg-raised hover:text-ink">
                  Cancel
                </button>
                <Button type="submit" className="px-5">Create employee</Button>
              </div>
            </form>
          </Card>
        </div>
      )}
    </div>
  );
}
