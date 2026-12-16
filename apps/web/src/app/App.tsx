import { useEffect, useState, type ReactNode } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import AppShell from "../layouts/AppShell";
import Dashboard from "../modules/dashboard/Dashboard";
import ModulePage from "../modules/shared/ModulePage";
import AuthPage from "../modules/auth/AuthPage";
import OrganizationCreate from "../modules/organizations/OrganizationCreate";
import CompanySettingsPage from "../modules/organizations/CompanySettingsPage";
import EmployeesPage from "../modules/people/EmployeesPage";
import DepartmentsPage from "../modules/people/DepartmentsPage";
import TasksPage from "../modules/operations/TasksPage";
import CoursesPage from "../modules/learning/CoursesPage";
import LmsSettingsPage from "../modules/learning/LmsSettingsPage";
import RolesPage from "../modules/admin/RolesPage";
import JoinPage from "../modules/auth/JoinPage";
import { supabase } from "../lib/supabase";
import { LandingPage, LegalPage, NotFoundPage, PricingPage } from "../modules/public/PublicPages";
import { products, type ProductId } from "../lib/productCatalog";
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
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/pricing" element={<PricingPage />} />
      <Route path="/privacy" element={<LegalPage kind="privacy" />} />
      <Route path="/terms" element={<LegalPage kind="terms" />} />
      <Route path="/sign-in" element={<PublicOnly><AuthPage mode="sign-in" /></PublicOnly>} />
      <Route path="/sign-up" element={<PublicOnly><AuthPage mode="sign-up" /></PublicOnly>} />
      <Route path="/reset-password" element={<AuthPage mode="reset-password" />} />
      <Route path="/join" element={<JoinPage />} />
      <Route path="/onboarding" element={<ProtectedRoute><OrganizationCreate /></ProtectedRoute>} />
      <Route element={<ProtectedRoute><AppShell /></ProtectedRoute>}>
        <Route path="/overview" element={<Dashboard />} />
        <Route path="/employees" element={<ProductEnabled product="people"><EmployeesPage /></ProductEnabled>} />
        <Route path="/departments" element={<ProductEnabled product="people"><DepartmentsPage /></ProductEnabled>} />
        <Route path="/tasks" element={<ProductEnabled product="operations"><TasksPage /></ProductEnabled>} />
        <Route path="/courses" element={<ProductEnabled product="learning"><CoursesPage /></ProductEnabled>} />
        <Route path="/roles" element={<RolesPage />} />
        <Route path="/lms-settings" element={<LmsSettingsPage />} />
        <Route path="/settings" element={<CompanySettingsPage />} />
        <Route path="/company-settings" element={<CompanySettingsPage />} />
        {moduleRoutes.filter((module) => !["settings", "employees", "departments", "tasks", "courses", "roles"].includes(module)).map((module) => {
          const product = products.find((entry) => entry.routes.some((route) => route === module));
          const page = <ModulePage title={module} />;
          return <Route key={module} path={`/${module}`} element={product ? <ProductEnabled product={product.id}>{page}</ProductEnabled> : page} />;
        })}
      </Route>
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}

function ProtectedRoute({ children }: { children: ReactNode }) {
  const location = useLocation();
  const [state, setState] = useState<"loading" | "authenticated" | "anonymous" | "error">(() => supabase ? "loading" : "anonymous");

  useEffect(() => {
    if (!supabase) return;
    void supabase.auth.getSession().then(({ data, error }) => {
      setState(error ? "error" : data.session ? "authenticated" : "anonymous");
    }).catch(() => setState("error"));
  }, []);

  if (state === "loading") return <RouteLoading />;
  if (state === "error") return <RouteError />;
  if (state === "anonymous") return <Navigate to="/sign-in" replace state={{ from: location.pathname }} />;
  return <>{children}</>;
}

function ProductEnabled({ product, children }: { product: ProductId; children: ReactNode }) {
  const settings = useWorkspaceStore((state) => state.settings);
  const settingsLoaded = useWorkspaceStore((state) => state.settingsLoaded);
  if (!settingsLoaded) return <RouteLoading />;
  if (!settings.products[product]) return <Navigate to="/settings" replace />;
  return <>{children}</>;
}

function PublicOnly({ children }: { children: ReactNode }) {
  const [authenticated, setAuthenticated] = useState<boolean | null | "error">(() => supabase ? null : false);

  useEffect(() => {
    if (!supabase) return;
    void supabase.auth.getSession().then(({ data, error }) => setAuthenticated(error ? "error" : Boolean(data.session))).catch(() => setAuthenticated("error"));
  }, []);

  if (authenticated === null) return <RouteLoading />;
  if (authenticated === "error") return <RouteError />;
  return authenticated ? <Navigate to="/overview" replace /> : <>{children}</>;
}

function RouteLoading() {
  return (
    <main className="grid min-h-screen place-items-center bg-canvas font-sans text-sm text-sub">
      Loading Workspace…
    </main>
  );
}

function RouteError() {
  return <main className="grid min-h-screen place-items-center bg-canvas px-5 text-center font-sans text-sm text-sub">Could not verify your session. Refresh the page or try again.</main>;
}
