import { useEffect, type ReactNode } from "react";
import { ArrowRight, Check, ChevronRight, CircleCheck, Clock, Layers, Mail, Phone, ShieldCheck, Sparkles, Star, Users, Video, Wallet, Zap } from "lucide-react";
import { Link } from "react-router-dom";
import { plans, products } from "../../lib/productCatalog";
import { Button, Card, Section, SectionHeading, Badge, Grid } from "@worksphere/ui";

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
    <Link to="/" className={className ? "flex items-center gap-2.5 text-[#111827] font-bold tracking-tight " + className : "flex items-center gap-2.5 text-[#111827] font-bold tracking-tight"}>
      <div className="grid h-8 w-8 place-items-center rounded-lg bg-[#0F766E] text-white text-xs font-black">W</div>
      WorkSphere
    </Link>
  );
}

function NavLinkItem({ children, href }: { children: ReactNode; href: string }) {
  return (
    <a href={href} className="text-sm font-medium text-[#4B5563] hover:text-[#0F766E] transition-colors">
      {children}
    </a>
  );
}

export function MarketingHeader() {
  return (
    <header className="public-header">
      <div className="public-container flex h-[64px] items-center justify-between">
        <Brand />
        <nav className="public-nav hidden md:flex" aria-label="Main navigation">
          <NavLinkItem href="/#product">Product</NavLinkItem>
          <NavLinkItem href="/#how-it-works">How it works</NavLinkItem>
          <NavLinkItem href="/pricing">Plans</NavLinkItem>
        </nav>
        <div className="public-actions flex items-center gap-3">
          <a href="/sign-in" className="hidden text-sm font-medium text-[#4B5563] sm:inline">
            Sign in
          </a>
          <Button asChild variant="primary" size="sm" className="px-4">
            <Link to="/sign-up">Get started <ArrowRight size={14} /></Link>
          </Button>
        </div>
      </div>
    </header>
  );
}

export function MarketingFooter() {
  return (
    <footer className="border-t border-[#E5E7EB] bg-white py-12">
      <div className="public-container">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-8">
          <div className="flex flex-col gap-4">
            <Brand className="text-sm" />
            <p className="text-sm text-[#6B7280] leading-relaxed">
              One calm, connected space to run your company — people, operations and policies, in one place.
            </p>
          </div>
          <nav className="flex flex-col sm:flex-row gap-8 text-sm text-[#6B7280]" aria-label="Footer navigation">
            <div className="flex flex-col gap-3">
              <h4 className="text-[#111827] font-semibold">Product</h4>
              <NavLinkItem href="/#product">Overview</NavLinkItem>
              <NavLinkItem href="/#how-it-works">How it works</NavLinkItem>
              <NavLinkItem href="/pricing">Plans</NavLinkItem>
            </div>
            <div className="flex flex-col gap-3">
              <h4 className="text-[#111827] font-semibold">Company</h4>
              <NavLinkItem href="/privacy">Privacy</NavLinkItem>
              <NavLinkItem href="/terms">Terms</NavLinkItem>
              <NavLinkItem href="/#contact">Contact</NavLinkItem>
            </div>
          </nav>
        </div>
        <div className="mt-8 pt-8 border-t border-[#F3F4F6] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 text-xs text-[#9CA3AF]">
          <p>© {new Date().getFullYear()} WorkSphere. All rights reserved.</p>
          <div className="flex gap-6">
            <NavLinkItem href="/privacy">Privacy</NavLinkItem>
            <NavLinkItem href="/terms">Terms</NavLinkItem>
          </div>
        </div>
      </div>
    </footer>
  );
}

export function MarketingLayout({ children }: { children: ReactNode }) {
  return (
    <div className="public-site">
      <MarketingHeader />
      <main>{children}</main>
      <MarketingFooter />
    </div>
  );
}

export function LandingPage() {
  return (
    <MarketingLayout>
      <Seo
        title="WorkSphere — Run your company in one calm space"
        description="People, operations and company policies together in one thoughtful workspace. Set up your WorkSphere in minutes."
      />

      <section className="relative overflow-hidden">
        <div className="absolute inset-0 -z-10">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[800px] bg-[#0F766E]/6 rounded-full blur-[120px] -translate-y-1/3" />
          <div className="absolute bottom-0 right-1/2 translate-x-1/2 w-[600px] h-[600px] bg-[#B45309]/8 rounded-full blur-[100px] translate-y-1/4" />
        </div>
        <div className="public-container pt-20 pb-32 sm:pt-32 sm:pb-40 text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#E5E7EB] bg-[#F3F4F6] px-3 py-1 text-[10px] font-bold tracking-wider text-[#0F766E] uppercase mb-8">
            <span className="h-1.5 w-1.5 rounded-full bg-[#0F766E]" />
            New: Workspaces for growing teams
          </div>
          <p className="public-eyebrow mb-4">The work behind good work</p>
          <h1 className="mb-6 max-w-4xl mx-auto">
            Make the work behind your work{" "}
            <span className="relative">
              feel simpler.
              <span className="absolute -bottom-4 left-0 right-0 h-[3px] bg-[#0F766E]/12 rounded-full" />
            </span>
          </h1>
          <p className="public-lede mb-10 max-w-2xl mx-auto">
            People, policies and progress — together in one thoughtful space built around the way your company works.
            Start with what you need. Shape the rest as you grow.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Button asChild size="lg" className="w-full sm:w-auto px-8">
              <Link to="/sign-up">Build your workspace <ArrowRight size={16} /></Link>
            </Button>
            <Button asChild variant="outline" size="lg" className="w-full sm:w-auto px-8">
              <Link to="/pricing">Explore plans <ArrowRight size={16} /></Link>
            </Button>
          </div>
          <p className="mt-8 text-xs text-[#9CA3AF] tracking-wider uppercase">
            No credit card required · Set up in minutes
          </p>
        </div>

        <div className="public-container relative -mt-24 sm:-mt-32 overflow-hidden">
          <div className="relative mx-auto max-w-[1000px] rounded-2xl border border-[#E5E7EB] bg-white shadow-[0_24px_48px_-6px_rgb(0_0_0_/_0_._08)]">
            <div className="flex h-12 items-center justify-between border-b border-[#ECECEC] bg-white px-4 py-2">
              <div className="flex items-center gap-2 text-xs font-medium text-[#374151]">
                <div className="h-4 w-4 rounded-full bg-[#0F766E] text-[10px] font-bold text-white flex items-center justify-center">W</div>
                <span>WorkSphere</span>
              </div>
              <div className="flex gap-1">
                <div className="h-2.5 w-2.5 rounded-full bg-[#FCA5A5]" />
                <div className="h-2.5 w-2.5 rounded-full bg-[#FCD34D]" />
                <div className="h-2.5 w-2.5 rounded-full bg-[#86EFAC]" />
              </div>
            </div>
            <div className="p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-4 h-[320px] rounded-xl border border-[#F3F4F6] bg-[#F9FAFB] p-4">
                <div className="flex flex-col gap-3">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="h-7 w-7 rounded-full border border-[#E5E7EB] bg-[#E5E7EB] text-[#6B7280] font-medium items-center justify-center text-xs">S</div>
                    <span className="text-xs font-medium text-[#111827]">Sarah Chen</span>
                    <Badge variant="secondary">Owner</Badge>
                  </div>
                  <div className="h-4 w-24 rounded bg-[#F3F4F6]" />
                  <div className="h-4 w-64 rounded bg-[#F3F4F6]" />
                  <div className="mt-2 h-4 w-48 rounded bg-[#F3F4F6]" />
                  <div className="mt-1 h-3 w-40 rounded bg-[#F3F4F6]" />
                </div>
              </div>
              <div className="lg:col-span-8 grid grid-cols-2 gap-4">
                <div className="col-span-2 h-72 rounded-xl border border-[#F3F4F6] bg-[#F9FAFB] p-4">
                  <div className="flex items-center gap-2 mb-4">
                    <div className="h-6 w-6 rounded-full bg-[#DC2626] text-[10px] font-bold text-white flex items-center justify-center">T</div>
                    <span className="text-xs font-medium text-[#111827]">Team activity</span>
                  </div>
                  <div className="flex h-32 items-end gap-2">
                    {[40, 65, 52, 78, 60, 85, 70].map((h, i) => (
                      <div key={i} className="flex flex-col items-center gap-1 w-full" style={{ flex: 1 }}>
                        <div className={`w-full rounded-t-sm bg-[#CCFBF1] ${h > 70 ? "h-[75%]" : h > 60 ? "h-[60%]" : h > 50 ? "h-[50%]" : h > 40 ? "h-[40%]" : "h-[35%]"}`} />
                        <span className="text-[10px] text-[#9CA3AF]">{["M", "T", "W", "T", "F", "S", "S"][i]}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="h-72 rounded-xl border border-[#F3F4F6] bg-[#F9FAFB] p-4">
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <div className="h-8 w-8 rounded-full bg-[#0F766E]/10 flex items-center justify-center text-[#0F766E] text-[10px] font-bold">1</div>
                      <div className="flex-1">
                        <div className="text-xs font-medium text-[#111827]">Q3 Planning session</div>
                        <div className="text-xs text-[#6B7280]">Thu, 14 Aug · 10:00 AM</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="h-8 w-8 rounded-full bg-[#B45309]/10 flex items-center justify-center text-[#B45309] text-[10px] font-bold">2</div>
                      <div className="flex-1">
                        <div className="text-xs font-medium text-[#111827]">Employee onboarding review</div>
                        <div className="text-xs text-[#6B7280]">Fri, 15 Aug · 2:30 PM</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="h-8 w-8 rounded-full bg-[#16A34A]/10 flex items-center justify-center text-[#16A34A] text-[10px] font-bold">3</div>
                      <div className="flex-1">
                        <div className="text-xs font-medium text-[#111827]">Product roadmap sync</div>
                        <div className="text-xs text-[#6B7280]">Mon, 18 Aug · 9:00 AM</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="border-y border-[#E5E7EB] bg-white py-8">
        <div className="public-container flex flex-wrap items-center justify-center gap-12 md:gap-24">
          <div className="flex items-center gap-3 text-sm text-[#6B7280]">
            <ShieldCheck className="h-5 w-5 text-[#0F766E]" />
            <span>Your data stays yours</span>
          </div>
          <div className="flex items-center gap-3 text-sm text-[#6B7280]">
            <Layers className="h-5 w-5 text-[#0F766E]" />
            <span>Choose the tools you need</span>
          </div>
          <div className="flex items-center gap-3 text-sm text-[#6B7280]">
            <Zap className="h-5 w-5 text-[#0F766E]" />
            <span>Set up in minutes</span>
          </div>
        </div>
      </section>

      <section id="product" className="section">
        <SectionHeading
          kicker="One space, your way"
          title="Everything in its right place."
          description="Start with what matters now. Bring more of your day-to-day together when you're ready."
        />
        <Grid cols="3">
          {products.map((product, index) => (
            <Card key={product.id} hover>
              <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-[#F3F4F6] text-[#0F766E]">
                {index === 0 ? <Users className="h-5 w-5" /> : index === 1 ? <Layers className="h-5 w-5" /> : <Video className="h-5 w-5" />}
              </div>
              <h3 className="mb-2 text-lg font-semibold">{product.name}</h3>
              <p className="text-sm text-[#6B7280]">{product.description}</p>
              <Link to="/sign-up" className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#0F766E] hover:underline">
                Learn more <ArrowRight size={14} />
              </Link>
            </Card>
          ))}
        </Grid>
      </section>

      <section id="how-it-works" className="section bg-[#F4F5F5]">
        <div className="public-container">
          <SectionHeading
            kicker="A clearer start"
            title="Your company.<br />Your choices."
            description="Build a workspace around your team — without a long setup or a one-size-fits-all playbook."
          />
          <Grid cols="3">
            {[
              { number: "01", title: "Create your account", description: "Give your company a secure home and invite the right people.", icon: <ShieldCheck /> },
              { number: "02", title: "Choose your products", description: "Switch on the tools that fit the way your team works.", icon: <Layers /> },
              { number: "03", title: "Set your policies", description: "Make your working practices clear from day one.", icon: <Check /> },
            ].map((step) => (
              <Card key={step.number} padding="p-6" hover>
                <div className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-[#F3F4F6] text-[#0F766E] font-bold text-sm mb-4">
                  {step.number}
                </div>
                <h3 className="mb-2 text-lg font-semibold">{step.title}</h3>
                <p className="text-sm text-[#6B7280]">{step.description}</p>
              </Card>
            ))}
          </Grid>
        </div>
      </section>

      <section id="pricing" className="section">
        <SectionHeading
          kicker="Room to grow"
          title="A plan that meets you <em>where you are.</em>"
          description="Start with the essentials. Move up when your team is ready."
        />
        <Grid cols="3">
          {plans.map((plan, index) => (
            <Card key={plan.id} padding="p-8" hover className={index === 1 ? "relative border-[#0F766E] shadow-medium" : "relative border-[#E5E7EB]"}>
              {index === 1 && <Badge className="absolute top-4 left-4">Most popular</Badge>}
              <h3 className="mb-2 text-lg font-semibold">{plan.name}</h3>
              <p className="mb-6 text-sm text-[#6B7280]">{plan.description}</p>
              <div className="mb-8">
                <span className="text-3xl font-bold text-[#111827]">{plan.price}</span>
                <span className="text-sm text-[#9CA3AF]">{plan.interval}</span>
              </div>
              <ul className="space-y-3 mb-8">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-2 text-sm text-[#4B5563]">
                    <Check className="mt-0.5 shrink-0 h-4 w-4 text-[#16A34A]" />
                    {feature}
                  </li>
                ))}
              </ul>
              <Button asChild variant={index === 1 ? "primary" : "outline"} size="lg" className="w-full">
                <Link to={`/sign-up?plan=${plan.id}`}>Choose {plan.name}</Link>
              </Button>
            </Card>
          ))}
        </Grid>
        <p className="mt-12 text-center text-xs text-[#9CA3AF]">
          Pricing shown is indicative product pricing. Billing, taxes and availability depend on your selected contract; no payment is taken during workspace setup.
        </p>
      </section>

      <section className="section">
        <div className="public-container text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#E5E7EB] bg-[#F3F4F6] px-3 py-1 text-[10px] font-bold tracking-wider text-[#B45309] uppercase mb-8">
            <span className="h-1.5 w-1.5 rounded-full bg-[#B45309]" />
            Limited time offer
          </div>
          <h2 className="mb-6 max-w-2xl mx-auto">Make room for the work that matters.</h2>
          <Button asChild size="lg" className="px-10">
            <Link to="/sign-up">Build your workspace <ArrowRight size={16} /></Link>
          </Button>
          <p className="mt-6 text-xs text-[#9CA3AF] tracking-wider uppercase">
            No credit card required · Cancel anytime
          </p>
        </div>
      </section>

      <section id="contact" className="border-t border-[#E5E7EB] bg-[#F4F5F5] py-20">
        <div className="public-container grid lg:grid-cols-2 gap-16 items-center">
          <div>
            <p className="public-eyebrow mb-4">Get in touch</p>
            <h2 className="mb-6 text-2xl sm:text-3xl">Have questions? We'd love to hear from you.</h2>
            <div className="space-y-6">
              <div className="flex items-start gap-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#F3F4F6] text-[#0F766E] shrink-0">
                  <Mail className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-medium text-[#111827]">Email</p>
                  <p className="text-sm text-[#6B7280]">hello@worksphere.example</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#F3F4F6] text-[#0F766E] shrink-0">
                  <Phone className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-medium text-[#111827]">Phone</p>
                  <p className="text-sm text-[#6B7280]">+1 (555) 010-2030</p>
                </div>
              </div>
            </div>
          </div>
          <Card padding="p-8">
            <form className="space-y-4" onSubmit={(e) => e.preventDefault()}>
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-2">
                  <label className="text-xs font-medium text-[#111827]">Full name</label>
                  <input placeholder="Jane Doe" className="flex w-full rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 text-[#111827] shadow-sm focus:outline-none focus:ring-1 focus:ring-[#0F766E] focus:border-[#0F766E]" />
                </div>
                <div className="flex flex-col gap-2">
                  <label className="text-xs font-medium text-[#111827]">Work email</label>
                  <input placeholder="jane@company.com" className="flex w-full rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 text-[#111827] shadow-sm focus:outline-none focus:ring-1 focus:ring-[#0F766E] focus:border-[#0F766E]" />
                </div>
              </div>
              <div className="flex flex-col gap-2">
                <label className="text-xs font-medium text-[#111827]">Message</label>
                <textarea rows={4} placeholder="How can we help?" className="flex w-full rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 text-[#111827] shadow-sm focus:outline-none focus:ring-1 focus:ring-[#0F766E] focus:border-[#0F766E]" />
              </div>
              <Button size="lg" className="w-full">Send message</Button>
            </form>
          </Card>
        </div>
      </section>
    </MarketingLayout>
  );
}

export function PricingPage() {
  return (
    <MarketingLayout>
      <Seo title="Plans & pricing — WorkSphere" description="Start with the WorkSphere plan that fits your company. Compare Starter, Growth and Enterprise features." />
      <section className="section">
        <div className="public-container">
          <SectionHeading
            kicker="Simple, flexible plans"
            title="Room to grow, at your pace."
            description="Start with the essentials. Move up when your team is ready. Choose a plan during workspace setup."
          />
          <Grid cols="3">
            {plans.map((plan, index) => (
              <Card key={plan.id} padding="p-8" hover className={index === 1 ? "relative border-[#0F766E] shadow-medium" : "relative border-[#E5E7EB]"}>
                {index === 1 && <Badge className="absolute top-4 left-4">Most popular</Badge>}
                <h3 className="mb-2 text-lg font-semibold">{plan.name}</h3>
                <p className="mb-6 text-sm text-[#6B7280]">{plan.description}</p>
                <div className="mb-8">
                  <span className="text-3xl font-bold text-[#111827]">{plan.price}</span>
                  <span className="text-sm text-[#9CA3AF]">{plan.interval}</span>
                </div>
                <ul className="space-y-3 mb-8">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2 text-sm text-[#4B5563]">
                      <Check className="mt-0.5 shrink-0 h-4 w-4 text-[#16A34A]" />
                      {feature}
                    </li>
                  ))}
                </ul>
                <Button asChild variant={index === 1 ? "primary" : "outline"} size="lg" className="w-full">
                  <Link to={`/sign-up?plan=${plan.id}`}>Choose {plan.name} <ArrowRight size={16} /></Link>
                </Button>
              </Card>
            ))}
          </Grid>
          <p className="mt-12 text-center text-xs text-[#9CA3AF]">
            Pricing shown is indicative product pricing. Billing, taxes and availability depend on your selected contract; no payment is taken during workspace setup.
          </p>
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
      <section className="section">
        <div className="public-container max-w-3xl">
          <p className="public-eyebrow mb-4">WorkSphere · {isPrivacy ? "Privacy" : "Terms"}</p>
          <h1 className="mb-6 text-2xl sm:text-3xl">{title}</h1>
          <p className="mb-8 text-sm text-[#6B7280]">Last updated: December 2, 2026</p>
          <div className="space-y-8 text-sm text-[#4B5563] leading-relaxed">
            {isPrivacy ? (
              <>
                <section>
                  <h2 className="mb-2 text-lg font-semibold text-[#111827]">A note about this overview</h2>
                  <p className="text-[#6B7280]">WorkSphere helps organizations manage people, operations and internal policies. The organization that invites you to its workspace is generally responsible for deciding what information to enter and how it is used.</p>
                </section>
                <section>
                  <h2 className="mb-2 text-lg font-semibold text-[#111827]">Information in a workspace</h2>
                  <p className="text-[#6B7280]">Depending on the features your organization enables, a workspace may contain account details, employee and team records, attendance, leave, task, learning and collaboration information.</p>
                </section>
                <section>
                  <h2 className="mb-2 text-lg font-semibold text-[#111827]">Access, retention and security</h2>
                  <p className="text-[#6B7280]">Workspace access is controlled through authenticated accounts and organization membership.</p>
                </section>
                <section>
                  <h2 className="mb-2 text-lg font-semibold text-[#111827]">Your choices</h2>
                  <p className="text-[#6B7280]">For a request about information held in your employer's workspace, contact your organization administrator first.</p>
                </section>
              </>
            ) : (
              <>
                <section>
                  <h2 className="mb-2 text-lg font-semibold text-[#111827]">Using the service</h2>
                  <p className="text-[#6B7280]">WorkSphere provides organization workspaces for managing people, projects and internal workflows.</p>
                </section>
                <section>
                  <h2 className="mb-2 text-lg font-semibold text-[#111827]">Accounts and acceptable use</h2>
                  <p className="text-[#6B7280]">Keep account credentials secure and promptly remove access that is no longer needed.</p>
                </section>
                <section>
                  <h2 className="mb-2 text-lg font-semibold text-[#111827]">Plans and billing</h2>
                  <p className="text-[#6B7280]">Plan selection during setup records a workspace preference and does not itself create a paid subscription.</p>
                </section>
                <section>
                  <h2 className="mb-2 text-lg font-semibold text-[#111827]">Availability and changes</h2>
                  <p className="text-[#6B7280]">Features may change as the service develops.</p>
                </section>
              </>
            )}
          </div>
          <div className="mt-12 p-6 rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] text-sm text-[#6B7280]">
            This page is a product draft and is not legal advice. Before launch, replace any deployment-specific disclosures and have counsel review the final policy and customer terms.
          </div>
          <Link to="/sign-up" className="mt-8 inline-flex items-center gap-2 text-sm font-semibold text-[#0F766E] hover:underline transition-colors">
            Set up a workspace <ArrowRight size={15} />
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
      <section className="section">
        <div className="public-container text-center">
          <p className="public-eyebrow mb-4">404 · Page not found</p>
          <h1 className="mb-6 text-3xl sm:text-4xl">This page took a different turn.</h1>
          <p className="mb-10 text-sm text-[#6B7280] max-w-md mx-auto leading-relaxed">
            The link may be out of date, or the page may have moved.
          </p>
          <Button asChild>
            <Link to="/">Back to WorkSphere <ArrowRight size={16} /></Link>
          </Button>
        </div>
      </section>
    </MarketingLayout>
  );
}
