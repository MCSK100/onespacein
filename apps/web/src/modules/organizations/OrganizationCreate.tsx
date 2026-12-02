import { useEffect, useState, type FormEvent } from "react";
import { ArrowLeft, ArrowRight, Check, ShieldCheck } from "lucide-react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { defaultCompanySettings, plans, products, productsForPlan, type CompanySettings, type PlanId, type ProductId } from "../../lib/productCatalog";
import { supabase } from "../../lib/supabase";
import { useWorkspaceStore } from "../../stores/workspace";

const weekdays = [
  ["mon", "Monday"], ["tue", "Tuesday"], ["wed", "Wednesday"], ["thu", "Thursday"],
  ["fri", "Friday"], ["sat", "Saturday"], ["sun", "Sunday"]
] as const;
function emptySettings(plan: PlanId): CompanySettings {
  return {
    ...defaultCompanySettings,
    plan,
    products: productsForPlan(plan),
    policies: { ...defaultCompanySettings.policies, workWeek: [...defaultCompanySettings.policies.workWeek] }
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
    document.title = "Set up your company — WorkSphere";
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
    if (!slugEdited) setSlug(value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, ""));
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
        body: JSON.stringify({ name, slug, settings })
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
    <main className="setup-page">
      <header className="setup-header">
        <Link to="/" className="auth-brand"><span className="auth-brand-mark">W</span><span>WorkSphere</span></Link>
        <div className="hidden items-center gap-2 text-xs font-medium text-[#748077] sm:flex"><ShieldCheck size={15} className="text-[#66816A]" /> Private company workspace</div>
      </header>
      <form onSubmit={submit} className="setup-content">
        <Link to="/sign-in" className="auth-back"><ArrowLeft size={15} /> Back</Link>
        <div className="mt-8">
          <p className="public-eyebrow">YOUR WORKSPACE, YOUR RULES</p>
          <h1 className="public-display mt-3 text-4xl tracking-[-.045em] text-[#263B2E] sm:text-5xl">Set up your company.</h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-[#748077]">Choose a plan, turn on the products your team needs and set a few starting policies. You can update these later.</p>
        </div>

        <section className="setup-section mt-9">
          <div className="setup-section-heading"><span className="setup-step">01</span><div><h2>Company details</h2><p>Give your private workspace a name.</p></div></div>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div><label className="auth-label" htmlFor="company-name">Company name</label><input id="company-name" required minLength={2} maxLength={100} value={name} onChange={(event) => updateName(event.target.value)} className="auth-input" placeholder="Northstar Studio" /></div>
            <div><label className="auth-label" htmlFor="company-slug">Workspace address</label><div className="flex items-center rounded-xl border border-[#DDE4DA] bg-white focus-within:border-[#78927A] focus-within:ring-2 focus-within:ring-[#78927A]/15"><span className="pl-3 text-sm text-[#8A948B]">/</span><input id="company-slug" required minLength={1} maxLength={80} pattern="[a-z0-9]+(?:-[a-z0-9]+)*" value={slug} onChange={(event) => { setSlugEdited(true); setSlug(event.target.value); }} className="h-11 min-w-0 flex-1 rounded-xl bg-transparent px-2 text-sm text-[#344839] outline-none" placeholder="northstar-studio" /></div><p className="mt-1.5 text-[11px] text-[#8A948B]">Lowercase letters, numbers and hyphens.</p></div>
          </div>
        </section>

        <section className="setup-section mt-5">
          <div className="setup-section-heading"><span className="setup-step">02</span><div><h2>Choose a plan</h2><p>You can change your selection later. Workspace setup does not charge you.</p></div></div>
          <div className="mt-5 grid gap-3 md:grid-cols-3">
            {plans.map((plan) => <button key={plan.id} type="button" onClick={() => choosePlan(plan.id)} className={`setup-plan-card text-left ${settings.plan === plan.id ? "setup-plan-selected" : ""}`}>
              <span className="flex items-center justify-between"><span className="font-semibold text-[#35483A]">{plan.name}</span><span className={`grid h-5 w-5 place-items-center rounded-full border ${settings.plan === plan.id ? "border-[#315B45] bg-[#315B45] text-white" : "border-[#CED8CC] text-transparent"}`}><Check size={12} /></span></span>
              <span className="mt-3 block text-lg font-semibold text-[#263B2E]">{plan.price}<span className="ml-1 text-[10px] font-normal text-[#849087]">{plan.interval}</span></span>
              <span className="mt-1 block text-xs leading-5 text-[#78847A]">{plan.description}</span>
            </button>)}
          </div>
        </section>

        <section className="setup-section mt-5">
          <div className="setup-section-heading"><span className="setup-step">03</span><div><h2>Turn on your products</h2><p>Choose the areas you want to set up first.</p></div></div>
          <div className="mt-5 grid gap-2 sm:grid-cols-2">
            {products.map((product) => {
              const available = settings.plan !== "starter" || product.id === "people" || product.id === "operations";
              return <label key={product.id} className={`setup-product ${settings.products[product.id] ? "setup-product-active" : ""} ${!available ? "setup-product-locked" : ""}`}>
                <input type="checkbox" checked={settings.products[product.id]} disabled={!available} onChange={() => toggleProduct(product.id)} />
                <span className="min-w-0"><span className="block text-sm font-medium text-[#3D5142]">{product.name}{!available && <span className="ml-2 text-[10px] font-normal text-[#8A948B]">Growth plan</span>}</span><span className="mt-1 block text-xs leading-5 text-[#829087]">{product.description}</span></span>
              </label>;
            })}
          </div>
        </section>

        <section className="setup-section mt-5">
          <div className="setup-section-heading"><span className="setup-step">04</span><div><h2>Starting company policies</h2><p>Set a practical baseline; you can refine it from settings.</p></div></div>
          <div className="mt-5 grid gap-6 md:grid-cols-2">
            <div>
              <label className="auth-label" htmlFor="leave-days">Annual paid leave allowance</label>
              <div className="flex items-center gap-3"><input id="leave-days" type="number" min={0} max={60} value={settings.policies.annualLeaveDays} onChange={(event) => setSettings((current) => ({ ...current, policies: { ...current.policies, annualLeaveDays: Number(event.target.value) } }))} className="auth-input max-w-[130px]" /><span className="text-sm text-[#748077]">days per year</span></div>
            </div>
            <fieldset><legend className="auth-label">Working days</legend><div className="flex flex-wrap gap-1.5">{weekdays.map(([day, label]) => <button key={day} type="button" aria-pressed={settings.policies.workWeek.includes(day)} onClick={() => toggleWeekday(day)} className={`rounded-lg border px-2.5 py-2 text-[11px] font-medium ${settings.policies.workWeek.includes(day) ? "border-[#B8CBB7] bg-[#EEF4EC] text-[#426147]" : "border-[#E3E8E1] bg-white text-[#839087]"}`}>{label.slice(0, 3)}</button>)}</div></fieldset>
          </div>
          <div className="mt-5 space-y-3">
            <label className="setup-toggle"><span><span className="block text-sm font-medium text-[#45574A]">Require manager approval for leave</span><span className="block text-xs text-[#839087]">Leave requests start as pending for review.</span></span><input type="checkbox" checked={settings.policies.requireManagerApproval} onChange={(event) => setSettings((current) => ({ ...current, policies: { ...current.policies, requireManagerApproval: event.target.checked } }))} /></label>
            <label className="setup-toggle"><span><span className="block text-sm font-medium text-[#45574A]">Enable attendance check-in</span><span className="block text-xs text-[#839087]">Allow your team to record working hours.</span></span><input type="checkbox" checked={settings.policies.attendanceCheckIn} onChange={(event) => setSettings((current) => ({ ...current, policies: { ...current.policies, attendanceCheckIn: event.target.checked } }))} /></label>
          </div>
          <p className="mt-4 text-[11px] leading-5 text-[#849087]">Working days and leave allowance are stored as policy references; automatic calendar and leave-balance enforcement is not enabled yet.</p>
        </section>

        {error && <p role="alert" className="auth-message auth-error mt-5">{error}</p>}
        <div className="mt-6 flex flex-col-reverse items-center justify-between gap-4 border-t border-[#E5EAE2] pt-6 sm:flex-row">
          <p className="text-xs text-[#849087]">Your settings are private to your company.</p>
          <button disabled={loading} className="public-button w-full justify-center sm:w-auto">{loading ? "Creating workspace…" : "Create company workspace"} <ArrowRight size={16} /></button>
        </div>
      </form>
    </main>
  );
}
