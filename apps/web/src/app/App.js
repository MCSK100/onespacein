import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useEffect, useState } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import AppShell from "../layouts/AppShell";
import Dashboard from "../modules/dashboard/Dashboard";
import ModulePage from "../modules/shared/ModulePage";
import AuthPage from "../modules/auth/AuthPage";
import OrganizationCreate from "../modules/organizations/OrganizationCreate";
import CompanySettingsPage from "../modules/organizations/CompanySettingsPage";
import EmployeesPage from "../modules/people/EmployeesPage";
import { supabase } from "../lib/supabase";
import { LandingPage, LegalPage, NotFoundPage, PricingPage } from "../modules/public/PublicPages";
import { products } from "../lib/productCatalog";
import { useWorkspaceStore } from "../stores/workspace";
const moduleRoutes = [
    "activity", "calendar", "announcements", "employees", "departments", "teams",
    "organization-chart", "employee-onboarding", "attendance", "leave", "timesheets",
    "projects", "boards", "tasks", "tickets", "courses", "learning-paths",
    "assignments", "assessments", "certificates", "meetings", "recordings",
    "discussions", "skills", "levels", "goals", "reviews", "assistant",
    "automations", "reports", "analytics", "settings", "roles", "integrations",
    "billing"
];
export default function App() {
    return (_jsxs(Routes, { children: [_jsx(Route, { path: "/", element: _jsx(LandingPage, {}) }), _jsx(Route, { path: "/pricing", element: _jsx(PricingPage, {}) }), _jsx(Route, { path: "/privacy", element: _jsx(LegalPage, { kind: "privacy" }) }), _jsx(Route, { path: "/terms", element: _jsx(LegalPage, { kind: "terms" }) }), _jsx(Route, { path: "/sign-in", element: _jsx(PublicOnly, { children: _jsx(AuthPage, { mode: "sign-in" }) }) }), _jsx(Route, { path: "/sign-up", element: _jsx(PublicOnly, { children: _jsx(AuthPage, { mode: "sign-up" }) }) }), _jsx(Route, { path: "/reset-password", element: _jsx(AuthPage, { mode: "reset-password" }) }), _jsx(Route, { path: "/onboarding", element: _jsx(ProtectedRoute, { children: _jsx(OrganizationCreate, {}) }) }), _jsxs(Route, { element: _jsx(ProtectedRoute, { children: _jsx(AppShell, {}) }), children: [_jsx(Route, { path: "/overview", element: _jsx(Dashboard, {}) }), _jsx(Route, { path: "/employees", element: _jsx(ProductEnabled, { product: "people", children: _jsx(EmployeesPage, {}) }) }), _jsx(Route, { path: "/settings", element: _jsx(CompanySettingsPage, {}) }), _jsx(Route, { path: "/company-settings", element: _jsx(CompanySettingsPage, {}) }), moduleRoutes.filter((module) => module !== "settings" && module !== "employees").map((module) => {
                        const product = products.find((entry) => entry.routes.some((route) => route === module));
                        const page = _jsx(ModulePage, { title: module });
                        return _jsx(Route, { path: `/${module}`, element: product ? _jsx(ProductEnabled, { product: product.id, children: page }) : page }, module);
                    })] }), _jsx(Route, { path: "*", element: _jsx(NotFoundPage, {}) })] }));
}
function ProtectedRoute({ children }) {
    const location = useLocation();
    const [state, setState] = useState(() => supabase ? "loading" : "anonymous");
    useEffect(() => {
        if (!supabase)
            return;
        void supabase.auth.getSession().then(({ data, error }) => {
            setState(error ? "error" : data.session ? "authenticated" : "anonymous");
        }).catch(() => setState("error"));
    }, []);
    if (state === "loading")
        return _jsx(RouteLoading, {});
    if (state === "error")
        return _jsx(RouteError, {});
    if (state === "anonymous")
        return _jsx(Navigate, { to: "/sign-in", replace: true, state: { from: location.pathname } });
    return _jsx(_Fragment, { children: children });
}
function ProductEnabled({ product, children }) {
    const settings = useWorkspaceStore((state) => state.settings);
    const settingsLoaded = useWorkspaceStore((state) => state.settingsLoaded);
    if (!settingsLoaded)
        return _jsx(RouteLoading, {});
    if (!settings.products[product])
        return _jsx(Navigate, { to: "/settings", replace: true });
    return _jsx(_Fragment, { children: children });
}
function PublicOnly({ children }) {
    const [authenticated, setAuthenticated] = useState(() => supabase ? null : false);
    useEffect(() => {
        if (!supabase)
            return;
        void supabase.auth.getSession().then(({ data, error }) => setAuthenticated(error ? "error" : Boolean(data.session))).catch(() => setAuthenticated("error"));
    }, []);
    if (authenticated === null)
        return _jsx(RouteLoading, {});
    if (authenticated === "error")
        return _jsx(RouteError, {});
    return authenticated ? _jsx(Navigate, { to: "/overview", replace: true }) : _jsx(_Fragment, { children: children });
}
function RouteLoading() {
    return (_jsx("main", { className: "grid min-h-screen place-items-center bg-[#F7F8FC] text-sm text-[#747B91] dark:bg-[#101522]", children: "Loading WorkSphere\u2026" }));
}
function RouteError() {
    return _jsx("main", { className: "grid min-h-screen place-items-center bg-[#F7F8F5] px-5 text-center text-sm text-[#748077]", children: "Could not verify your session. Refresh the page or try again." });
}
