import { useEffect, useState, type FormEvent } from "react";
import { Check, Save, ShieldCheck } from "lucide-react";
import { parseCompanySettings, plans, products, productsForPlan, type CompanySettings, type PlanId, type ProductId } from "../../lib/productCatalog";
import { supabase } from "../../lib/supabase";
import { useWorkspaceStore } from "../../stores/workspace";
import { Card, Button, Input, Badge, Separator } from "@worksphere/ui";

const weekdays = [["mon", "Mon"], ["tue", "Tue"], ["wed", "Wed"], ["thu", "Thu"], ["fri", "Fri"], ["sat", "Sat"], ["sun", "Sun"]] as const;
const API_BASE = (import.meta.env.VITE_API_BASE_URL ?? "http://localhost:4000/api/v1").replace(/\/+$/, "");

export default function CompanySettingsPage() {
  const organizationId = useWorkspaceStore((state) => state.organizationId);
  const savedSettings = useWorkspaceStore((state) => state.settings);
  const setSettings = useWorkspaceStore((state) => state.setSettings);
  const [draft, setDraft] = useState<CompanySettings>(savedSettings);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    let active = true;
    async function load() {
      if (!organizationId || !supabase) {
        setError("Sign in and select a company workspace to manage products and policies.");
        setLoading(false);
        return;
      }
      try {
        const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
        if (sessionError) throw sessionError;
        const token = sessionData.session?.access_token;
        if (!token) throw new Error("Your session has expired. Sign in again to continue.");
        const response = await fetch(`${API_BASE}/organizations/settings`, {
          headers: { Authorization: `Bearer ${token}`, "x-organization-id": organizationId },
        });
        const result = await response.json();
        if (!response.ok) throw new Error(result.error?.message ?? "Could not load company settings.");
        const settings = parseCompanySettings(result.data.settings);
        if (active) {
          setDraft(settings);
          setSettings(settings);
          setError("");
        }
      } catch (loadError) {
        if (active) setError(loadError instanceof Error ? loadError.message : "Could not load company settings.");
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => { active = false; };
  }, [organizationId, setSettings]);

  function choosePlan(plan: PlanId) {
    setDraft((current) => ({
      ...current,
      plan,
      products: productsForPlan(plan, current.products),
    }));
  }

  function toggleProduct(id: ProductId) {
    setDraft((current) => ({ ...current, products: { ...current.products, [id]: !current.products[id] } }));
  }

  function toggleDay(day: string) {
    setDraft((current) => {
      const selected = current.policies.workWeek.includes(day);
      return {
        ...current,
        policies: {
          ...current.policies,
          workWeek: selected ? current.policies.workWeek.filter((value) => value !== day) : [...current.policies.workWeek, day],
        },
      };
    });
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");
    if (!organizationId || !supabase) {
      setError("Company settings are not available. Check your connection and sign in again.");
      return;
    }
    if (draft.policies.workWeek.length === 0) {
      setError("Choose at least one working day.");
      return;
    }
    setSaving(true);
    try {
      const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
      if (sessionError) throw sessionError;
      const token = sessionData.session?.access_token;
      if (!token) throw new Error("Your session has expired. Sign in again to continue.");
      const response = await fetch(`${API_BASE}/organizations/settings`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}`, "x-organization-id": organizationId },
        body: JSON.stringify(draft),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error?.message ?? "Could not save company settings.");
      const settings = parseCompanySettings(result.data.settings);
      setDraft(settings);
      setSettings(settings);
      setNotice("Your company products and policies have been saved.");
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Could not save company settings.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium text-faint">Company / Settings</p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-ink">Products &amp; policies</h1>
        <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-sub">Choose the Workspace products your team uses and keep your working practices in one clear place.</p>
      </div>

      {error && <Card padding="p-4" className="border-red-200 bg-red-50 dark:border-red-500/30 dark:bg-red-500/10"><p className="text-sm font-medium text-red-700 dark:text-red-300">{error}</p></Card>}
      {notice && <Card padding="p-4" className="border-emerald-200 bg-emerald-50 dark:border-emerald-500/30 dark:bg-emerald-500/10"><p className="text-sm font-medium text-emerald-700 dark:text-emerald-300">{notice}</p></Card>}

      {loading ? (
        <div className="flex h-64 items-center justify-center text-sm text-sub">Loading company settings…</div>
      ) : (
        <form onSubmit={save} className="space-y-8">
          <Card>
            <div className="mb-4 flex items-center gap-2.5">
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-primary-soft text-sm font-bold text-primary">01</span>
              <h2 className="text-lg font-bold tracking-tight text-ink">Plan</h2>
            </div>
            <p className="mb-5 text-sm leading-relaxed text-sub">Choose the plan that fits your company. Billing is not enabled in workspace setup.</p>
            <div className="grid gap-4 md:grid-cols-3">
              {plans.map((plan) => (
                <button key={plan.id} type="button" onClick={() => choosePlan(plan.id)} aria-pressed={draft.plan === plan.id} className={`relative flex flex-col rounded-xl border p-5 text-left transition-colors ${draft.plan === plan.id ? "border-primary bg-primary-soft" : "border-line bg-surface hover:border-faint"}`}>
                  {draft.plan === plan.id && <Badge className="absolute left-3 top-3">Selected</Badge>}
                  <div className="mb-3 flex items-center justify-between">
                    <span className="font-semibold text-ink">{plan.name}</span>
                    <span className={`grid h-6 w-6 shrink-0 place-items-center rounded-full text-xs font-bold ${draft.plan === plan.id ? "bg-primary text-white dark:text-[#14121F]" : "border border-line bg-raised text-transparent"}`}>
                      <Check size={12} />
                    </span>
                  </div>
                  <span className="text-xl font-bold text-ink">{plan.price}</span>
                  <span className="text-xs text-faint">{plan.interval}</span>
                  <span className="mt-2 block text-sm leading-relaxed text-sub">{plan.description}</span>
                </button>
              ))}
            </div>
          </Card>

          <Card>
            <div className="mb-4 flex items-center gap-2.5">
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-primary-soft text-sm font-bold text-primary">02</span>
              <h2 className="text-lg font-bold tracking-tight text-ink">Products</h2>
            </div>
            <p className="mb-5 text-sm leading-relaxed text-sub">Starter includes People and Operations. Other areas are available on Growth and Enterprise.</p>
            <div className="grid gap-3 sm:grid-cols-2">
              {products.map((product) => {
                const available = draft.plan !== "starter" || product.id === "people" || product.id === "operations";
                return (
                  <label key={product.id} className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3.5 transition-colors ${draft.products[product.id] ? "border-primary bg-primary-soft" : "border-line bg-surface hover:border-faint"} ${!available ? "cursor-not-allowed opacity-50" : ""}`}>
                    <input type="checkbox" checked={draft.products[product.id]} disabled={!available} onChange={() => toggleProduct(product.id)} className="h-4 w-4 shrink-0 accent-primary" />
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-semibold text-ink">
                        {product.name}
                        {!available && <span className="ml-2 text-[11px] font-normal text-faint">Growth plan</span>}
                      </span>
                      <span className="mt-0.5 block text-xs leading-relaxed text-sub">{product.description}</span>
                    </span>
                  </label>
                );
              })}
            </div>
          </Card>

          <Card>
            <div className="mb-4 flex items-center gap-2.5">
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-primary-soft text-sm font-bold text-primary">03</span>
              <h2 className="text-lg font-bold tracking-tight text-ink">Company policies</h2>
            </div>
            <p className="mb-5 text-sm leading-relaxed text-sub">These are workspace settings, not legal or employment advice. Confirm they fit your local requirements.</p>
            <div className="grid gap-6 md:grid-cols-2">
              <div className="space-y-2">
                <label htmlFor="annual-leave" className="text-sm font-medium text-ink">Annual paid leave allowance</label>
                <div className="flex items-center gap-3">
                  <Input id="annual-leave" type="number" min={0} max={60} value={draft.policies.annualLeaveDays} onChange={(e) => setDraft((current) => ({ ...current, policies: { ...current.policies, annualLeaveDays: Number(e.target.value) } }))} className="max-w-[130px]" />
                  <span className="text-sm text-sub">days per year</span>
                </div>
                <p className="text-[11px] leading-relaxed text-faint">Stored as a policy reference; automatic leave accrual is not enabled yet.</p>
              </div>
              <div className="space-y-2">
                <span className="text-sm font-medium text-ink" id="working-days-label">Working days</span>
                <div className="flex flex-wrap gap-1.5" role="group" aria-labelledby="working-days-label">
                  {weekdays.map(([day, label]) => (
                    <button key={day} type="button" aria-pressed={draft.policies.workWeek.includes(day)} onClick={() => toggleDay(day)} className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${draft.policies.workWeek.includes(day) ? "border-primary bg-primary-soft text-primary" : "border-line bg-surface text-sub hover:border-faint hover:text-ink"}`}>
                      {label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <p className="mt-5 text-[11px] leading-relaxed text-faint">Working days are stored as company policy. Automatic calendar and leave-balance enforcement is not enabled yet.</p>
            <div className="mt-5 space-y-3">
              <label className="flex cursor-pointer items-center gap-3 select-none">
                <input type="checkbox" checked={draft.policies.requireManagerApproval} onChange={(e) => setDraft((current) => ({ ...current, policies: { ...current.policies, requireManagerApproval: e.target.checked } }))} className="h-4 w-4 shrink-0 accent-primary" />
                <span>
                  <span className="block text-sm font-medium text-ink">Require manager approval for leave</span>
                  <span className="block text-xs text-sub">Leave requests start as pending for review.</span>
                </span>
              </label>
              <label className="flex cursor-pointer items-center gap-3 select-none">
                <input type="checkbox" checked={draft.policies.attendanceCheckIn} onChange={(e) => setDraft((current) => ({ ...current, policies: { ...current.policies, attendanceCheckIn: e.target.checked } }))} className="h-4 w-4 shrink-0 accent-primary" />
                <span>
                  <span className="block text-sm font-medium text-ink">Enable attendance check-in</span>
                  <span className="block text-xs text-sub">Allow your team to record working hours.</span>
                </span>
              </label>
            </div>
          </Card>

          <Separator className="mb-2" />
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="flex items-center gap-2 text-xs text-sub">
              <ShieldCheck size={14} className="shrink-0 text-primary" />
              <span>Only company admins can change these settings.</span>
            </p>
            <Button type="submit" disabled={saving || loading} className="shrink-0 px-5">
              <Save size={15} /> {saving ? "Saving…" : "Save changes"}
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}
