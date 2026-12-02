import { FormEvent, useCallback, useEffect, useState } from "react";
import { Plus, Search, Users } from "lucide-react";
import { supabase } from "../../lib/supabase";
import { useWorkspaceStore } from "../../stores/workspace";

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
    const response = await fetch(`${import.meta.env.VITE_API_BASE_URL ?? "http://localhost:4000/api/v1"}/employees?${params}`, {
      headers: { Authorization: `Bearer ${token}`, "x-organization-id": organizationId }
    });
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
      body: JSON.stringify({ name, email: email || undefined, employeeCode })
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

  return (
    <div>
      <div className="mb-5 flex items-end justify-between gap-4">
        <div><p className="text-xs text-[#747B91]">People / Employees</p><h1 className="mt-1 text-2xl font-semibold">Employees</h1></div>
        <button onClick={() => setOpen(true)} className="flex h-10 items-center gap-2 rounded-lg bg-[#5B5CE2] px-4 text-sm font-medium text-white"><Plus size={16} />Add employee</button>
      </div>
      <div className="overflow-hidden rounded-xl border border-[#E9EBF2] bg-white dark:border-white/10 dark:bg-[#191F30]">
        <div className="flex items-center border-b border-[#E9EBF2] p-4 dark:border-white/10">
          <div className="flex h-10 items-center gap-2 rounded-lg border border-[#E9EBF2] px-3 text-sm text-[#747B91] dark:border-white/10"><Search size={15} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search employees" className="w-48 bg-transparent outline-none" /></div>
        </div>
        {loading ? (
          <div className="grid h-64 place-items-center text-sm text-[#747B91]">Loading employees…</div>
        ) : error ? (
          <div className="grid h-64 place-items-center px-6 text-center"><p className="text-sm text-[#747B91]">{error}</p></div>
        ) : employees.length === 0 ? (
          <div className="grid h-64 place-items-center text-center"><div><div className="mx-auto mb-3 grid h-12 w-12 place-items-center rounded-xl bg-[#EFEEFF] text-[#5B5CE2]"><Users size={20} /></div><p className="font-medium">No employees yet</p><p className="mt-1 text-sm text-[#747B91]">Add the first employee to this workspace.</p></div></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#E9EBF2] text-xs text-[#747B91] dark:border-white/10"><tr><th className="px-5 py-3">Employee</th><th className="px-5 py-3">Code</th><th className="px-5 py-3">Status</th><th className="px-5 py-3">Type</th></tr></thead>
              <tbody>{employees.map((employee) => <tr key={employee.id} className="border-b border-[#E9EBF2] dark:border-white/10"><td className="px-5 py-4"><p className="font-medium">{employee.name}</p><p className="text-xs text-[#747B91]">{employee.email ?? "No email"}</p></td><td className="px-5 py-4">{employee.employee_code}</td><td className="px-5 py-4"><span className="rounded-full bg-[#E9F8F5] px-2 py-1 text-xs text-[#1C8478]">{employee.employment_status}</span></td><td className="px-5 py-4 capitalize">{employee.employment_type.replace("_", " ")}</td></tr>)}</tbody>
            </table>
          </div>
        )}
      </div>
      {open && (
        <div className="fixed inset-0 z-[60] grid place-items-center bg-black/30 p-4">
          <form onSubmit={createEmployee} className="w-full max-w-md rounded-xl bg-white p-6 shadow-soft dark:bg-[#191F30]">
            <h2 className="mb-5 text-lg font-semibold">Add employee</h2>
            <label className="mb-2 block text-sm">Full name</label><input required value={name} onChange={(event) => setName(event.target.value)} className="mb-4 h-11 w-full rounded-lg border border-[#E9EBF2] px-3 dark:border-white/10 dark:bg-[#101522]" />
            <label className="mb-2 block text-sm">Email</label><input type="email" value={email} onChange={(event) => setEmail(event.target.value)} className="mb-4 h-11 w-full rounded-lg border border-[#E9EBF2] px-3 dark:border-white/10 dark:bg-[#101522]" />
            <label className="mb-2 block text-sm">Employee code</label><input required value={employeeCode} onChange={(event) => setEmployeeCode(event.target.value)} className="mb-5 h-11 w-full rounded-lg border border-[#E9EBF2] px-3 dark:border-white/10 dark:bg-[#101522]" />
            <div className="flex justify-end gap-2"><button type="button" onClick={() => setOpen(false)} className="h-10 rounded-lg border border-[#E9EBF2] px-4 text-sm dark:border-white/10">Cancel</button><button className="h-10 rounded-lg bg-[#5B5CE2] px-4 text-sm font-medium text-white">Create employee</button></div>
          </form>
        </div>
      )}
    </div>
  );
}
