import { useEffect, type ReactNode } from "react";
import { ArrowDown, ArrowRight, Check, ChevronRight, CircleCheck, Layers3, ShieldCheck, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";
import { plans, products } from "../../lib/productCatalog";

function Seo({ title, description }: { title: string; description: string }) {
  useEffect(() => {
    document.title = title;
    const setMeta = (selector: string, attribute: "name" | "property", key: string, content: string) => {
      let meta = document.querySelector<HTMLMetaElement>(selector);
      if (!meta) {
        meta = document.createElement("meta");
        meta.setAttribute(attribute, key);
        document.head.append(meta);
      }
      meta.content = content;
    };
    setMeta('meta[name="description"]', "name", "description", description);
    setMeta('meta[name="robots"]', "name", "robots", "index,follow");
    setMeta('meta[property="og:title"]', "property", "og:title", title);
    setMeta('meta[property="og:description"]', "property", "og:description", description);
    let canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement("link");
      canonical.rel = "canonical";
      document.head.append(canonical);
    }
    canonical.href = window.location.origin + window.location.pathname;
  }, [description, title]);
  return null;
}

function Brand() {
  return <Link to="/" className="public-brand flex items-center gap-2.5 font-semibold tracking-tight">
    <span className="public-brand-mark grid h-9 w-9 place-items-center rounded-xl text-sm font-bold text-white">W</span>
    WorkSphere
  </Link>;
}

function MarketingHeader() {
  return <header className="public-header">
    <div className="public-wrap flex h-[76px] items-center justify-between">
      <Brand />
      <nav className="hidden items-center gap-8 text-sm text-[#66736B] md:flex" aria-label="Main navigation">
        <a href="/#product">Product</a><a href="/#how-it-works">How it works</a><Link to="/pricing">Plans</Link>
      </nav>
      <div className="flex items-center gap-3">
        <Link className="hidden text-sm font-medium text-[#44534A] sm:inline" to="/sign-in">Sign in</Link>
        <Link className="public-button public-button-small" to="/sign-up">Get started <ArrowRight size={15} /></Link>
      </div>
    </div>
  </header>;
}

function MarketingFooter() {
  return <footer className="border-t border-[#E6E9E3] bg-white">
    <div className="public-wrap flex flex-col gap-6 py-8 text-sm text-[#748077] sm:flex-row sm:items-center sm:justify-between">
      <Brand />
      <p>One calm place to do your best work.</p>
      <nav className="flex gap-5" aria-label="Legal"><Link to="/privacy">Privacy</Link><Link to="/terms">Terms</Link><Link to="/pricing">Plans</Link></nav>
    </div>
  </footer>;
}

function MarketingLayout({ children }: { children: ReactNode }) {
  return <div className="public-site"><MarketingHeader />{children}<MarketingFooter /></div>;
}

export function LandingPage() {
  return <MarketingLayout>
    <Seo title="WorkSphere — A clearer way to run your company" description="Bring people, operations and company policies into one calm, connected workspace. Set up your WorkSphere in minutes." />
    <main>
      <section className="editorial-hero">
        <div className="editorial-hero-copy">
          <p className="editorial-kicker"><span /> THE WORK BEHIND GOOD WORK</p>
          <h1 className="editorial-title">Make the work behind your work <em>feel simpler.</em></h1>
          <p className="editorial-lede">People, policies and progress—together in one thoughtful space built around the way your company works.</p>
          <div className="editorial-actions">
            <Link className="public-button" to="/sign-up">Set up your workspace <ArrowRight size={16} /></Link>
            <Link className="public-button public-button-outline" to="/pricing">Explore plans</Link>
          </div>
          <p className="editorial-note">Start with what you need. Shape the rest as you grow.</p>
        </div>
        <div className="editorial-preview" aria-label="WorkSphere workspace preview">
          <div className="editorial-window">
            <div className="editorial-titlebar">
              <div className="editorial-wordmark"><span>W</span> WorkSphere</div>
              <span className="editorial-date">COMPANY OVERVIEW&nbsp; / &nbsp;TODAY</span>
              <span className="editorial-profile">A</span>
            </div>
            <div className="editorial-dashboard">
              <aside className="editorial-sidebar">
                <p>YOUR WORKSPACE</p>
                {["Overview", "People", "Operations", "Policies", "Learning"].map((item, index) => <div key={item} className={index === 0 ? "is-current" : ""}>{item}</div>)}
              </aside>
              <div className="editorial-main">
                <div className="editorial-greeting"><div><p>MONDAY, MAY 12</p><h2>A clearer view of your company.</h2></div><span>All systems in sync <CircleCheck size={14} /></span></div>
                <div className="editorial-stats">
                  {[["People", "48", "Across 6 teams"], ["On leave", "03", "Back this week"], ["Open tasks", "12", "4 due today"]].map(([label, count, detail]) => <div className="editorial-stat" key={label}><p>{label}</p><strong>{count}</strong><span>{detail}</span></div>)}
                </div>
                <div className="editorial-activity">
                  <div className="editorial-activity-heading"><strong>Team activity</strong><span>This week <ChevronRight size={14} /></span></div>
                  <div className="editorial-bars">{[38, 58, 46, 74, 54, 68, 42].map((height, index) => <div key={index}><span style={{ height }} /><small>{["M", "T", "W", "T", "F", "S", "S"][index]}</small></div>)}</div>
                </div>
                <div className="editorial-policy"><span className="editorial-policy-icon"><ShieldCheck size={17} /></span><div><strong>People policy updated</strong><p>Your workspace settings are up to date</p></div><span className="editorial-policy-time">JUST NOW</span></div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="editorial-trust">
        <div className="public-wrap">
          <span><ShieldCheck size={17} /> Your data stays yours</span>
          <span><Layers3 size={17} /> Choose the tools you need</span>
          <span><Sparkles size={17} /> Set up in a few clear steps</span>
        </div>
      </section>

      <section id="product" className="public-wrap editorial-section">
        <div className="editorial-section-heading">
          <div><p className="editorial-kicker">ONE SPACE, YOUR WAY</p><h2>Everything in its <em>right place.</em></h2></div>
          <p>Start with what matters now. Bring more of your day-to-day together when you’re ready.</p>
        </div>
        <div className="editorial-products">
          {products.map((product, index) => <article key={product.id}>
            <span className="editorial-index">0{index + 1}</span>
            <h3>{product.name}</h3><p>{product.description}</p>
            <ArrowRight size={17} aria-hidden="true" />
          </article>)}
        </div>
      </section>

      <section id="how-it-works" className="editorial-steps">
        <div className="public-wrap">
          <div className="editorial-section-heading">
            <div><p className="editorial-kicker">A CLEARER START</p><h2>Your company.<br /><em>Your choices.</em></h2></div>
            <p>Build a workspace around your team—without a long setup or a one-size-fits-all playbook.</p>
          </div>
          <div className="editorial-step-list">
            {[["01", "Create your account", "Give your company a secure home and invite the right people."], ["02", "Choose your products", "Switch on the tools that fit the way your team works."], ["03", "Set your policies", "Make your working practices clear from day one."]].map(([number, title, description]) => <article key={number}><span>{number}</span><h3>{title}</h3><p>{description}</p><ArrowRight size={17} aria-hidden="true" /></article>)}
          </div>
        </div>
      </section>

      <section className="public-wrap editorial-plans">
        <div className="editorial-section-heading">
          <div><p className="editorial-kicker">ROOM TO GROW</p><h2>A plan that meets you <em>where you are.</em></h2></div>
          <Link to="/pricing">See all plan details <ArrowRight size={15} /></Link>
        </div>
        <div className="editorial-plan-list">
          {plans.map((plan) => <article key={plan.id}><div><h3>{plan.name}</h3><p>{plan.description}</p></div><strong>{plan.price}</strong><Link to={`/sign-up?plan=${plan.id}`} aria-label={`Choose ${plan.name}`}><ArrowRight size={17} /></Link></article>)}
        </div>
      </section>

      <section className="public-wrap editorial-cta">
        <div><p className="editorial-kicker">A BETTER WAY TO WORK STARTS HERE</p><h2>Make room for the work <em>that matters.</em></h2></div>
        <Link className="public-button" to="/sign-up">Build your workspace <ArrowRight size={16} /></Link>
      </section>
    </main>
  </MarketingLayout>;
}

export function PricingPage() {
  return <MarketingLayout>
    <Seo title="Plans & pricing — WorkSphere" description="Start with the WorkSphere plan that fits your company. Compare Starter, Growth and Enterprise features." />
    <main className="public-wrap min-h-[75vh] py-16 sm:py-24">
      <div className="mx-auto max-w-2xl text-center"><p className="public-eyebrow">SIMPLE, FLEXIBLE PLANS</p><h1 className="public-display mt-4 text-5xl tracking-[-.05em] text-[#263B2E]">Room to grow, at your pace.</h1><p className="mt-4 text-base leading-7 text-[#738076]">Start with the essentials. Move up when your team is ready. Choose a plan during workspace setup.</p></div>
      <div className="mx-auto mt-12 grid max-w-5xl gap-4 lg:grid-cols-3">
        {plans.map((plan, index) => <article key={plan.id} className={`relative rounded-2xl border bg-white p-7 ${index === 1 ? "border-[#78927A] shadow-[0_16px_40px_rgba(49,91,69,.1)]" : "border-[#E4E9E1]"}`}>
          {index === 1 && <span className="absolute -top-3 left-6 rounded-full bg-[#315B45] px-3 py-1 text-[10px] font-semibold tracking-wide text-white">MOST POPULAR</span>}
          <h2 className="text-lg font-semibold text-[#35483A]">{plan.name}</h2><p className="mt-2 min-h-10 text-sm text-[#78847A]">{plan.description}</p>
          <p className="mt-6 text-3xl font-semibold tracking-tight text-[#263B2E]">{plan.price}</p><p className="mt-1 text-xs text-[#849087]">{plan.interval}</p>
          <Link className={`mt-6 flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold ${index === 1 ? "bg-[#315B45] text-white hover:bg-[#284A38]" : "border border-[#DDE4DA] text-[#435A48] hover:bg-[#F6F8F5]"}`} to={`/sign-up?plan=${plan.id}`}>Choose {plan.name} <ArrowRight size={15} /></Link>
          <ul className="mt-7 space-y-3 border-t border-[#EDF0EA] pt-6">{plan.features.map((feature) => <li key={feature} className="flex items-start gap-2 text-sm text-[#66736B]"><Check size={16} className="mt-0.5 shrink-0 text-[#63806A]" />{feature}</li>)}</ul>
        </article>)}
      </div>
      <p className="mx-auto mt-8 max-w-2xl text-center text-xs leading-5 text-[#849087]">Pricing shown is indicative product pricing. Billing, taxes and availability depend on your selected contract; no payment is taken during workspace setup.</p>
      <div className="mx-auto mt-12 flex max-w-2xl items-start gap-3 rounded-xl border border-[#E5EAE2] bg-white p-5 text-sm leading-6 text-[#69776C]"><ArrowDown size={17} className="mt-1 shrink-0 text-[#68816C]" /><p>Not sure yet? Start with Starter and configure your company policies first. You can review your selection from your workspace settings.</p></div>
    </main>
  </MarketingLayout>;
}

export function LegalPage({ kind }: { kind: "privacy" | "terms" }) {
  const isPrivacy = kind === "privacy";
  const title = isPrivacy ? "Privacy overview" : "Terms of use";
  const description = isPrivacy
    ? "Read the WorkSphere privacy overview and learn how to manage company and employee information."
    : "Review the WorkSphere service terms and responsibilities for workspace administrators and members.";
  return <MarketingLayout>
    <Seo title={`${title} — WorkSphere`} description={description} />
    <main className="public-wrap min-h-[75vh] max-w-4xl py-16 sm:py-24">
      <p className="public-eyebrow">WORKSPHERE · {isPrivacy ? "PRIVACY" : "TERMS"}</p><h1 className="public-display mt-4 text-5xl tracking-[-.05em] text-[#263B2E]">{title}</h1>
      <p className="mt-4 text-sm text-[#849087]">Last updated: December 2, 2026</p>
      <div className="mt-10 space-y-8 text-sm leading-7 text-[#66736B]">
        {isPrivacy ? <>
          <section><h2 className="text-lg font-semibold text-[#35483A]">A note about this overview</h2><p className="mt-2">WorkSphere helps organizations manage people, operations and internal policies. The organization that invites you to its workspace is generally responsible for deciding what information to enter and how it is used. This overview is product information, not a substitute for the privacy notice or data-processing terms your organization is required to provide.</p></section>
          <section><h2 className="text-lg font-semibold text-[#35483A]">Information in a workspace</h2><p className="mt-2">Depending on the features your organization enables, a workspace may contain account details, employee and team records, attendance, leave, task, learning and collaboration information. Only enter information that your organization is authorized to process and that is needed for the chosen purpose.</p></section>
          <section><h2 className="text-lg font-semibold text-[#35483A]">Access, retention and security</h2><p className="mt-2">Workspace access is controlled through authenticated accounts and organization membership. Your administrator manages member access and should configure retention and access practices appropriate to local requirements. Do not use WorkSphere as an emergency service or as the sole copy of critical records.</p></section>
          <section><h2 className="text-lg font-semibold text-[#35483A]">Your choices</h2><p className="mt-2">For a request about information held in your employer’s workspace, contact your organization administrator first. For service or account questions, use the contact details provided by your WorkSphere service operator. A production deployment should publish its verified legal entity, privacy contact, subprocessors, retention rules and applicable data rights here.</p></section>
        </> : <>
          <section><h2 className="text-lg font-semibold text-[#35483A]">Using the service</h2><p className="mt-2">WorkSphere provides organization workspaces for managing people, projects and internal workflows. Workspace administrators are responsible for inviting authorized users, assigning appropriate access and ensuring the organization is entitled to use information it adds to the service.</p></section>
          <section><h2 className="text-lg font-semibold text-[#35483A]">Accounts and acceptable use</h2><p className="mt-2">Keep account credentials secure, use accurate account details and promptly remove access that is no longer needed. Do not attempt to access another organization’s data, disrupt the service, upload malicious content or use the service unlawfully.</p></section>
          <section><h2 className="text-lg font-semibold text-[#35483A]">Plans and billing</h2><p className="mt-2">Plan selection during setup records a workspace preference and does not itself create a paid subscription or charge. Paid features, billing terms, service levels and cancellation terms must be agreed in a separate order or subscription agreement before payment is enabled.</p></section>
          <section><h2 className="text-lg font-semibold text-[#35483A]">Availability and changes</h2><p className="mt-2">Features may change as the service develops. Administrators should maintain appropriate backups and ensure their organization’s own policies and legal obligations are met. These terms must be reviewed and completed by the service operator before commercial launch.</p></section>
        </>}
      </div>
      <div className="mt-12 rounded-xl border border-[#E5EAE2] bg-white p-5 text-xs leading-5 text-[#7A857B]">This page is a product draft and is not legal advice. Before launch, replace any deployment-specific disclosures and have counsel review the final policy and customer terms.</div>
      <Link to="/sign-up" className="mt-8 inline-flex items-center gap-2 text-sm font-semibold text-[#3C6547]">Set up a workspace <ArrowRight size={15} /></Link>
    </main>
  </MarketingLayout>;
}

export function NotFoundPage() {
  return <MarketingLayout>
    <Seo title="Page not found — WorkSphere" description="The page you’re looking for could not be found." />
    <main className="public-wrap grid min-h-[65vh] place-items-center py-16 text-center">
      <div><p className="public-eyebrow">404 · PAGE NOT FOUND</p><h1 className="public-display mt-4 text-5xl tracking-[-.05em] text-[#263B2E]">This page took a different turn.</h1><p className="mx-auto mt-4 max-w-md text-sm leading-6 text-[#748077]">The link may be out of date, or the page may have moved.</p><Link className="public-button mt-7" to="/">Back to WorkSphere <ArrowRight size={16} /></Link></div>
    </main>
  </MarketingLayout>;
}
