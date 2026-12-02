import { useEffect, useState, type ReactNode } from "react";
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
      <Route path="/onboarding" element={<ProtectedRoute><OrganizationCreate /></ProtectedRoute>} />
      <Route element={<ProtectedRoute><AppShell /></ProtectedRoute>}>
        <Route path="/overview" element={<Dashboard />} />
        <Route path="/employees" element={<ProductEnabled product="people"><EmployeesPage /></ProductEnabled>} />
        <Route path="/settings" element={<CompanySettingsPage />} />
        <Route path="/company-settings" element={<CompanySettingsPage />} />
        {moduleRoutes.filter((module) => module !== "settings" && module !== "employees").map((module) => {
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
    <main className="grid min-h-screen place-items-center bg-[#F7F8FC] text-sm text-[#747B91] dark:bg-[#101522]">
      Loading WorkSphere…
    </main>
  );
}

function RouteError() {
  return <main className="grid min-h-screen place-items-center bg-[#F7F8F5] px-5 text-center text-sm text-[#748077]">Could not verify your session. Refresh the page or try again.</main>;
}
