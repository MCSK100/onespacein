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
    <div className="space-y-8">
      <div>
        <p className="text-xs font-medium tracking-wider text-[#9CA3AF] uppercase">Company / Settings</p>
        <h1 className="mt-1 text-2xl font-semibold text-[#111827] tracking-tight">Products &amp; policies</h1>
        <p className="mt-2 max-w-2xl text-sm text-[#6B7280] leading-relaxed">Choose the Workspace products your team uses and keep your working practices in one clear place.</p>
      </div>

      {error && <Card className="border-[#FCA5A5] bg-[#FEF2F2]"><p className="text-sm text-[#991B1B]">{error}</p></Card>}
      {notice && <Card className="border-[#BBF7D0] bg-[#F0FDF4]"><p className="text-sm text-[#166334]">{notice}</p></Card>}

      {loading ? (
        <div className="h-64 flex items-center justify-center text-sm text-[#6B7280]">Loading company settings…</div>
      ) : (
        <form onSubmit={save} className="space-y-8">
          <Card>
            <div className="flex items-center gap-2 mb-4">
              <span className="h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-[#F3F4F6] text-[#1A4BE0] font-bold text-sm">01</span>
              <h2 className="text-lg font-semibold text-[#111827]">Plan</h2>
            </div>
            <p className="text-sm text-[#6B7280] mb-5">Choose the plan that fits your company. Billing is not enabled in workspace setup.</p>
            <div className="grid gap-4 md:grid-cols-3">
              {plans.map((plan) => (
                <button key={plan.id} type="button" onClick={() => choosePlan(plan.id)} className={`relative flex flex-col rounded-xl border p-5 text-left transition-colors ${draft.plan === plan.id ? "border-[#1A4BE0] bg-[#EEF2FE]" : "border-[#E5E7EB] bg-white hover:border-[#D1D5DB]"}`}>
                  {draft.plan === plan.id && <Badge className="absolute top-3 left-3">Selected</Badge>}
                  <div className="flex items-center justify-between mb-3">
                    <span className="font-semibold text-[#111827]">{plan.name}</span>
                    <div className={`h-6 w-6 rounded-full flex items-center justify-center text-xs font-bold ${draft.plan === plan.id ? "bg-[#1A4BE0] text-white" : "bg-[#F3F4F6] text-transparent border border-[#D1D5DB]"}`}>
                      <Check size={12} />
                    </div>
                  </div>
                  <span className="text-xl font-bold text-[#111827]">{plan.price}</span>
                  <span className="text-xs text-[#9CA3AF]">{plan.interval}</span>
                  <span className="mt-2 block text-sm text-[#6B7280] leading-relaxed">{plan.description}</span>
                </button>
              ))}
            </div>
          </Card>

          <Card>
            <div className="flex items-center gap-2 mb-4">
              <span className="h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-[#F3F4F6] text-[#1A4BE0] font-bold text-sm">02</span>
              <h2 className="text-lg font-semibold text-[#111827]">Products</h2>
            </div>
            <p className="text-sm text-[#6B7280] mb-5">Starter includes People and Operations. Other areas are available on Growth and Enterprise.</p>
            <div className="grid gap-3 sm:grid-cols-2">
              {products.map((product) => {
                const available = draft.plan !== "starter" || product.id === "people" || product.id === "operations";
                return (
                  <label key={product.id} className={`flex items-center gap-3 rounded-lg border p-3 cursor-pointer transition-colors ${draft.products[product.id] ? "border-[#1A4BE0] bg-[#EEF2FE]" : "border-[#E5E7EB] bg-white hover:border-[#D1D5DB]"} ${!available ? "opacity-50 cursor-not-allowed" : ""}`}>
                    <input type="checkbox" checked={draft.products[product.id]} disabled={!available} onChange={() => toggleProduct(product.id)} className="accent-[#1A4BE0]" />
                    <div className="flex-1">
                      <span className={`block text-sm font-medium text-[#111827] ${!available ? "text-[#6B7280]" : ""}`}>
                        {product.name}
                        {!available && <span className="ml-2 text-[10px] font-normal text-[#9CA3AF]">Growth plan</span>}
                      </span>
                      <span className="mt-1 block text-xs text-[#6B7280]">{product.description}</span>
                    </div>
                  </label>
                );
              })}
            </div>
          </Card>

          <Card>
            <div className="flex items-center gap-2 mb-4">
              <span className="h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-[#F3F4F6] text-[#1A4BE0] font-bold text-sm">03</span>
              <h2 className="text-lg font-semibold text-[#111827]">Company policies</h2>
            </div>
            <p className="text-sm text-[#6B7280] mb-5">These are workspace settings, not legal or employment advice. Confirm they fit your local requirements.</p>
            <div className="grid gap-6 md:grid-cols-2">
              <div className="space-y-2">
                <label className="text-xs font-medium text-[#111827]">Annual paid leave allowance</label>
                <div className="flex items-center gap-3">
                  <Input type="number" min={0} max={60} value={draft.policies.annualLeaveDays} onChange={(e) => setDraft((current) => ({ ...current, policies: { ...current.policies, annualLeaveDays: Number(e.target.value) } }))} className="max-w-[130px]" />
                  <span className="text-sm text-[#6B7280]">days per year</span>
                </div>
                <p className="mt-1.5 text-[11px] text-[#9CA3AF]">Stored as a policy reference; automatic leave accrual is not enabled yet.</p>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-medium text-[#111827]">Working days</label>
                <div className="flex flex-wrap gap-1.5">
                  {weekdays.map(([day, label]) => (
                    <button key={day} type="button" aria-pressed={draft.policies.workWeek.includes(day)} onClick={() => toggleDay(day)} className={`rounded-lg px-3 py-1.5 text-[11px] font-medium transition-colors ${draft.policies.workWeek.includes(day) ? "border border-[#1A4BE0] bg-[#EEF2FE] text-[#1A4BE0]" : "border border-[#E5E7EB] bg-white text-[#6B7280] hover:border-[#D1D5DB]"}`}>
                      {label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <p className="mt-5 text-[11px] text-[#9CA3AF]">Working days are stored as company policy. Automatic calendar and leave-balance enforcement is not enabled yet.</p>
            <div className="mt-5 space-y-3">
              <label className="flex items-center gap-3 cursor-pointer select-none">
                <input type="checkbox" checked={draft.policies.requireManagerApproval} onChange={(e) => setDraft((current) => ({ ...current, policies: { ...current.policies, requireManagerApproval: e.target.checked } }))} className="accent-[#1A4BE0]" />
                <div>
                  <span className="block text-sm font-medium text-[#111827]">Require manager approval for leave</span>
                  <span className="block text-xs text-[#6B7280]">Leave requests start as pending for review.</span>
                </div>
              </label>
              <label className="flex items-center gap-3 cursor-pointer select-none">
                <input type="checkbox" checked={draft.policies.attendanceCheckIn} onChange={(e) => setDraft((current) => ({ ...current, policies: { ...current.policies, attendanceCheckIn: e.target.checked } }))} className="accent-[#1A4BE0]" />
                <div>
                  <span className="block text-sm font-medium text-[#111827]">Enable attendance check-in</span>
                  <span className="block text-xs text-[#6B7280]">Allow your team to record working hours.</span>
                </div>
              </label>
            </div>
          </Card>

          <Separator className="mb-2" />
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-xs text-[#6B7280]">
              <ShieldCheck size={14} className="text-[#1A4BE0]" />
              <span>Only company admins can change these settings.</span>
            </div>
            <Button type="submit" disabled={saving || loading} className="px-6">
              <Save size={15} className="mr-2" /> {saving ? "Saving…" : "Save changes"}
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}
