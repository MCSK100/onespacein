import { FormEvent, useCallback, useEffect, useState } from "react";
import { Plus, Search, Users } from "lucide-react";
import { supabase } from "../../lib/supabase";
import { useWorkspaceStore } from "../../stores/workspace";
import { Card, Button, Input, Badge, EmptyState, Separator } from "@worksphere/ui";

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
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <p className="text-xs font-medium tracking-wider text-[#9CA3AF] uppercase">People / Employees</p>
          <h1 className="mt-1 text-2xl font-semibold text-[#111827] tracking-tight">Employees</h1>
        </div>
        <Button onClick={() => setOpen(true)} className="px-8">
          <Plus size={16} className="mr-2" /> Add employee
        </Button>
      </div>

      {error && (
        <Card className="border-[#FCA5A5] bg-[#FEF2F2]">
          <p className="text-sm text-[#991B1B]">{error}</p>
        </Card>
      )}

      <Card>
        <div className="flex items-center gap-3 mb-5">
          <div className="flex h-10 items-center gap-2 rounded-lg border border-[#E5E7EB] bg-white px-3 text-sm text-[#6B7280] focus-within:ring-1 focus-within:ring-[#0F766E] focus-within:border-[#0F766E]">
            <Search size={15} className="shrink-0" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search employees"
              className="w-48 bg-transparent outline-none text-sm text-[#111827]"
            />
          </div>
        </div>

        {loading ? (
          <div className="h-64 flex items-center justify-center text-sm text-[#6B7280]">Loading employees…</div>
        ) : error ? (
          <div className="h-64 flex items-center justify-center px-6 text-center text-sm text-[#6B7280]">{error}</div>
        ) : filtered.length === 0 ? (
          <EmptyState title="No employees yet" description="Add the first employee to this workspace." icon={Users} />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#E5E7EB] text-xs font-medium text-[#6B7280] uppercase tracking-wider">
                <tr>
                  <th className="px-5 py-4">Employee</th>
                  <th className="px-5 py-4">Code</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4">Type</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((employee) => (
                  <tr key={employee.id} className="border-b border-[#F3F4F6] hover:bg-[#F9FAFB] transition-colors">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex shrink-0 rounded-full border border-[#E5E7EB] bg-[#E5E7EB] text-[#6B7280] font-medium items-center justify-center h-8 w-8 text-xs">
                          {employee.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-medium text-[#111827]">{employee.name}</p>
                          <p className="text-xs text-[#6B7280]">{employee.email ?? "No email"}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4 font-mono text-xs text-[#6B7280]">{employee.employee_code}</td>
                    <td className="px-5 py-4">
                      <Badge variant="success" className="text-xs">{employee.employment_status}</Badge>
                    </td>
                    <td className="px-5 py-4 text-xs text-[#6B7280] capitalize">{employee.employment_type.replace("_", " ")}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {open && (
        <div className="fixed inset-0 z-[60] grid place-items-center bg-black/20 p-4">
          <Card className="w-full max-w-md p-6 shadow-lg">
            <form onSubmit={createEmployee} className="space-y-4">
              <h2 className="text-lg font-semibold text-[#111827]">Add employee</h2>
              <div className="space-y-2">
                <label className="text-xs font-medium text-[#111827]">Full name</label>
                <Input required value={name} onChange={(e) => setName(e.target.value)} />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-medium text-[#111827]">Email</label>
                <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-medium text-[#111827]">Employee code</label>
                <Input required value={employeeCode} onChange={(e) => setEmployeeCode(e.target.value)} />
              </div>
              <div className="flex justify-end gap-3 pt-4">
                <button type="button" onClick={() => setOpen(false)} className="px-4 py-2 rounded-lg text-sm font-medium text-[#6B7280] hover:bg-[#F3F4F6] transition-colors">
                  Cancel
                </button>
                <Button type="submit" className="px-6">Create employee</Button>
              </div>
            </form>
          </Card>
        </div>
      )}
    </div>
  );
}
