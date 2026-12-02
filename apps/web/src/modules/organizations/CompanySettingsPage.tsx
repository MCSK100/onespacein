import { useEffect, useState, type FormEvent } from "react";
import { Check, Save, ShieldCheck } from "lucide-react";
import { parseCompanySettings, plans, products, productsForPlan, type CompanySettings, type PlanId, type ProductId } from "../../lib/productCatalog";
import { supabase } from "../../lib/supabase";
import { useWorkspaceStore } from "../../stores/workspace";

const weekdays = [["mon", "Mon"], ["tue", "Tue"], ["wed", "Wed"], ["thu", "Thu"], ["fri", "Fri"], ["sat", "Sat"], ["sun", "Sun"]] as const;
const apiBase = (import.meta.env.VITE_API_BASE_URL ?? "http://localhost:4000/api/v1").replace(/\/+$/, "");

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
        const response = await fetch(`${apiBase}/organizations/settings`, {
          headers: { Authorization: `Bearer ${token}`, "x-organization-id": organizationId }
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
      products: productsForPlan(plan, current.products)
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
          workWeek: selected ? current.policies.workWeek.filter((value) => value !== day) : [...current.policies.workWeek, day]
        }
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
      const response = await fetch(`${apiBase}/organizations/settings`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}`, "x-organization-id": organizationId },
        body: JSON.stringify(draft)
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

  return <div>
    <div className="mb-6"><p className="text-xs text-[#748077]">Company / Settings</p><h1 className="mt-1 text-2xl font-semibold text-[#2D4032]">Products &amp; policies</h1><p className="mt-2 max-w-2xl text-sm leading-6 text-[#748077]">Choose the WorkSphere products your team uses and keep your working practices in one clear place.</p></div>
    {error && <p role="alert" className="mb-5 rounded-lg border border-[#F0D0C9] bg-[#FFF6F3] px-4 py-3 text-sm text-[#9A5145]">{error}</p>}
    {notice && <p role="status" className="mb-5 rounded-lg border border-[#D6E4D4] bg-[#F0F6EF] px-4 py-3 text-sm text-[#426147]">{notice}</p>}
    {loading ? <div className="grid min-h-64 place-items-center text-sm text-[#748077]">Loading company settings…</div> : <form onSubmit={save} className="space-y-5">
      <section className="setup-section">
        <div className="setup-section-heading"><span className="setup-step">01</span><div><h2>Plan</h2><p>Choose the plan that fits your company. Billing is not enabled in workspace setup.</p></div></div>
        <div className="mt-5 grid gap-3 md:grid-cols-3">{plans.map((plan) => <button key={plan.id} type="button" onClick={() => choosePlan(plan.id)} className={`setup-plan-card text-left ${draft.plan === plan.id ? "setup-plan-selected" : ""}`}>
          <span className="flex items-center justify-between"><span className="font-semibold text-[#35483A]">{plan.name}</span><span className={`grid h-5 w-5 place-items-center rounded-full border ${draft.plan === plan.id ? "border-[#315B45] bg-[#315B45] text-white" : "border-[#CED8CC] text-transparent"}`}><Check size={12} /></span></span>
          <span className="mt-3 block text-lg font-semibold text-[#263B2E]">{plan.price}<span className="ml-1 text-[10px] font-normal text-[#849087]">{plan.interval}</span></span><span className="mt-1 block text-xs text-[#78847A]">{plan.description}</span>
        </button>)}</div>
      </section>
      <section className="setup-section">
        <div className="setup-section-heading"><span className="setup-step">02</span><div><h2>Products</h2><p>Starter includes People and Operations. Other areas are available on Growth and Enterprise.</p></div></div>
        <div className="mt-5 grid gap-2 sm:grid-cols-2">{products.map((product) => {
          const available = draft.plan !== "starter" || product.id === "people" || product.id === "operations";
          return <label key={product.id} className={`setup-product ${draft.products[product.id] ? "setup-product-active" : ""} ${!available ? "setup-product-locked" : ""}`}>
            <input type="checkbox" checked={draft.products[product.id]} disabled={!available} onChange={() => toggleProduct(product.id)} />
            <span className="min-w-0"><span className="block text-sm font-medium text-[#3D5142]">{product.name}{!available && <span className="ml-2 text-[10px] font-normal text-[#8A948B]">Growth plan</span>}</span><span className="mt-1 block text-xs leading-5 text-[#829087]">{product.description}</span></span>
          </label>;
        })}</div>
      </section>
      <section className="setup-section">
        <div className="setup-section-heading"><span className="setup-step">03</span><div><h2>Company policies</h2><p>These are workspace settings, not legal or employment advice. Confirm they fit your local requirements.</p></div></div>
        <div className="mt-5 grid gap-6 md:grid-cols-2">
          <div><label className="auth-label" htmlFor="leave-days">Annual paid leave allowance</label><div className="flex items-center gap-3"><input id="leave-days" type="number" min={0} max={60} value={draft.policies.annualLeaveDays} onChange={(event) => setDraft((current) => ({ ...current, policies: { ...current.policies, annualLeaveDays: Number(event.target.value) } }))} className="auth-input max-w-[130px]" /><span className="text-sm text-[#748077]">days per year</span></div><p className="mt-1.5 text-[11px] leading-5 text-[#849087]">Stored as a policy reference; automatic leave accrual is not enabled yet.</p></div>
          <fieldset><legend className="auth-label">Working days</legend><div className="flex flex-wrap gap-1.5">{weekdays.map(([day, label]) => <button key={day} type="button" aria-pressed={draft.policies.workWeek.includes(day)} onClick={() => toggleDay(day)} className={`rounded-lg border px-2.5 py-2 text-[11px] font-medium ${draft.policies.workWeek.includes(day) ? "border-[#B8CBB7] bg-[#EEF4EC] text-[#426147]" : "border-[#E3E8E1] bg-white text-[#839087]"}`}>{label}</button>)}</div></fieldset>
        </div>
        <p className="mt-4 text-[11px] leading-5 text-[#849087]">Working days are stored as company policy. Automatic calendar and leave-balance enforcement is not enabled yet.</p>
        <div className="mt-5 space-y-3">
          <label className="setup-toggle"><span><span className="block text-sm font-medium text-[#45574A]">Require manager approval for leave</span><span className="block text-xs text-[#839087]">Leave requests start as pending for review.</span></span><input type="checkbox" checked={draft.policies.requireManagerApproval} onChange={(event) => setDraft((current) => ({ ...current, policies: { ...current.policies, requireManagerApproval: event.target.checked } }))} /></label>
          <label className="setup-toggle"><span><span className="block text-sm font-medium text-[#45574A]">Enable attendance check-in</span><span className="block text-xs text-[#839087]">Allow your team to record working hours.</span></span><input type="checkbox" checked={draft.policies.attendanceCheckIn} onChange={(event) => setDraft((current) => ({ ...current, policies: { ...current.policies, attendanceCheckIn: event.target.checked } }))} /></label>
        </div>
      </section>
      <div className="flex flex-col-reverse items-center justify-between gap-4 border-t border-[#E5EAE2] pt-5 sm:flex-row"><p className="flex items-center gap-2 text-xs text-[#849087]"><ShieldCheck size={15} /> Only company admins can change these settings.</p><button disabled={saving || loading} className="public-button w-full justify-center sm:w-auto"><Save size={15} /> {saving ? "Saving…" : "Save changes"}</button></div>
    </form>}
  </div>;
}
