import { useEffect, useState, type FormEvent } from "react";
import { ArrowLeft, ArrowRight, Check, ShieldCheck } from "lucide-react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { defaultCompanySettings, plans, products, productsForPlan, type CompanySettings, type PlanId, type ProductId } from "../../lib/productCatalog";
import { supabase } from "../../lib/supabase";
import { useWorkspaceStore } from "../../stores/workspace";
import { Button, Input, Badge } from "@worksphere/ui";
import BrandMark from "../../components/BrandMark";

const weekdays = [
  ["mon", "Monday"], ["tue", "Tuesday"], ["wed", "Wednesday"], ["thu", "Thursday"],
  ["fri", "Friday"], ["sat", "Saturday"], ["sun", "Sunday"],
] as const;

function emptySettings(plan: PlanId): CompanySettings {
  return {
    ...defaultCompanySettings,
    plan,
    products: productsForPlan(plan),
    policies: { ...defaultCompanySettings.policies, workWeek: [...defaultCompanySettings.policies.workWeek] },
    branding: { ...defaultCompanySettings.branding },
    lms: { ...defaultCompanySettings.lms },
  };
}

export default function OrganizationCreate() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const planFromUrl = searchParams.get("plan");
  const initialPlan = plans.find((plan) => plan.id === planFromUrl)?.id ?? "starter";
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [slugEdited, setSlugEdited] = useState(false);
  const [settings, setSettings] = useState(() => emptySettings(initialPlan));
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const setOrganizationId = useWorkspaceStore((state) => state.setOrganizationId);

  useEffect(() => {
    document.title = "Set up your company — Workspace";
    let robots = document.querySelector<HTMLMetaElement>('meta[name="robots"]');
    if (!robots) {
      robots = document.createElement("meta");
      robots.name = "robots";
      document.head.append(robots);
    }
    robots.content = "noindex,nofollow";
  }, []);

  function updateName(value: string) {
    setName(value);
    if (!slugEdited) {
      setSlug(value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, ""));
    }
  }

  function choosePlan(plan: PlanId) {
    setSettings(emptySettings(plan));
  }

  function toggleProduct(id: ProductId) {
    setSettings((current) => ({ ...current, products: { ...current.products, [id]: !current.products[id] } }));
  }

  function toggleWeekday(day: string) {
    setSettings((current) => {
      const selected = current.policies.workWeek.includes(day);
      const workWeek = selected ? current.policies.workWeek.filter((value) => value !== day) : [...current.policies.workWeek, day];
      return { ...current, policies: { ...current.policies, workWeek } };
    });
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (!supabase) {
      setError("Company setup is not configured. Add the Supabase public settings and API environment first.");
      return;
    }
    if (settings.policies.workWeek.length === 0) {
      setError("Choose at least one working day.");
      return;
    }
    setLoading(true);
    try {
      const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
      if (sessionError) throw sessionError;
      const token = sessionData.session?.access_token;
      if (!token) {
        navigate("/sign-in", { replace: true });
        return;
      }

      const response = await fetch(`${import.meta.env.VITE_API_BASE_URL ?? "http://localhost:4000/api/v1"}/organizations`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ name, slug, settings }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error?.message ?? "Could not create your company workspace.");
      setOrganizationId(result.data.id);
      navigate("/overview", { replace: true });
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Could not create your company workspace.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-canvas font-sans text-ink">
      <header className="border-b border-line bg-surface px-4 py-4">
        <div className="max-w-2xl mx-auto flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 text-ink font-bold tracking-tight">
            <BrandMark className="h-8 w-8" />
            Workspace
          </Link>
          <div className="flex items-center gap-2 text-xs font-medium text-sub">
            <ShieldCheck size={14} className="text-primary" />
            <span>Private company workspace</span>
          </div>
        </div>
      </header>

      <form onSubmit={submit} className="max-w-2xl mx-auto py-8 px-4">
        <Link to="/sign-in" className="flex items-center gap-2 mb-8 text-sm font-medium text-primary hover:underline transition-colors">
          <ArrowLeft size={15} className="shrink-0" /> Back
        </Link>

        <div>
          <p className="mb-2 text-sm font-semibold text-primary">Your workspace, your rules</p>
          <h1 className="mb-2 font-display text-3xl tracking-tight text-ink">Set up your company.</h1>
          <p className="mb-8 text-sm text-sub leading-relaxed max-w-lg">
            Choose a plan, turn on the products your team needs and set a few starting policies. You can update these later.
          </p>
        </div>

        <section className="space-y-5 mb-10">
          <div className="flex items-center gap-2">
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-primary-soft text-sm font-bold text-primary">01</span>
            <h2 className="text-lg font-semibold text-ink">Company details</h2>
          </div>
          <p className="text-sm text-sub">Give your private workspace a name.</p>
          <div className="grid gap-4 sm:grid-cols-2 mt-5">
            <div className="space-y-2">
              <label className="text-xs font-medium text-ink">Company name</label>
              <Input id="company-name" required minLength={2} maxLength={100} value={name} onChange={(e) => updateName(e.target.value)} placeholder="Northstar Studio" />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-medium text-ink">Workspace address</label>
              <div className="flex items-center rounded-xl border border-line bg-surface shadow-sm focus-within:border-primary focus-within:ring-1 focus-within:ring-primary">
                <span className="pl-3 text-sm text-sub">/</span>
                <Input id="company-slug" required minLength={1} maxLength={80} pattern="[a-z0-9]+(?:-[a-z0-9]+)*" value={slug} onChange={(e) => { setSlugEdited(true); setSlug(e.target.value); }} placeholder="northstar-studio" className="flex-1 bg-transparent outline-none" />
              </div>
              <p className="mt-1.5 text-[11px] text-faint">Lowercase letters, numbers and hyphens.</p>
            </div>
          </div>
        </section>

        <section className="space-y-5 mb-10">
          <div className="flex items-center gap-2">
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-primary-soft text-sm font-bold text-primary">02</span>
            <h2 className="text-lg font-semibold text-ink">Choose a plan</h2>
          </div>
          <p className="text-sm text-sub">You can change your selection later. Workspace setup does not charge you.</p>
          <div className="grid gap-4 md:grid-cols-3 mt-5">
            {plans.map((plan) => (
              <button key={plan.id} type="button" onClick={() => choosePlan(plan.id)} className={`relative flex flex-col rounded-xl border p-5 text-left transition-colors ${settings.plan === plan.id ? "border-primary bg-primary-soft" : "border-line bg-surface hover:border-faint"}`}>
                {settings.plan === plan.id && <Badge className="absolute top-3 left-3">Selected</Badge>}
                <div className="flex items-center justify-between mb-3">
                  <span className="font-semibold text-ink">{plan.name}</span>
                  <div className={`h-6 w-6 rounded-full flex items-center justify-center text-xs font-bold ${settings.plan === plan.id ? "bg-primary text-white dark:text-[#14121F]" : "border border-line bg-raised text-transparent"}`}>
                    <Check size={12} />
                  </div>
                </div>
                <span className="text-xl font-bold text-ink">{plan.price}</span>
                <span className="text-xs text-faint">{plan.interval}</span>
                <span className="mt-2 block text-sm text-sub leading-relaxed">{plan.description}</span>
              </button>
            ))}
          </div>
        </section>

        <section className="space-y-5 mb-10">
          <div className="flex items-center gap-2">
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-primary-soft text-sm font-bold text-primary">03</span>
            <h2 className="text-lg font-semibold text-ink">Turn on your products</h2>
          </div>
          <p className="text-sm text-sub">Choose the areas you want to set up first.</p>
          <div className="grid gap-3 sm:grid-cols-2 mt-5">
            {products.map((product) => {
              const available = settings.plan !== "starter" || product.id === "people" || product.id === "operations";
              return (
                <label key={product.id} className={`flex items-center gap-3 rounded-lg border p-3 cursor-pointer transition-colors ${settings.products[product.id] ? "border-primary bg-primary-soft" : "border-line bg-surface hover:border-faint"} ${!available ? "opacity-50 cursor-not-allowed" : ""}`}>
                  <input type="checkbox" checked={settings.products[product.id]} disabled={!available} onChange={() => toggleProduct(product.id)} className="h-4 w-4 shrink-0 accent-primary" />
                  <div className="flex-1">
                    <span className={`block text-sm font-medium text-ink ${!available ? "text-sub" : ""}`}>
                      {product.name}
                      {!available && <span className="ml-2 text-[10px] font-normal text-faint">Growth plan</span>}
                    </span>
                    <span className="mt-1 block text-xs text-sub">{product.description}</span>
                  </div>
                </label>
              );
            })}
          </div>
        </section>

        <section className="space-y-5 mb-10">
          <div className="flex items-center gap-2">
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-primary-soft text-sm font-bold text-primary">04</span>
            <h2 className="text-lg font-semibold text-ink">Starting company policies</h2>
          </div>
          <p className="text-sm text-sub">Set a practical baseline; you can refine it from settings.</p>
          <div className="grid gap-6 md:grid-cols-2 mt-5">
            <div className="space-y-2">
              <label className="text-xs font-medium text-ink">Annual paid leave allowance</label>
              <div className="flex items-center gap-3">
                <Input type="number" min={0} max={60} value={settings.policies.annualLeaveDays} onChange={(e) => setSettings((current) => ({ ...current, policies: { ...current.policies, annualLeaveDays: Number(e.target.value) } }))} className="max-w-[130px]" />
                <span className="text-sm text-sub">days per year</span>
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-medium text-ink">Working days</label>
              <div className="flex flex-wrap gap-1.5">
                {weekdays.map(([day, label]) => (
                  <button key={day} type="button" aria-pressed={settings.policies.workWeek.includes(day)} onClick={() => toggleWeekday(day)} className={`rounded-lg px-3 py-1.5 text-[11px] font-medium transition-colors ${settings.policies.workWeek.includes(day) ? "border border-primary bg-primary-soft text-primary" : "border border-line bg-surface text-sub hover:border-faint hover:text-ink"}`}>
                    {label.slice(0, 3)}
                  </button>
                ))}
              </div>
            </div>
          </div>
          <div className="mt-5 space-y-3">
            <label className="flex items-center gap-3 cursor-pointer select-none">
              <input type="checkbox" checked={settings.policies.requireManagerApproval} onChange={(e) => setSettings((current) => ({ ...current, policies: { ...current.policies, requireManagerApproval: e.target.checked } }))} className="h-4 w-4 shrink-0 accent-primary" />
              <div>
                <span className="block text-sm font-medium text-ink">Require manager approval for leave</span>
                <span className="block text-xs text-sub">Leave requests start as pending for review.</span>
              </div>
            </label>
            <label className="flex items-center gap-3 cursor-pointer select-none">
              <input type="checkbox" checked={settings.policies.attendanceCheckIn} onChange={(e) => setSettings((current) => ({ ...current, policies: { ...current.policies, attendanceCheckIn: e.target.checked } }))} className="h-4 w-4 shrink-0 accent-primary" />
              <div>
                <span className="block text-sm font-medium text-ink">Enable attendance check-in</span>
                <span className="block text-xs text-sub">Allow your team to record working hours.</span>
              </div>
            </label>
          </div>
          <p className="mt-4 text-[11px] text-faint leading-relaxed">
            Working days and leave allowance are stored as policy references; automatic calendar and leave-balance enforcement is not enabled yet.
          </p>
        </section>

        {error && <p role="alert" className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300">{error}</p>}

        <div className="flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-4 pt-8 border-t border-line">
          <p className="text-xs text-sub">Your settings are private to your company.</p>
          <Button type="submit" disabled={loading} className="px-8">
            {loading ? "Creating workspace…" : "Create company workspace"} <ArrowRight size={16} className="ml-2" />
          </Button>
        </div>
      </form>
    </main>
  );
}
