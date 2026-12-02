import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useCallback, useEffect, useState } from "react";
import { Plus, Search, Users } from "lucide-react";
import { supabase } from "../../lib/supabase";
import { useWorkspaceStore } from "../../stores/workspace";
export default function EmployeesPage() {
    const organizationId = useWorkspaceStore((state) => state.organizationId);
    const [employees, setEmployees] = useState([]);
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
    async function createEmployee(event) {
        event.preventDefault();
        if (!supabase || !organizationId)
            return;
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
    return (_jsxs("div", { children: [_jsxs("div", { className: "mb-5 flex items-end justify-between gap-4", children: [_jsxs("div", { children: [_jsx("p", { className: "text-xs text-[#747B91]", children: "People / Employees" }), _jsx("h1", { className: "mt-1 text-2xl font-semibold", children: "Employees" })] }), _jsxs("button", { onClick: () => setOpen(true), className: "flex h-10 items-center gap-2 rounded-lg bg-[#5B5CE2] px-4 text-sm font-medium text-white", children: [_jsx(Plus, { size: 16 }), "Add employee"] })] }), _jsxs("div", { className: "overflow-hidden rounded-xl border border-[#E9EBF2] bg-white dark:border-white/10 dark:bg-[#191F30]", children: [_jsx("div", { className: "flex items-center border-b border-[#E9EBF2] p-4 dark:border-white/10", children: _jsxs("div", { className: "flex h-10 items-center gap-2 rounded-lg border border-[#E9EBF2] px-3 text-sm text-[#747B91] dark:border-white/10", children: [_jsx(Search, { size: 15 }), _jsx("input", { value: search, onChange: (event) => setSearch(event.target.value), placeholder: "Search employees", className: "w-48 bg-transparent outline-none" })] }) }), loading ? (_jsx("div", { className: "grid h-64 place-items-center text-sm text-[#747B91]", children: "Loading employees\u2026" })) : error ? (_jsx("div", { className: "grid h-64 place-items-center px-6 text-center", children: _jsx("p", { className: "text-sm text-[#747B91]", children: error }) })) : employees.length === 0 ? (_jsx("div", { className: "grid h-64 place-items-center text-center", children: _jsxs("div", { children: [_jsx("div", { className: "mx-auto mb-3 grid h-12 w-12 place-items-center rounded-xl bg-[#EFEEFF] text-[#5B5CE2]", children: _jsx(Users, { size: 20 }) }), _jsx("p", { className: "font-medium", children: "No employees yet" }), _jsx("p", { className: "mt-1 text-sm text-[#747B91]", children: "Add the first employee to this workspace." })] }) })) : (_jsx("div", { className: "overflow-x-auto", children: _jsxs("table", { className: "w-full text-left text-sm", children: [_jsx("thead", { className: "border-b border-[#E9EBF2] text-xs text-[#747B91] dark:border-white/10", children: _jsxs("tr", { children: [_jsx("th", { className: "px-5 py-3", children: "Employee" }), _jsx("th", { className: "px-5 py-3", children: "Code" }), _jsx("th", { className: "px-5 py-3", children: "Status" }), _jsx("th", { className: "px-5 py-3", children: "Type" })] }) }), _jsx("tbody", { children: employees.map((employee) => _jsxs("tr", { className: "border-b border-[#E9EBF2] dark:border-white/10", children: [_jsxs("td", { className: "px-5 py-4", children: [_jsx("p", { className: "font-medium", children: employee.name }), _jsx("p", { className: "text-xs text-[#747B91]", children: employee.email ?? "No email" })] }), _jsx("td", { className: "px-5 py-4", children: employee.employee_code }), _jsx("td", { className: "px-5 py-4", children: _jsx("span", { className: "rounded-full bg-[#E9F8F5] px-2 py-1 text-xs text-[#1C8478]", children: employee.employment_status }) }), _jsx("td", { className: "px-5 py-4 capitalize", children: employee.employment_type.replace("_", " ") })] }, employee.id)) })] }) }))] }), open && (_jsx("div", { className: "fixed inset-0 z-[60] grid place-items-center bg-black/30 p-4", children: _jsxs("form", { onSubmit: createEmployee, className: "w-full max-w-md rounded-xl bg-white p-6 shadow-soft dark:bg-[#191F30]", children: [_jsx("h2", { className: "mb-5 text-lg font-semibold", children: "Add employee" }), _jsx("label", { className: "mb-2 block text-sm", children: "Full name" }), _jsx("input", { required: true, value: name, onChange: (event) => setName(event.target.value), className: "mb-4 h-11 w-full rounded-lg border border-[#E9EBF2] px-3 dark:border-white/10 dark:bg-[#101522]" }), _jsx("label", { className: "mb-2 block text-sm", children: "Email" }), _jsx("input", { type: "email", value: email, onChange: (event) => setEmail(event.target.value), className: "mb-4 h-11 w-full rounded-lg border border-[#E9EBF2] px-3 dark:border-white/10 dark:bg-[#101522]" }), _jsx("label", { className: "mb-2 block text-sm", children: "Employee code" }), _jsx("input", { required: true, value: employeeCode, onChange: (event) => setEmployeeCode(event.target.value), className: "mb-5 h-11 w-full rounded-lg border border-[#E9EBF2] px-3 dark:border-white/10 dark:bg-[#101522]" }), _jsxs("div", { className: "flex justify-end gap-2", children: [_jsx("button", { type: "button", onClick: () => setOpen(false), className: "h-10 rounded-lg border border-[#E9EBF2] px-4 text-sm dark:border-white/10", children: "Cancel" }), _jsx("button", { className: "h-10 rounded-lg bg-[#5B5CE2] px-4 text-sm font-medium text-white", children: "Create employee" })] })] }) }))] }));
}
