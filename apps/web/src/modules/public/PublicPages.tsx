import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { Check, ChevronDown, Mail, Pause, Play, ShieldCheck } from "lucide-react";
import { Link } from "react-router-dom";
import { plans, products, productsForPlan, type ProductId } from "../../lib/productCatalog";
import HeroCanvas from "./HeroCanvas";

/*
  Public pages. Kind: software. Deal: hero centred, palette white-link-blue,
  type instrument, nav-centre, footer-dark with close-word, rhythm space,
  buttons tonal, mark ring. Moments: liquid-type (hero), line-carries-colour (products).
*/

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

function Brand({ className }: { className?: string }) {
  return (
    <Link to="/" className={`public-brand ${className ?? ""}`}>
      <span className="public-brand-mark">W</span>
      WorkSphere
    </Link>
  );
}

function NavLinkItem({ children, href }: { children: ReactNode; href: string }) {
  return (
    <a href={href} className="u-draw max-md:inline-flex max-md:min-h-[44px] max-md:items-center">
      {children}
    </a>
  );
}

export function MarketingHeader() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className={`public-header nav ${scrolled ? "is-scrolled" : ""}`}>
      <div className="public-container wrap grid h-[68px] grid-cols-[1fr_auto_1fr] items-center">
        <Brand />
        <nav className="public-nav hidden justify-self-center gap-6 text-[14px] md:flex lg:gap-8 lg:text-[15px]" aria-label="Main navigation">
          <NavLinkItem href="/#product">Product areas</NavLinkItem>
          <NavLinkItem href="/#how-it-works">Workspace setup</NavLinkItem>
          <NavLinkItem href="/pricing">Plans and prices</NavLinkItem>
        </nav>
        <div className="public-actions justify-self-end">
          <a href="/sign-in" className="hidden text-[15px] font-medium text-[#111111]/75 transition-colors hover:text-[#111111] sm:inline">
            Sign in
          </a>
          <Link to="/sign-up" className="cta-dark whitespace-nowrap max-md:px-4 max-md:py-2.5 max-md:text-sm">
            Start setup
          </Link>
        </div>
      </div>
    </header>
  );
}

export function MarketingFooter() {
  return (
    <footer className="closing graph-paper-dark bg-[#111111] text-white">
      <div className="public-container wrap flex h-full flex-col pb-24 pt-[120px] max-md:pb-16 max-md:pt-24">
        {/* Close row (close-word): heading and button, then the name set wide */}
        <div>
          <div className="flex flex-wrap items-end justify-between gap-8">
          <div className="max-w-xl">
            <h2 className="text-[#FFFFFF]">Your company on one page</h2>
            <p className="mt-4 text-lg leading-relaxed text-white/60">
              Create your WorkSphere account, switch on what you need, and write the policies down once.
            </p>
          </div>
          <Link
            to="/sign-up"
            className="inline-flex items-center justify-center rounded-full bg-[#1A4BE0] px-7 py-3.5 font-medium text-white transition-transform hover:-translate-y-0.5 active:scale-[0.98]"
          >
            Start setup
          </Link>
        </div>

          <p
            aria-hidden="true"
            className="mt-6 select-none text-[16vw] font-semibold leading-[0.95] tracking-[-0.04em] text-white/10 lg:text-[8rem]"
          >
            WorkSphere
          </p>
        </div>

        {/* Footer row: columns, then the legal row */}
        <div className="mt-auto flex flex-col gap-10 pt-10 sm:flex-row sm:justify-between">
          <nav className="flex gap-16 text-sm text-white/60" aria-label="Footer navigation">
            <div className="flex flex-col gap-3">
              <h3 className="text-[15px] font-semibold text-white">Product</h3>
              <NavLinkItem href="/#product">Product areas</NavLinkItem>
              <NavLinkItem href="/#how-it-works">Workspace setup</NavLinkItem>
              <NavLinkItem href="/pricing">Plans and prices</NavLinkItem>
              <NavLinkItem href="/#compare">Compare plans</NavLinkItem>
              <NavLinkItem href="/#faq">Questions</NavLinkItem>
            </div>
            <div className="flex flex-col gap-3">
              <h3 className="text-[15px] font-semibold text-white">Company</h3>
              <NavLinkItem href="/privacy">Privacy</NavLinkItem>
              <NavLinkItem href="/terms">Terms</NavLinkItem>
              <NavLinkItem href="/#contact">Contact</NavLinkItem>
            </div>
          </nav>
          <div className="flex flex-col gap-3 text-sm text-white/45">
            <p>WorkSphere</p>
            <p>Starter is free. No card is charged during setup.</p>
            <p>© {new Date().getFullYear()} WorkSphere. All rights reserved.</p>
          </div>
        </div>
      </div>
    </footer>
  );
}

function ScrollProgress() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      const h = document.documentElement;
      const max = h.scrollHeight - h.clientHeight;
      const p = max > 0 ? h.scrollTop / max : 0;
      if (ref.current) ref.current.style.transform = `scaleX(${p})`;
    };
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="fixed inset-x-0 top-0 z-[70] h-[2px] origin-left bg-[#1A4BE0]"
      style={{ transform: "scaleX(0)" }}
    />
  );
}

export function MarketingLayout({ children }: { children: ReactNode }) {
  useLayoutEffect(() => {
    const root = document.getElementById("root");
    root?.classList.add("public-site");
    return () => {
      root?.classList.remove("public-site");
    };
  }, []);

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-[#111111] focus:px-4 focus:py-2 focus:text-white"
      >
        Skip to content
      </a>
      <ScrollProgress />
      <MarketingHeader />
      <main id="main-content">{children}</main>
      <MarketingFooter />
    </>
  );
}

function SectionIntro({ title, intro }: { title: ReactNode; intro?: string }) {
  return (
    <div className="max-w-2xl">
      <h2>{title}</h2>
      {intro && <p className="mt-4 text-lg leading-relaxed text-[#111111]/72 max-md:text-base">{intro}</p>}
    </div>
  );
}

/** Flat filled icons, one per product area. */
function FlatIcon({ kind, className = "h-8 w-8" }: { kind: ProductId; className?: string }) {
  const common = { fill: "currentColor", className, "aria-hidden": true } as const;
  switch (kind) {
    case "people":
      return (
        <svg viewBox="0 0 48 48" {...common}>
          <circle cx="17" cy="14" r="6.5" />
          <path d="M5 40c0-8.3 5.4-13 12-13s12 4.7 12 13z" />
          <circle cx="34" cy="17" r="5" opacity="0.55" />
          <path d="M29 40c0-6.6 3.4-10.6 8.4-10.6 3.4 0 6.1 2 7.1 5l.5 5.6z" opacity="0.55" />
        </svg>
      );
    case "operations":
      return (
        <svg viewBox="0 0 48 48" {...common}>
          <path d="M19 9h10a3 3 0 0 1 3 3v3h-4v-2a1 1 0 0 0-1-1h-6a1 1 0 0 0-1 1v2h-4v-3a3 3 0 0 1 3-3z" />
          <rect x="6" y="15" width="36" height="25" rx="5" />
          <rect x="6" y="25" width="36" height="4" fill="#fff" opacity="0.45" />
          <rect x="20" y="23" width="8" height="7" rx="2" fill="#fff" opacity="0.45" />
        </svg>
      );
    case "learning":
      return (
        <svg viewBox="0 0 48 48" {...common}>
          <polygon points="24,7 45,18 24,29 3,18" />
          <path d="M11 22.5V33c0 4.4 5.8 8 13 8s13-3.6 13-8V22.5l-13 6.8z" />
          <rect x="40" y="19" width="3.5" height="11" rx="1.5" opacity="0.6" />
        </svg>
      );
    case "collaboration":
      return (
        <svg viewBox="0 0 48 48" {...common}>
          <rect x="4" y="12" width="30" height="24" rx="6" />
          <polygon points="34,20 45,14 45,34 34,28" />
          <polygon points="15,18 27,24 15,30" fill="#fff" opacity="0.55" />
        </svg>
      );
    case "growth":
      return (
        <svg viewBox="0 0 48 48" {...common}>
          <rect x="7" y="26" width="8" height="15" rx="2" />
          <rect x="20" y="18" width="8" height="23" rx="2" opacity="0.7" />
          <rect x="33" y="10" width="8" height="31" rx="2" opacity="0.45" />
          <path d="M7 16l13-7 11 5 10-8" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case "insights":
      return (
        <svg viewBox="0 0 48 48" {...common}>
          <circle cx="21" cy="21" r="13" fill="none" stroke="currentColor" strokeWidth="5" />
          <line x1="31" y1="31" x2="42" y2="42" stroke="currentColor" strokeWidth="6" strokeLinecap="round" />
          <circle cx="21" cy="21" r="4" opacity="0.65" />
        </svg>
      );
  }
}

function titleCaseRoute(value: string) {
  return value
    .split("-")
    .map((word) => word[0]?.toUpperCase() + word.slice(1))
    .join(" ");
}

/** Moment: liquid-type. The headline ripples under the pointer, then settles crisp. */
function LiquidHeadline({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLHeadingElement>(null);
  const turbRef = useRef<SVGFETurbulenceElement>(null);
  const dispRef = useRef<SVGFEDisplacementMapElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    let intensity = 0;
    let target = 0;
    let lastMove = -2000;

    const onMove = (event: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const near =
        event.clientX >= r.left - 90 &&
        event.clientX <= r.right + 90 &&
        event.clientY >= r.top - 90 &&
        event.clientY <= r.bottom + 90;
      target = near ? 1 : 0;
      lastMove = performance.now();
    };
    const tick = () => {
      const goal = performance.now() - lastMove > 900 ? 0 : target;
      intensity += (goal - intensity) * 0.07;
      if (dispRef.current) {
        dispRef.current.setAttribute("scale", String(intensity * 15));
      }
      if (turbRef.current) {
        turbRef.current.setAttribute(
          "baseFrequency",
          `${0.008 + intensity * 0.016} ${0.013 + intensity * 0.024}`
        );
      }
      raf = requestAnimationFrame(tick);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  return (
    <>
      <svg className="absolute h-0 w-0" aria-hidden="true">
        <defs>
          <filter id="liquid-type" x="-5%" y="-5%" width="110%" height="110%">
            <feTurbulence ref={turbRef} type="fractalNoise" baseFrequency="0.008 0.013" numOctaves="2" seed="7" result="n" />
            <feDisplacementMap ref={dispRef} in="SourceGraphic" in2="n" scale="0" xChannelSelector="R" yChannelSelector="G" />
          </filter>
        </defs>
      </svg>
      <h1 ref={ref} className="mx-auto max-w-[880px] max-md:text-[2.35rem]" style={{ filter: "url(#liquid-type)" }}>
        {children}
      </h1>
    </>
  );
}


/** Moment: line-carries-colour. A blue line climbs the panel; content appears whole above it. */
function ColourLinePanel({ children }: { children: ReactNode }) {
  const panelRef = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setProgress(1);
      return;
    }
    let raf = 0;
    const update = () => {
      const el = panelRef.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      // The line climbs while the panel enters the viewport and clears it
      // well before the panel reaches the top, so content never sits hidden.
      const p = Math.min(1, Math.max(0, (window.innerHeight * 0.95 - r.top) / (window.innerHeight * 0.55)));
      setProgress(p);
    };
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(update);
    };
    update();
    // Anchor jumps can land after mount; recheck until the jump settles.
    const retries = [150, 450, 900].map((delay) => window.setTimeout(update, delay));
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    window.addEventListener("load", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      retries.forEach((id) => window.clearTimeout(id));
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      window.removeEventListener("load", onScroll);
    };
  }, []);

  return (
    <div ref={panelRef} className="relative overflow-hidden rounded-[20px] border border-[#111111]/10 bg-white">
      <div
        className="absolute inset-x-6 h-[2px] bg-[#1A4BE0]"
        style={{ top: `${(1 - progress) * 100}%` }}
        aria-hidden="true"
      />
      <div className="transition-opacity duration-700" style={{ opacity: progress > 0.8 ? 1 : 0 }}>
        {children}
      </div>
    </div>
  );
}

function PlanCards() {
  return (
    <div className="grid gap-6 md:grid-cols-3">
      {plans.map((plan, index) => {
        const popular = index === 1;
        return (
          <div
            key={plan.id}
            className={
              popular
                ? "relative h-full rounded-[20px] bg-[#111111] p-6 text-white shadow-[0_30px_60px_-28px_rgb(17_17_17/0.6)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_36px_70px_-28px_rgb(17_17_17/0.7)] sm:p-8"
                : "relative h-full rounded-[20px] border border-[#111111]/12 bg-white p-6 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_24px_50px_-24px_rgb(17_17_17/0.28)] sm:p-8"
            }
          >
            {popular && (
              <span className="absolute right-5 top-5 rounded-full bg-white px-3 py-1 text-[11px] font-bold text-[#111111]">
                Most popular
              </span>
            )}
            <h3 className={`mb-2 text-xl ${popular ? "text-white" : ""}`}>{plan.name}</h3>
            <p className={`mb-5 hidden text-sm leading-relaxed sm:block ${popular ? "text-white/65" : "text-[#111111]/72"}`}>{plan.description}</p>
            <div className="mb-7 flex items-baseline gap-2">
              <span className="text-3xl font-medium tracking-tight sm:text-4xl">{plan.price}</span>
              <span className={`text-sm ${popular ? "text-white/50" : "text-[#111111]/65"}`}>{plan.interval}</span>
            </div>
            <ul className="mb-8 space-y-2.5">
              {plan.features.map((feature, featureIndex) => (
                <li
                  key={feature}
                  className={`flex items-start gap-2.5 text-sm ${popular ? "text-white/80" : "text-[#111111]/82"} ${featureIndex > 2 ? "max-md:hidden" : ""}`}
                >
                  <Check className={`mt-0.5 h-4 w-4 shrink-0 ${popular ? "text-white" : "text-[#1A4BE0]"}`} />
                  {feature}
                </li>
              ))}
            </ul>
            <Link
              to={`/sign-up?plan=${plan.id}`}
              className={
                popular
                  ? "flex w-full items-center justify-center rounded-full bg-[#1A4BE0] px-6 py-3 font-medium text-white transition-transform hover:-translate-y-0.5 active:scale-[0.98]"
                  : "cta-ghost w-full"
              }
            >
              Start with {plan.name}
            </Link>
          </div>
        );
      })}
    </div>
  );
}

const sectionH = "";

type WorkspaceView = "overview" | "employees" | "tasks";

const overviewTab = { id: "overview", label: "Overview" } as const;
const employeesTab = { id: "employees", label: "Employees" } as const;
const tasksTab = { id: "tasks", label: "Tasks" } as const;
const workspaceTabs: Array<{ id: WorkspaceView; label: string }> = [overviewTab, employeesTab, tasksTab];

/**
 * The product as live HTML in the hero window: sidebar navigation beside
 * the day's work. Tabs auto-tour every few seconds (pausing on hover,
 * focus, or the pause button) and rows cascade in on every switch.
 */
function WorkspaceWindow() {
  const [view, setView] = useState<WorkspaceView>("overview");
  const [paused, setPaused] = useState(false);
  const [holding, setHolding] = useState(false);

  useEffect(() => {
    if (paused || holding) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => {
      setView((current) => {
        const index = workspaceTabs.findIndex((tab) => tab.id === current);
        return workspaceTabs[(index + 1) % workspaceTabs.length]?.id ?? "overview";
      });
    }, 3600);
    return () => window.clearInterval(id);
  }, [paused, holding, view]);

  const tabButton = (tab: (typeof workspaceTabs)[number]) => {
    const active = view === tab.id;
    return (
      <button
        key={tab.id}
        type="button"
        aria-pressed={active}
        onClick={() => setView(tab.id)}
        className={`relative flex items-center gap-2.5 overflow-hidden rounded-lg px-3 py-2 text-left text-sm transition-colors ${
          active ? "bg-[#EEF2FE] font-semibold text-[#1A4BE0]" : "text-[#111111]/65 hover:bg-[#111111]/[0.04]"
        }`}
      >
        <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${active ? "bg-[#1A4BE0]" : "bg-[#111111]/30"}`} />
        {tab.label}
        {active && (
          <span
            key={view}
            aria-hidden="true"
            className="tab-progress absolute bottom-0 left-3 right-3 h-[2px] origin-left bg-[#1A4BE0]/70"
            style={{ animationPlayState: paused || holding ? "paused" : "running" }}
          />
        )}
      </button>
    );
  };

  return (
    <div
      role="group"
      aria-label="Workspace preview"
      onMouseEnter={() => setHolding(true)}
      onMouseLeave={() => setHolding(false)}
      onFocusCapture={() => setHolding(true)}
      onBlurCapture={() => setHolding(false)}
      className="app-frame overflow-hidden rounded-[20px] border border-[#111111]/12 bg-white text-left shadow-[0_30px_80px_-30px_rgb(17_17_17/0.35)] transition-shadow duration-300 hover:shadow-[0_36px_90px_-28px_rgb(17_17_17/0.45)]"
    >
      <div className="flex items-center justify-between gap-3 border-b border-[#111111]/10 px-5 py-3">
        <span className="flex items-center gap-3">
          <span className="flex gap-1.5" aria-hidden="true">
            <span className="h-2.5 w-2.5 rounded-full bg-[#111111]/15" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#111111]/25" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#1A4BE0]" />
          </span>
          <span className="font-mono text-xs text-[#111111]/65">Workspace</span>
        </span>
        <span className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#1A4BE0]/30 bg-[#EEF2FE] px-2.5 py-1 text-[11px] font-semibold text-[#1A4BE0]">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#1A4BE0]" aria-hidden="true" />
            Live preview
          </span>
          <button
            type="button"
            aria-pressed={paused}
            aria-label={paused ? "Play preview tour" : "Pause preview tour"}
            onClick={() => setPaused((value) => !value)}
            className="grid h-8 w-8 place-items-center rounded-full border border-[#111111]/12 text-[#111111]/60 transition-colors hover:text-[#111111]"
          >
            {paused ? <Play size={13} /> : <Pause size={13} />}
          </button>
        </span>
      </div>

      <div className="flex">
        <aside className="hidden w-56 shrink-0 flex-col border-r border-[#111111]/10 p-4 sm:flex">
          <p className="flex items-center gap-2.5 px-2 pb-4 pt-1 text-[15px] font-semibold text-[#111111]">
            <span className="grid h-7 w-7 place-items-center rounded-full border-2 border-[#111111] text-[11px] font-bold">W</span>
            WorkSphere
          </p>
          <nav className="flex flex-col gap-1 text-sm" aria-label="Preview views">
            <span className="flex flex-col gap-1">
              {tabButton(overviewTab)}
              {tabButton(employeesTab)}
            </span>
            {["Attendance", "Leave", "Projects"].map((label) => (
              <span key={label} className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-[#111111]/65">
                <span className="h-1.5 w-1.5 rounded-full bg-[#111111]/30" />
                {label}
              </span>
            ))}
            {tabButton(tasksTab)}
            {["Tickets", "Courses"].map((label) => (
              <span key={label} className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-[#111111]/65">
                <span className="h-1.5 w-1.5 rounded-full bg-[#111111]/30" />
                {label}
              </span>
            ))}
          </nav>
          <span className="mt-auto flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-[#111111]/65">
            <span className="h-1.5 w-1.5 rounded-full bg-[#111111]/30" />
            Settings
          </span>
        </aside>

        <div className="min-w-0 flex-1 p-5 sm:p-7">
          <div className="mb-5 flex gap-2 overflow-x-auto sm:hidden" role="group" aria-label="Preview views">
            {workspaceTabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                aria-pressed={view === tab.id}
                onClick={() => setView(tab.id)}
                className={`shrink-0 rounded-full border px-3.5 py-2 text-sm font-medium transition-colors ${
                  view === tab.id
                    ? "border-[#1A4BE0] bg-[#EEF2FE] text-[#1A4BE0]"
                    : "border-[#111111]/15 text-[#111111]/65"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {view === "overview" && (
            <div key="overview">
              <div className="mb-6 flex items-center justify-between gap-4">
                <div>
                  <p className="text-lg font-semibold text-[#111111]">Good morning</p>
                  <p className="text-sm text-[#111111]/55">Your workspace at a glance</p>
                </div>
                <span className="hidden rounded-full border border-[#111111]/12 px-4 py-2 text-sm text-[#111111]/45 sm:inline-block">
                  Search workspace
                </span>
              </div>
              <div className="mb-6 grid grid-cols-3 gap-3 sm:gap-4">
                {[
                  { label: "Employees", value: "—" },
                  { label: "Open tasks", value: "—" },
                  { label: "Present today", value: "—" },
                ].map((tile, i) => (
                  <div
                    key={tile.label}
                    className="view-row rounded-2xl border border-[#111111]/10 bg-[#FBFBFF] p-4"
                    style={{ animationDelay: `${i * 70}ms` }}
                  >
                    <p className="text-xs font-medium uppercase tracking-wide text-[#111111]/50">{tile.label}</p>
                    <p className="mt-1.5 text-2xl font-medium text-[#111111]">{tile.value}</p>
                  </div>
                ))}
              </div>
              <p className="mb-3 text-sm font-semibold text-[#111111]">Today</p>
              <ul className="divide-y divide-[#111111]/8">
                {[
                  { title: "Q3 planning session", meta: "Thu · 10:00 AM" },
                  { title: "Onboarding review", meta: "Fri · 2:30 PM" },
                  { title: "Product roadmap sync", meta: "Mon · 9:00 AM" },
                ].map((row, i) => (
                  <li key={row.title} className="view-row flex items-center justify-between gap-4 py-3.5" style={{ animationDelay: `${140 + i * 70}ms` }}>
                    <span className="text-[15px] text-[#111111]">{row.title}</span>
                    <span className="shrink-0 text-sm text-[#111111]/50">{row.meta}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {view === "employees" && (
            <div key="employees">
              <div className="mb-6 flex items-center justify-between gap-4">
                <div>
                  <p className="text-lg font-semibold text-[#111111]">Employees</p>
                  <p className="text-sm text-[#111111]/55">People area</p>
                </div>
                <span className="rounded-full bg-[#EEF2FE] px-3 py-1 text-xs font-medium text-[#1A4BE0]">3 records</span>
              </div>
              <ul className="divide-y divide-[#111111]/8">
                {[
                  { name: "Aarav Shah", code: "EMP-001", status: "Active", type: "Full-time" },
                  { name: "Meera Nair", code: "EMP-002", status: "Active", type: "Full-time" },
                  { name: "Rohan Verma", code: "EMP-003", status: "On leave", type: "Part-time" },
                ].map((row, i) => (
                  <li key={row.code} className="view-row flex flex-wrap items-center gap-3 py-3.5" style={{ animationDelay: `${i * 80}ms` }}>
                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#EEF2FE] text-[11px] font-bold text-[#1A4BE0]">
                      {row.name.split(" ").map((part) => part[0]).join("")}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[15px] font-medium text-[#111111]">{row.name}</span>
                      <span className="block text-xs text-[#111111]/50">{row.code} · {row.type}</span>
                    </span>
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${
                        row.status === "Active" ? "bg-[#EEF2FE] text-[#1A4BE0]" : "bg-[#111111]/[0.06] text-[#111111]/60"
                      }`}
                    >
                      {row.status === "Active" && <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#1A4BE0]" aria-hidden="true" />}
                      {row.status}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {view === "tasks" && (
            <div key="tasks">
              <div className="mb-6 flex items-center justify-between gap-4">
                <div>
                  <p className="text-lg font-semibold text-[#111111]">Tasks</p>
                  <p className="text-sm text-[#111111]/55">Operations area</p>
                </div>
                <span className="rounded-full bg-[#EEF2FE] px-3 py-1 text-xs font-medium text-[#1A4BE0]">3 open</span>
              </div>
              <ul className="divide-y divide-[#111111]/8">
                {[
                  { title: "Prepare payroll inputs", project: "Operations", status: "To do" },
                  { title: "Review leave requests", project: "People", status: "In progress" },
                  { title: "Publish onboarding guide", project: "Learning", status: "Done" },
                ].map((row, i) => (
                  <li key={row.title} className="view-row flex flex-wrap items-center gap-3 py-3.5" style={{ animationDelay: `${i * 80}ms` }}>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[15px] font-medium text-[#111111]">{row.title}</span>
                      <span className="block text-xs text-[#111111]/50">{row.project}</span>
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                        row.status === "Done"
                          ? "bg-[#111111] text-white"
                          : row.status === "In progress"
                            ? "bg-[#EEF2FE] text-[#1A4BE0]"
                            : "border border-[#111111]/15 text-[#111111]/60"
                      }`}
                    >
                      {row.status}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function LandingPage() {
  return (
    <MarketingLayout>
      <Seo
        title="WorkSphere — Workspace software for growing teams"
        description="Workspace software for growing teams. People, projects, learning and policies in one workspace you set up yourself. Starter is free."
      />

      {/* Hero (centred): pill, headline, lead, actions, product window */}
      <section
        data-enter
        data-moment="liquid-type"
        className="graph-paper relative overflow-hidden"
        onPointerMove={(event) => {
          const rect = event.currentTarget.getBoundingClientRect();
          event.currentTarget.style.setProperty("--mx", `${event.clientX - rect.left}px`);
          event.currentTarget.style.setProperty("--my", `${event.clientY - rect.top}px`);
        }}
      >
        <HeroCanvas className="pointer-events-none absolute inset-0 h-full w-full" />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(560px circle at var(--mx, 50%) var(--my, 30%), rgba(26,75,224,0.09), transparent 62%)",
          }}
        />
        <div className="public-container wrap relative z-10 flex flex-col items-center pb-20 pt-[120px] text-center max-md:pb-14 max-md:pt-24">
          <div className="hero-text flex flex-1 flex-col items-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#111111]/12 bg-white px-4 py-1.5 text-sm font-medium text-[#111111]/82">
              <span className="h-2 w-2 rounded-full bg-[#1A4BE0]" aria-hidden="true" />
              Starter is free
            </span>
            <div className="mt-4">
              <LiquidHeadline>Workspace software for growing teams</LiquidHeadline>
            </div>
            <p className="mt-6 max-w-[52ch] text-xl leading-relaxed max-md:text-base text-[#111111]/72">
              People, projects, learning and policies in one workspace you set up yourself. Switch on only the areas your
              team needs.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3 max-md:mt-6">
              <Link to="/sign-up" className="cta-dark">
                Start setup
              </Link>
              <Link to="/pricing" className="cta-ghost">
                See plans
              </Link>
            </div>

            <div className="mt-7 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-[#111111]/60">
              <span className="flex items-center gap-1.5">
                <Check size={15} className="text-[#1A4BE0]" />
                {products.length} optional product areas
              </span>
              <span className="flex items-center gap-1.5">
                <Check size={15} className="text-[#1A4BE0]" />
                No card charged during setup
              </span>
              <span className="flex items-center gap-1.5">
                <Check size={15} className="text-[#1A4BE0]" />
                Admins control products and policies
              </span>
            </div>

            {/* Product window rising out of the hero foot */}
          <div className="relative mt-12 w-full max-w-[880px]">
            <WorkspaceWindow />
            </div>
          </div>
        </div>
      </section>

      {/* Product areas — the colour-line moment */}
      <section id="product" data-moment="line-carries-colour" className="bg-[#F4F4F4]">
        <div className="public-container wrap pb-24 pt-[120px] max-md:pb-16 max-md:pt-24">
          <ColourLinePanel>
            <div className="px-6 py-8 sm:px-8">
              <SectionIntro
                title="Product areas"
                intro="Six optional areas. Enable what fits today, add the rest when you hire for it."
              />
              <div className="mt-12">
                {products.map((product) => {
                  const starterIncluded = product.id === "people" || product.id === "operations";
                  const tagClass = starterIncluded
                    ? "border-[#111111]/15 text-[#111111]/72"
                    : "border-[#1A4BE0]/30 bg-[#EEF2FE] text-[#1A4BE0]";
                  const tagText = starterIncluded ? "Included in Starter" : "Growth and Enterprise";
                  return (
                    <div
                      key={product.id}
                      className="group grid grid-cols-[44px_1fr] items-center gap-x-4 gap-y-2 border-b border-[#111111]/10 px-4 py-3 transition-colors sm:py-4 hover:bg-[#EEF2FE] sm:grid-cols-[52px_210px_1fr_auto] sm:gap-y-0"
                    >
                      <span className="icon-chip transition-transform duration-300 group-hover:scale-105">
                        <FlatIcon kind={product.id} className="h-6 w-6 sm:h-7 sm:w-7" />
                      </span>
                      <h3 className="text-xl">{product.name}</h3>
                      <div className="col-span-2 sm:col-span-1">
                        <p className="text-sm leading-relaxed text-[#111111]/72 sm:text-[15px]">{product.description}</p>
                        <p className="mt-1 hidden text-sm text-[#111111]/65 sm:block">
                          {product.routes.slice(0, 3).map((route) => titleCaseRoute(route)).join(", ")}
                        </p>
                        <span className={`mt-2 inline-block rounded-full border px-3 py-1 text-xs font-medium sm:hidden ${tagClass}`}>
                          {tagText}
                        </span>
                      </div>
                      <span className={`hidden justify-self-end rounded-full border px-3 py-1 text-xs font-medium sm:block ${tagClass}`}>
                        {tagText}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </ColourLinePanel>
        </div>
      </section>

      {/* Workspace setup */}
      <section id="how-it-works" className={sectionH}>
        <div className="public-container wrap pb-24 pt-[120px] max-md:pb-16 max-md:pt-24">
          <SectionIntro
            title="Workspace setup"
            intro="Three steps in order. Most companies are running the same day they sign up."
          />
          <div className="relative mt-12 grid gap-12 md:grid-cols-3 md:gap-6">
            <div aria-hidden="true" className="absolute left-[16%] right-[16%] top-7 hidden h-px bg-[#111111]/15 md:block" />
            {[
              {
                number: "1",
                title: "Create your WorkSphere account",
                description: "Confirm your email and name your workspace. Invite the people who should be in it from day one.",
              },
              {
                number: "2",
                title: "Choose your products",
                description:
                  "Switch on the areas that fit how your team works. People and Operations come with Starter; the rest become available as you grow.",
              },
              {
                number: "3",
                title: "Leave settings in WorkSphere",
                description: "Set leave, approvals, attendance and the work week once, in writing.",
              },
            ].map((step) => (
              <div key={step.number} className="group relative">
                <span className="relative z-10 grid h-14 w-14 place-items-center rounded-full border-2 border-[#111111] bg-white text-lg font-semibold text-[#111111] transition-transform duration-300 group-hover:scale-105">
                  {step.number}
                </span>
                <h3 className="mt-6 text-xl">{step.title}</h3>
                <p className="mt-2 max-w-sm leading-relaxed text-[#111111]/72">{step.description}</p>
                <div aria-hidden="true" className="mt-6 max-w-sm">
                  {step.number === "1" && (
                    <div className="space-y-2">
                      <div className="h-9 rounded-lg border border-[#111111]/15 bg-white px-3 py-2.5">
                        <div className="h-2 w-28 rounded bg-[#111111]/15" />
                      </div>
                      <div className="h-9 rounded-lg bg-[#1A4BE0] px-3 py-2.5">
                        <div className="h-2 w-16 rounded bg-white/60" />
                      </div>
                    </div>
                  )}
                  {step.number === "2" && (
                    <div className="flex flex-wrap gap-2">
                      <span className="rounded-full border border-[#1A4BE0]/40 bg-[#EEF2FE] px-3 py-1.5 text-xs font-medium text-[#1A4BE0]">People · on</span>
                      <span className="rounded-full border border-[#1A4BE0]/40 bg-[#EEF2FE] px-3 py-1.5 text-xs font-medium text-[#1A4BE0]">Operations · on</span>
                      <span className="rounded-full border border-dashed border-[#111111]/25 px-3 py-1.5 text-xs font-medium text-[#111111]/50">Learning · off</span>
                    </div>
                  )}
                  {step.number === "3" && (
                    <div className="flex flex-wrap gap-2">
                      <span className="rounded-full bg-[#EEF2FE] px-3 py-1.5 text-xs font-medium text-[#1A4BE0]">Leave · 20 days</span>
                      <span className="rounded-full bg-[#111111]/[0.06] px-3 py-1.5 text-xs font-medium text-[#111111]/70">Mon–Fri</span>
                      <span className="rounded-full bg-[#111111]/[0.06] px-3 py-1.5 text-xs font-medium text-[#111111]/70">Approvals on</span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-12 rounded-[20px] border border-[#111111]/12 bg-white p-6 transition-transform duration-300 hover:-translate-y-0.5 sm:p-8">
            <div className="mb-4 flex items-center justify-between">
              <p className="font-semibold text-[#111111]">First-day checklist</p>
              <p className="text-sm text-[#111111]/68">3 of 4 done</p>
            </div>
            <ul className="divide-y divide-[#111111]/8">
              {[
                { label: "Invite your team", done: true },
                { label: "Switch on People and Operations", done: true },
                { label: "Set the leave allowance", done: true },
                { label: "Add your first project", done: false },
              ].map((item) => (
                <li key={item.label} className="flex items-center gap-4 py-3.5">
                  <span
                    className={`grid h-8 w-8 shrink-0 place-items-center rounded-full ${
                      item.done ? "bg-[#1A4BE0] text-white" : "border-2 border-[#111111]/25"
                    }`}
                    aria-hidden="true"
                  >
                    {item.done && <Check size={13} strokeWidth={3} />}
                  </span>
                  <span className={`flex-1 text-[15px] ${item.done ? "text-[#111111]/82" : "text-[#111111]"}`}>{item.label}</span>
                  <span className="text-sm text-[#111111]/65">{item.done ? "Done" : "Open"}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Company policies */}
      <section className="bg-[#F4F4F4]">
        <div className="public-container wrap grid items-center gap-12 pb-24 pt-[120px] max-md:pb-16 max-md:pt-24 lg:grid-cols-[510px_1fr] lg:gap-0">
          <div className="lg:pr-12">
            <SectionIntro
              title="WorkSphere policies"
              intro="Leave, approvals and attendance, set once by an admin and visible to everyone. No hunting through chat threads for what was agreed."
            />
            <p className="mt-6 text-[15px] leading-relaxed text-[#111111]/70">
              Policies are stored per workspace and enforced by the modules that use them, rolling out module by
              module. Only company admins can change them.
            </p>
          </div>
          <div className="lg:col-span-7">
            <div className="rounded-[20px] border border-[#111111]/12 bg-white p-6 shadow-[0_24px_50px_-32px_rgb(17_17_17/0.35)] transition-transform duration-300 hover:-translate-y-0.5 sm:p-8">
              <div className="flex items-center justify-between pb-5">
                <p className="font-semibold text-[#111111]">Company policies</p>
                <ShieldCheck size={20} className="text-[#1A4BE0]" />
              </div>
              <div className="divide-y divide-[#111111]/8">
                <div className="flex flex-wrap items-center justify-between gap-3 py-4">
                  <div>
                    <p className="font-medium text-[#111111]">Annual leave allowance</p>
                    <p className="text-sm text-[#111111]/68">Per person, per year</p>
                  </div>
                  <span className="rounded-full bg-[#EEF2FE] px-3.5 py-1.5 text-sm font-medium text-[#1A4BE0]">20 days</span>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-3 py-4">
                  <div>
                    <p className="font-medium text-[#111111]">Manager approval for leave</p>
                    <p className="text-sm text-[#111111]/68">Requests start as pending</p>
                  </div>
                  <span className="flex items-center gap-2.5 text-sm text-[#111111]/72">
                    <span className="relative h-6 w-11 rounded-full bg-[#1A4BE0]" aria-hidden="true">
                      <span className="absolute right-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow" />
                    </span>
                    Required
                  </span>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-3 py-4">
                  <div>
                    <p className="font-medium text-[#111111]">Attendance check-in</p>
                    <p className="text-sm text-[#111111]/68">Let the team record working hours</p>
                  </div>
                  <span className="flex items-center gap-2.5 text-sm text-[#111111]/72">
                    <span className="relative h-6 w-11 rounded-full bg-[#1A4BE0]" aria-hidden="true">
                      <span className="absolute right-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow" />
                    </span>
                    Enabled
                  </span>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-3 py-4">
                  <div>
                    <p className="font-medium text-[#111111]">Work week</p>
                    <p className="text-sm text-[#111111]/68">Working days</p>
                  </div>
                  <span className="flex gap-1 sm:gap-1.5" aria-label="Monday to Friday">
                    {["M", "T", "W", "T", "F"].map((day, i) => (
                      <span key={i} className="grid h-7 w-7 place-items-center rounded-md bg-[#111111] text-xs font-semibold text-white sm:h-8 sm:w-8">
                        {day}
                      </span>
                    ))}
                    {["S", "S"].map((day, i) => (
                      <span
                        key={`w-${i}`}
                        className="grid h-7 w-7 place-items-center rounded-md border border-[#111111]/20 text-xs font-semibold text-[#111111]/62 sm:h-8 sm:w-8"
                      >
                        {day}
                      </span>
                    ))}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>


      {/* Plans and prices */}
      <section id="pricing" className="bg-[#F4F4F4]">
        <div className="public-container wrap pb-24 pt-[120px] max-md:pb-16 max-md:pt-24">
          <SectionIntro
            title="Plans and prices"
            intro="Start free. Move up when the team does. Choosing a plan during setup charges nothing."
          />
          <div className="mt-12">
            <PlanCards />
          </div>
          <p className="mt-8 max-w-2xl text-sm leading-relaxed text-[#111111]/68">
            Prices shown are indicative product pricing. Billing, taxes and availability depend on your contract, and
            plan selection during setup records a workspace preference only.
          </p>
        </div>
      </section>

      {/* Questions */}
      {/* Plans compared */}
      <section id="compare">
        <div className="public-container wrap pb-24 pt-[120px] max-md:pb-16 max-md:pt-24">
          <SectionIntro
            title="Plans compared"
            intro="Every plan, side by side. Starter covers the essentials; Growth and Enterprise include all six areas."
          />
          <div className="mt-12 overflow-x-auto rounded-[20px] border border-[#111111]/12 bg-white px-6 py-2 shadow-[0_24px_50px_-32px_rgb(17_17_17/0.35)]">
            <table className="w-full min-w-[560px] border-collapse text-left">
              <thead>
                <tr className="border-b-2 border-[#111111]/15">
                  <th scope="col" className="sticky left-0 bg-white py-4 pr-4 text-[15px] font-semibold text-[#111111]">
                    Area
                  </th>
                  {plans.map((plan) => (
                    <th
                      key={plan.id}
                      scope="col"
                      className={`px-4 py-4 text-[15px] font-semibold ${plan.id === "growth" ? "bg-[#111111]/[0.04] text-[#111111]" : "text-[#111111]"}`}
                    >
                      {plan.name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {[
                  ...products.map((product) => ({
                    label: product.name,
                    values: plans.map((plan) => productsForPlan(plan.id)[product.id]),
                  })),
                  { label: "Company policies", values: [true, true, true] },
                  { label: "Multiple workspaces", values: [false, true, true] },
                  { label: "Custom products and policies", values: [false, true, true] },
                ].map((row) => (
                  <tr key={row.label} className="border-b border-[#111111]/8">
                    <th scope="row" className="sticky left-0 bg-white py-4 pr-4 text-[15px] font-medium text-[#111111]">
                      {row.label}
                    </th>
                    {row.values.map((included, i) => (
                      <td
                        key={i}
                        className={`px-4 py-4 ${plans[i]?.id === "growth" ? "bg-[#111111]/[0.04]" : ""}`}
                      >
                        {included ? (
                          <Check size={18} className="text-[#1A4BE0]" aria-label="Included" />
                        ) : (
                          <span className="text-[#111111]/35" aria-label="Not included">
                            —
                          </span>
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-6 max-w-2xl text-sm leading-relaxed text-[#111111]/55">
            Plan selection during setup records a preference. Billing starts only on a signed contract.
          </p>
        </div>
      </section>

      <section id="faq" className="bg-[#F4F4F4]">
        <div className="public-container wrap pb-24 pt-[120px] max-md:pb-16 max-md:pt-24">
          <SectionIntro title="Questions" intro="Short answers, from what is already on this page." />
          <div className="mt-12 max-w-3xl border-t border-[#111111]/10">
            {[
              {
                q: "Is Starter really free?",
                a: "Yes. Starter includes People and Operations, and no card is charged during setup.",
              },
              {
                q: "Can we switch product areas on or off later?",
                a: "Yes. Admins change products in company settings at any time, and anything switched off leaves the navigation right away.",
              },
              {
                q: "Who can change company policies?",
                a: "Only company admins. Everyone else sees the same written rules.",
              },
              {
                q: "What happens if we move back to Starter?",
                a: "The Growth and Enterprise areas leave your navigation. Your workspace data stays where it is.",
              },
            ].map((item) => (
              <details key={item.q} className="group border-b border-[#111111]/10">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-lg font-medium text-[#111111] [&::-webkit-details-marker]:hidden">
                  {item.q}
                  <ChevronDown size={20} className="shrink-0 text-[#111111]/50 transition-transform duration-300 group-open:rotate-180" />
                </summary>
                <div className="faq-answer">
                  <div>
                    <p className="max-w-2xl pb-6 leading-relaxed text-[#111111]/70">{item.a}</p>
                  </div>
                </div>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Contact */}
      <section id="contact" className="">
        <div className="public-container wrap grid gap-12 pb-24 pt-[120px] max-md:gap-8 max-md:pb-16 max-md:pt-24 lg:grid-cols-[510px_1fr] lg:gap-0">
          <div className="lg:col-span-5">
            <SectionIntro
              title="Contact WorkSphere"
              intro="Send a message and a human will reply. For anything held in your employer's workspace, ask your administrator first."
            />
            <a href="mailto:hello@worksphere.example" className="cta-ghost mt-8">
              <Mail size={16} className="mr-2" />
              Email us
            </a>
            <div className="mt-8 hidden pt-8 md:block">
              <p className="mb-5 font-semibold text-[#111111]">What happens next</p>
              <ol className="space-y-3">
                {[
                  "Send the message or email us.",
                  "We reply within a day.",
                  "You set up your workspace with the answer in hand.",
                ].map((line, i) => (
                  <li key={line} className="flex items-start gap-3.5">
                    <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full border-2 border-[#111111] text-[13px] font-semibold text-[#111111]">
                      {i + 1}
                    </span>
                    <span className="pt-0.5 text-[15px] text-[#111111]/70">{line}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
          <form
            className="rounded-[20px] border border-[#111111]/12 bg-white p-6 shadow-[0_24px_50px_-32px_rgb(17_17_17/0.35)] sm:p-8 lg:col-span-7"
            action="mailto:hello@worksphere.example"
            method="post"
            encType="text/plain"
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-2">
                <label className="text-sm font-medium text-[#111111]/82" htmlFor="contact-name">
                  Full name
                </label>
                <input
                  id="contact-name"
                  name="name"
                  required
                 
                  className="w-full rounded-lg border border-[#111111]/15 bg-white px-3 py-2 text-[#111111] shadow-sm sm:py-2.5 transition-colors focus:border-[#1A4BE0] focus:outline-none focus:ring-1 focus:ring-[#1A4BE0]"
                />
              </div>
              <div className="flex flex-col gap-2">
                <label className="text-sm font-medium text-[#111111]/82" htmlFor="contact-email">
                  Work email
                </label>
                <input
                  id="contact-email"
                  name="email"
                  required
                  type="email"
                 
                  className="w-full rounded-lg border border-[#111111]/15 bg-white px-3 py-2 text-[#111111] shadow-sm sm:py-2.5 transition-colors focus:border-[#1A4BE0] focus:outline-none focus:ring-1 focus:ring-[#1A4BE0]"
                />
              </div>
            </div>
            <div className="mt-3 flex flex-col gap-2">
              <label className="text-sm font-medium text-[#111111]/82" htmlFor="contact-message">
                Message
              </label>
              <textarea
                id="contact-message"
                name="message"
                required
                rows={3}
                className="h-[76px] w-full rounded-lg border border-[#111111]/15 bg-white px-3 py-2 text-[#111111] shadow-sm transition-colors focus:border-[#1A4BE0] focus:outline-none focus:ring-1 focus:ring-[#1A4BE0] sm:h-auto sm:py-2.5"
              />
            </div>
            <button type="submit" className="cta-dark mt-6 w-full">
              Send message
            </button>
          </form>
        </div>
      </section>
    </MarketingLayout>
  );
}


export function PricingPage() {
  return (
    <MarketingLayout>
      <Seo title="Plans and prices — WorkSphere" description="Workspace software for growing teams. Compare Starter, Growth and Enterprise. Starter is free." />
      <section className="graph-paper">
        <div className="public-container wrap pb-24 pt-[120px] max-md:pb-16 max-md:pt-24">
          <h1>
            Pick a plan.
            <br />
            Change it anytime.
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-[#111111]/72">
            Start with the essentials and move up when the team does. Choosing a plan during setup charges nothing.
          </p>
        </div>
      </section>
      <section className="">
        <div className="public-container wrap pb-24 pt-[120px] max-md:pb-16 max-md:pt-24">
          <PlanCards />
          <div className="mt-14 grid gap-10 pt-10 md:grid-cols-3">
            {[
              {
                title: "No payment during setup",
                text: "Plan selection records a preference. Billing starts only on a signed contract.",
              },
              {
                title: "Change as you grow",
                text: "Upgrade, downgrade or switch products from company settings, whenever you need to.",
              },
              {
                title: "Admins stay in control",
                text: "Only workspace admins can change plans, products and policies.",
              },
            ].map((item) => (
              <div key={item.title}>
                <h3 className="mb-2 text-lg">{item.title}</h3>
                <p className="leading-relaxed text-[#111111]/72">{item.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </MarketingLayout>
  );
}

export function LegalPage({ kind }: { kind: "privacy" | "terms" }) {
  const isPrivacy = kind === "privacy";
  const title = isPrivacy ? "Privacy overview" : "Terms of use";
  const description = isPrivacy
    ? "Read the WorkSphere privacy overview and learn how to manage company and employee information."
    : "Review the WorkSphere service terms and responsibilities for workspace administrators and members.";
  return (
    <MarketingLayout>
      <Seo title={title + " — WorkSphere"} description={description} />
      <section>
        <div className="public-container wrap max-w-3xl pb-24 pt-[120px] max-md:pt-24">
          <h1 className="!text-4xl sm:!text-5xl">{title}</h1>
          <p className="mb-10 mt-4 text-sm text-[#111111]/68">Last updated: December 2, 2026</p>
          <div className="space-y-9 text-[15px] leading-relaxed text-[#111111]/78">
            {isPrivacy ? (
              <>
                <section>
                  <h2 className="mb-2 !text-xl">A note about this overview</h2>
                  <p>WorkSphere helps organizations manage people, operations and internal policies. The organization that invites you to its workspace is generally responsible for deciding what information to enter and how it is used.</p>
                </section>
                <section>
                  <h2 className="mb-2 !text-xl">Information in a workspace</h2>
                  <p>Depending on the features your organization enables, a workspace may contain account details, employee records, attendance, leave, task, learning and collaboration information.</p>
                </section>
                <section>
                  <h2 className="mb-2 !text-xl">Access, retention and security</h2>
                  <p>Workspace access is controlled through authenticated accounts and organization membership.</p>
                </section>
                <section>
                  <h2 className="mb-2 !text-xl">Your choices</h2>
                  <p>For a request about information held in your employer's workspace, contact your organization administrator first.</p>
                </section>
              </>
            ) : (
              <>
                <section>
                  <h2 className="mb-2 !text-xl">Using the service</h2>
                  <p>WorkSphere provides organization workspaces for managing people, projects and internal workflows.</p>
                </section>
                <section>
                  <h2 className="mb-2 !text-xl">Accounts and acceptable use</h2>
                  <p>Keep account credentials secure and promptly remove access that is no longer needed.</p>
                </section>
                <section>
                  <h2 className="mb-2 !text-xl">Plans and billing</h2>
                  <p>Plan selection during setup records a workspace preference and does not itself create a paid subscription.</p>
                </section>
                <section>
                  <h2 className="mb-2 !text-xl">Availability and changes</h2>
                  <p>Features may change as the service develops.</p>
                </section>
              </>
            )}
          </div>
          <div className="mt-12 rounded-2xl border border-[#111111]/10 bg-[#EEF2FE] p-6 text-sm leading-relaxed text-[#111111]/72">
            This page is a product draft and is not legal advice. Before launch, replace any deployment-specific
            disclosures and have counsel review the final policy and customer terms.
          </div>
          <Link to="/sign-up" className="mt-9 inline-flex text-sm font-semibold text-[#1A4BE0] transition-colors hover:text-[#111111]">
            Set up a workspace
          </Link>
        </div>
      </section>
    </MarketingLayout>
  );
}

export function NotFoundPage() {
  return (
    <MarketingLayout>
      <Seo title="Page not found — WorkSphere" description="The page you're looking for could not be found." />
      <section>
        <div className="public-container wrap max-w-2xl pb-28 pt-[120px] max-md:pt-24">
          <h1 className="!text-4xl sm:!text-5xl">This page is not part of the company.</h1>
          <p className="mb-10 mt-6 leading-relaxed text-[#111111]/72">
            The link may be out of date, or the page may have moved. Head back to the start and pick up where you left
            off.
          </p>
          <Link to="/" className="cta-dark">
            Back to WorkSphere
          </Link>
        </div>
      </section>
    </MarketingLayout>
  );
}
