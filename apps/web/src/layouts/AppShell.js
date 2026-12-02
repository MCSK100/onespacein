import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useCallback, useEffect, useState } from "react";
import { NavLink, Outlet } from "react-router-dom";
import { AlertCircle, BarChart3, BriefcaseBusiness, CalendarDays, CheckSquare2, CircleGauge, GraduationCap, LayoutGrid, Megaphone, Menu, Search, Settings2, TicketCheck, Users, Video, X } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabase";
import { useWorkspaceStore } from "../stores/workspace";
import { defaultCompanySettings, parseCompanySettings, products } from "../lib/productCatalog";
const apiBase = (import.meta.env.VITE_API_BASE_URL ?? "http://localhost:4000/api/v1").replace(/\/+$/, "");
const sections = [
    { title: "WORKSPACE", items: [
            ["overview", "Overview", CircleGauge], ["activity", "Activity Feed", LayoutGrid],
            ["calendar", "Calendar", CalendarDays], ["announcements", "Announcements", Megaphone]
        ] },
    { title: "PEOPLE", items: [
            ["employees", "Employees", Users], ["departments", "Departments", BriefcaseBusiness],
            ["teams", "Teams", LayoutGrid], ["organization-chart", "Organization Chart", BarChart3],
            ["employee-onboarding", "Onboarding", CheckSquare2]
        ] },
    { title: "OPERATIONS", items: [
            ["attendance", "Attendance", CheckSquare2], ["leave", "Leave Management", CalendarDays],
            ["timesheets", "Timesheets", BarChart3], ["projects", "Projects", BriefcaseBusiness],
            ["boards", "Kanban Boards", LayoutGrid], ["tasks", "Tasks", CheckSquare2],
            ["tickets", "Tickets", TicketCheck]
        ] },
    { title: "LEARNING", items: [
            ["courses", "Courses", GraduationCap], ["learning-paths", "Learning Paths", BarChart3],
            ["assignments", "Assignments", CheckSquare2], ["certificates", "Certificates", BarChart3]
        ] },
    { title: "COLLABORATION", items: [
            ["meetings", "Meetings", Video], ["recordings", "Meeting Recordings", Video],
            ["discussions", "Team Discussions", Users]
        ] },
    { title: "GROWTH", items: [
            ["skills", "Skills", BarChart3], ["levels", "Employee Levels", BarChart3],
            ["goals", "Goals", CheckSquare2], ["reviews", "Performance Reviews", CheckSquare2]
        ] },
    { title: "INTELLIGENCE", items: [
            ["assistant", "AI Assistant", CircleGauge], ["automations", "Automations", Settings2],
            ["reports", "Reports", BarChart3], ["analytics", "Analytics", BarChart3]
        ] },
    { title: "ADMINISTRATION", items: [
            ["settings", "Products & Policies", Settings2], ["roles", "Roles and Permissions", Users],
            ["integrations", "Integrations", Settings2], ["billing", "Subscription and Billing", BriefcaseBusiness]
        ] }
];
export default function AppShell() {
    const [collapsed, setCollapsed] = useState(false);
    const [mobileOpen, setMobileOpen] = useState(false);
    const [workspaceName, setWorkspaceName] = useState("Personal workspace");
    const [organizations, setOrganizations] = useState([]);
    const [workspaceError, setWorkspaceError] = useState("");
    const organizationId = useWorkspaceStore((state) => state.organizationId);
    const setOrganizationId = useWorkspaceStore((state) => state.setOrganizationId);
    const settings = useWorkspaceStore((state) => state.settings);
    const setSettings = useWorkspaceStore((state) => state.setSettings);
    const navigate = useNavigate();
    useEffect(() => {
        document.title = "Your company workspace — WorkSphere";
        let robots = document.querySelector('meta[name="robots"]');
        if (!robots) {
            robots = document.createElement("meta");
            robots.name = "robots";
            document.head.append(robots);
        }
        robots.content = "noindex,nofollow";
    }, []);
    const loadSettings = useCallback(async (id, token) => {
        const response = await fetch(`${apiBase}/organizations/settings`, {
            headers: { Authorization: `Bearer ${token}`, "x-organization-id": id }
        });
        const result = await response.json();
        if (!response.ok)
            throw new Error(result.error?.message ?? "Could not load company settings.");
        setSettings(parseCompanySettings(result.data.settings));
    }, [setSettings]);
    useEffect(() => {
        if (!supabase)
            return;
        let active = true;
        void (async () => {
            try {
                const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
                if (sessionError)
                    throw sessionError;
                const token = sessionData.session?.access_token;
                if (!token) {
                    navigate("/sign-in", { replace: true });
                    return;
                }
                const response = await fetch(`${apiBase}/organizations`, { headers: { Authorization: `Bearer ${token}` } });
                const result = await response.json();
                if (!response.ok)
                    throw new Error(result.error?.message ?? "Could not load your workspaces.");
                const available = (result.data ?? []).map((membership) => {
                    const organization = Array.isArray(membership.organizations) ? membership.organizations[0] : membership.organizations;
                    return organization ? { id: organization.id, name: organization.name } : null;
                }).filter((organization) => Boolean(organization));
                if (!active)
                    return;
                setOrganizations(available);
                if (available.length === 0) {
                    setOrganizationId(null);
                    setSettings(defaultCompanySettings);
                    navigate("/onboarding", { replace: true });
                    return;
                }
                const selected = available.find((organization) => organization.id === useWorkspaceStore.getState().organizationId) ?? available[0];
                setWorkspaceName(selected.name);
                if (selected.id !== useWorkspaceStore.getState().organizationId)
                    setOrganizationId(selected.id);
                await loadSettings(selected.id, token);
                if (active)
                    setWorkspaceError("");
            }
            catch (loadError) {
                if (active)
                    setWorkspaceError(loadError instanceof Error ? loadError.message : "Could not load your workspace.");
            }
        })();
        return () => { active = false; };
    }, [loadSettings, navigate, setOrganizationId, setSettings]);
    async function switchWorkspace(id) {
        const selected = organizations.find((organization) => organization.id === id);
        if (!selected || !supabase)
            return;
        setOrganizationId(selected.id);
        setWorkspaceName(selected.name);
        setWorkspaceError("");
        try {
            const { data, error } = await supabase.auth.getSession();
            if (error)
                throw error;
            const token = data.session?.access_token;
            if (!token)
                throw new Error("Your session has expired. Sign in again.");
            await loadSettings(id, token);
        }
        catch (loadError) {
            setWorkspaceError(loadError instanceof Error ? loadError.message : "Could not load the selected workspace.");
        }
    }
    async function signOut() {
        const { error } = await supabase?.auth.signOut() ?? { error: null };
        if (error) {
            setWorkspaceError(error.message);
            return;
        }
        setOrganizationId(null);
        setSettings(defaultCompanySettings);
        navigate("/sign-in", { replace: true });
    }
    const visibleSections = sections.map((section) => ({
        ...section,
        items: section.items.filter(([path]) => {
            const product = products.find((entry) => entry.routes.some((route) => route === path));
            return !product || settings.products[product.id];
        })
    })).filter((section) => section.items.length > 0);
    return (_jsxs("div", { className: "min-h-screen bg-[#F7F8FC] text-[#20243A]", children: [mobileOpen && _jsx("button", { "aria-label": "Close navigation", className: "fixed inset-0 z-40 bg-black/30 lg:hidden", onClick: () => setMobileOpen(false) }), _jsxs("aside", { className: `fixed inset-y-0 left-0 z-50 flex flex-col border-r border-[#E9EBF2] bg-white transition-all ${collapsed ? "w-[76px]" : "w-[248px]"} ${mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}`, children: [_jsxs("div", { className: "flex h-16 items-center justify-between px-4", children: [_jsxs("div", { className: "flex items-center gap-2 overflow-hidden", children: [_jsx("div", { className: "grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#315B45] text-sm font-bold text-white", children: "W" }), !collapsed && _jsx("span", { className: "font-semibold tracking-tight", children: "WorkSphere" })] }), _jsx("button", { className: "hidden text-[#747B91] lg:block", onClick: () => setCollapsed((value) => !value), "aria-label": "Collapse sidebar", children: _jsx(Menu, { size: 18 }) }), _jsx("button", { className: "lg:hidden", onClick: () => setMobileOpen(false), "aria-label": "Close sidebar", children: _jsx(X, { size: 18 }) })] }), _jsx("div", { className: "mx-3 mb-3", children: organizations.length > 1 && !collapsed ? _jsxs("label", { className: "block", children: [_jsx("span", { className: "sr-only", children: "Switch workspace" }), _jsxs("select", { value: organizationId ?? "", onChange: (event) => void switchWorkspace(event.target.value), className: "h-11 w-full rounded-lg border border-[#E9EBF2] bg-white px-3 text-sm text-[#3D5142]", children: [_jsx("option", { value: "", disabled: true, children: "Choose workspace" }), organizations.map((organization) => _jsx("option", { value: organization.id, children: organization.name }, organization.id))] })] }) : _jsx("div", { className: `flex h-11 items-center rounded-lg border border-[#E9EBF2] px-3 text-sm ${collapsed ? "justify-center" : "justify-between"}`, children: !collapsed && _jsxs("span", { children: [_jsx("span", { className: "block text-xs text-[#747B91]", children: "Workspace" }), _jsx("strong", { className: "block max-w-[170px] truncate text-[#3D5142]", children: workspaceName })] }) }) }), _jsx("nav", { className: "flex-1 overflow-y-auto px-3 pb-4", children: visibleSections.map((section) => (_jsxs("div", { className: "mb-4", children: [!collapsed && _jsx("p", { className: "mb-1 px-2 text-[10px] font-bold tracking-[0.12em] text-[#9AA1B4]", children: section.title }), section.items.map(([path, label, Icon]) => (_jsxs(NavLink, { to: `/${path}`, onClick: () => setMobileOpen(false), className: ({ isActive }) => `mb-0.5 flex h-9 items-center gap-3 rounded-lg px-2 text-sm transition ${isActive ? "bg-[#EFF4EF] font-medium text-[#315B45]" : "text-[#747B91] hover:bg-[#F7F8FC] hover:text-[#20243A]"} ${collapsed ? "justify-center" : ""}`, title: collapsed ? label : undefined, children: [_jsx(Icon, { size: 17 }), !collapsed && _jsx("span", { children: label })] }, path)))] }, section.title))) })] }), _jsxs("main", { className: `min-h-screen transition-all ${collapsed ? "lg:pl-[76px]" : "lg:pl-[248px]"}`, children: [_jsxs("header", { className: "sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[#E9EBF2] bg-white/95 px-4 backdrop-blur md:px-7", children: [_jsxs("div", { className: "flex items-center gap-3", children: [_jsx("button", { className: "lg:hidden", onClick: () => setMobileOpen(true), "aria-label": "Open navigation", children: _jsx(Menu, { size: 20 }) }), _jsxs("div", { className: "hidden items-center gap-2 rounded-lg bg-[#F7F8FC] px-3 py-2 text-sm text-[#747B91] md:flex", children: [_jsx(Search, { size: 16 }), _jsx("span", { children: "Search workspace" }), _jsx("kbd", { className: "ml-8 text-xs", children: "\u2318 K" })] })] }), _jsxs("div", { className: "flex items-center gap-2", children: [_jsx(NavLink, { to: "/settings", className: "hidden rounded-lg border border-[#E9EBF2] px-3 py-2 text-xs font-medium text-[#526457] sm:inline-flex", children: "Company settings" }), _jsx("button", { onClick: () => void signOut(), className: "grid h-9 w-9 place-items-center rounded-full bg-[#EFF4EF] text-sm font-semibold text-[#315B45]", title: "Sign out", "aria-label": "Sign out", children: "SO" })] })] }), workspaceError && _jsxs("p", { role: "alert", className: "mx-4 mt-4 flex items-center gap-2 rounded-lg border border-[#F0D0C9] bg-[#FFF6F3] px-4 py-3 text-sm text-[#9A5145] md:mx-7", children: [_jsx(AlertCircle, { size: 16 }), workspaceError] }), _jsx("div", { className: "p-4 md:p-7", children: _jsx(Outlet, {}) })] })] }));
}
