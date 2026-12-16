import { useEffect, useState, type FormEvent } from "react";
import { Check, Palette, Save, ShieldCheck, SlidersHorizontal } from "lucide-react";
import { parseCompanySettings, type CompanySettings } from "../../lib/productCatalog";
import { COLOR_PRESETS, tenantThemeVars } from "../../lib/branding";
import { apiErrorMessage, apiRequest } from "../../lib/api";
import { useMyRoles } from "../../lib/useRoles";
import { supabase } from "../../lib/supabase";
import { useWorkspaceStore } from "../../stores/workspace";
import BrandMark from "../../components/BrandMark";
import { Button, Card, Input, Separator } from "@worksphere/ui";

function Toggle({ label, description, checked, onChange }: { label: string; description: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex cursor-pointer items-center gap-3 select-none">
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onChange(!checked)}
        className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${checked ? "bg-primary" : "bg-raised2"}`}
      >
        <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all dark:bg-[#14121F] ${checked ? "left-[22px]" : "left-0.5"}`} />
      </button>
      <span>
        <span className="block text-sm font-medium text-ink">{label}</span>
        <span className="block text-xs text-sub">{description}</span>
      </span>
    </label>
  );
}

export default function LmsSettingsPage() {
  const organizationId = useWorkspaceStore((state) => state.organizationId);
  const savedSettings = useWorkspaceStore((state) => state.settings);
  const setSettings = useWorkspaceStore((state) => state.setSettings);
  const { isAdmin } = useMyRoles();
  const [draft, setDraft] = useState<CompanySettings>(savedSettings);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    let active = true;
    void (async () => {
      if (!organizationId || !supabase) {
        if (active) { setError("Sign in and select a workspace to manage LMS settings."); setLoading(false); }
        return;
      }
      const result = await apiRequest<{ settings: unknown }>("/organizations/settings", { organizationId });
      if (!active) return;
      if (result.status !== 200 || !result.json?.data?.settings) {
        setError(apiErrorMessage(result, "Could not load LMS settings."));
        setLoading(false);
        return;
      }
      const settings = parseCompanySettings(result.json.data.settings);
      setDraft(settings);
      setSettings(settings);
      setLoading(false);
    })();
    return () => { active = false; };
  }, [organizationId, setSettings]);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(""); setNotice("");
    if (!organizationId) { setError("No workspace selected."); return; }
    setSaving(true);
    const result = await apiRequest<{ settings: unknown }>("/organizations/settings", { method: "PATCH", organizationId, body: draft });
    setSaving(false);
    if (result.status !== 200 || !result.json?.data?.settings) {
      setError(apiErrorMessage(result, "Could not save LMS settings."));
      return;
    }
    const settings = parseCompanySettings(result.json.data.settings);
    setDraft(settings);
    setSettings(settings);
    setNotice("LMS settings saved. Branding and learning options update across the workspace right away.");
  }

  const { branding, lms } = draft;
  const updateBranding = (patch: Partial<CompanySettings["branding"]>) =>
    setDraft((d) => ({ ...d, branding: { ...d.branding, ...patch } }));
  const updateLms = (patch: Partial<CompanySettings["lms"]>) =>
    setDraft((d) => ({ ...d, lms: { ...d.lms, ...patch } }));

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium text-faint">Learning / LMS Settings</p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-ink">Your LMS, your brand</h1>
        <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-sub">
          Name, logo and colors for this workspace’s learning hub, plus how courses and enrollment behave. Every tenant keeps its own settings.
        </p>
      </div>

      {error && <Card padding="p-4" className="border-red-200 bg-red-50 dark:border-red-500/30 dark:bg-red-500/10"><p className="text-sm font-medium text-red-700 dark:text-red-300">{error}</p></Card>}
      {notice && <Card padding="p-4" className="border-emerald-200 bg-emerald-50 dark:border-emerald-500/30 dark:bg-emerald-500/10"><p className="text-sm font-medium text-emerald-700 dark:text-emerald-300">{notice}</p></Card>}

      {loading ? (
        <div className="flex h-64 items-center justify-center text-sm text-sub">Loading LMS settings…</div>
      ) : (
        <form onSubmit={save} className="space-y-6">
          <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
            <div className="space-y-6">
              {/* Branding */}
              <Card>
                <div className="mb-4 flex items-center gap-2.5">
                  <span className="grid h-8 w-8 place-items-center rounded-lg bg-primary-soft text-primary"><Palette size={16} /></span>
                  <h2 className="text-base font-bold tracking-tight text-ink">Branding</h2>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <label htmlFor="brand-name" className="text-sm font-medium text-ink">LMS name</label>
                    <Input id="brand-name" required minLength={2} maxLength={60} value={branding.name} onChange={(e) => updateBranding({ name: e.target.value })} disabled={!isAdmin} />
                  </div>
                  <div className="space-y-2">
                    <label htmlFor="brand-tagline" className="text-sm font-medium text-ink">Tagline</label>
                    <Input id="brand-tagline" maxLength={80} value={branding.tagline} onChange={(e) => updateBranding({ tagline: e.target.value })} placeholder="Learning hub" disabled={!isAdmin} />
                  </div>
                  <div className="space-y-2 sm:col-span-2">
                    <label htmlFor="brand-logo" className="text-sm font-medium text-ink">Logo URL <span className="text-faint">(optional, https — leave empty for the default mark)</span></label>
                    <Input id="brand-logo" type="url" value={branding.logoUrl} onChange={(e) => updateBranding({ logoUrl: e.target.value })} placeholder="https://your-cdn.example.com/logo.svg" disabled={!isAdmin} />
                  </div>
                </div>
                <div className="mt-5 space-y-2">
                  <span className="text-sm font-medium text-ink" id="brand-color-label">Primary color</span>
                  <div className="flex flex-wrap items-center gap-2" role="group" aria-labelledby="brand-color-label">
                    {COLOR_PRESETS.map((color) => {
                      const active = branding.primaryColor.toLowerCase() === color.toLowerCase();
                      return (
                        <button
                          key={color}
                          type="button"
                          disabled={!isAdmin}
                          aria-label={`Primary color ${color}`}
                          aria-pressed={active}
                          onClick={() => updateBranding({ primaryColor: color })}
                          className={`grid h-9 w-9 place-items-center rounded-full text-white shadow-sm ring-2 ring-offset-2 ring-offset-surface transition-transform hover:scale-105 disabled:opacity-50 ${active ? "ring-primary" : "ring-transparent"}`}
                          style={{ backgroundColor: color }}
                        >
                          {active && <Check size={15} />}
                        </button>
                      );
                    })}
                    <label className="ml-1 flex h-10 items-center gap-2 rounded-xl border border-line bg-surface px-3 text-sm text-sub shadow-sm">
                      <input type="color" value={branding.primaryColor} disabled={!isAdmin} onChange={(e) => updateBranding({ primaryColor: e.target.value })} className="h-6 w-8 cursor-pointer rounded bg-transparent" aria-label="Custom primary color" />
                      <span className="font-mono text-xs text-ink">{branding.primaryColor.toUpperCase()}</span>
                    </label>
                  </div>
                </div>
              </Card>

              {/* Learning experience */}
              <Card>
                <div className="mb-4 flex items-center gap-2.5">
                  <span className="grid h-8 w-8 place-items-center rounded-lg bg-primary-soft text-primary"><SlidersHorizontal size={16} /></span>
                  <h2 className="text-base font-bold tracking-tight text-ink">Learning experience</h2>
                </div>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <label htmlFor="lms-welcome" className="text-sm font-medium text-ink">Dashboard welcome message</label>
                    <textarea
                      id="lms-welcome"
                      rows={3}
                      maxLength={300}
                      value={lms.welcomeMessage}
                      disabled={!isAdmin}
                      onChange={(e) => updateLms({ welcomeMessage: e.target.value })}
                      className="flex w-full rounded-xl border border-line bg-surface px-3 py-2 text-sm text-ink shadow-sm placeholder:text-faint focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary disabled:bg-raised"
                    />
                    <p className="text-right text-[11px] text-faint">{lms.welcomeMessage.length}/300</p>
                  </div>
                  <div className="space-y-2">
                    <label htmlFor="lms-pass" className="text-sm font-medium text-ink">Passing score (%)</label>
                    <div className="flex items-center gap-3">
                      <Input id="lms-pass" type="number" min={0} max={100} value={lms.passingScorePercent} disabled={!isAdmin} onChange={(e) => updateLms({ passingScorePercent: Number(e.target.value) })} className="max-w-[130px]" />
                      <span className="text-sm text-sub">Learners need at least this score</span>
                    </div>
                  </div>
                  <Separator />
                  <Toggle label="Self-enrollment" description="Members can enroll themselves in published courses." checked={lms.selfEnrollment} onChange={(v) => updateLms({ selfEnrollment: v })} />
                  <Toggle label="Certificates" description="Show certificates in the dashboard learning hub." checked={lms.certificatesEnabled} onChange={(v) => updateLms({ certificatesEnabled: v })} />
                  <Toggle label="Gamification points" description="Award points for course progress (display only for now)." checked={lms.gamificationEnabled} onChange={(v) => updateLms({ gamificationEnabled: v })} />
                  <Toggle label="Leaderboard" description="Show a learner leaderboard in the learning hub." checked={lms.leaderboardEnabled} onChange={(v) => updateLms({ leaderboardEnabled: v })} />
                </div>
              </Card>
            </div>

            {/* Live preview */}
            <Card padding="p-0" className="overflow-hidden lg:sticky lg:top-6">
              <p className="border-b border-line px-5 py-3 text-xs font-semibold text-faint">Preview — how your workspace will look</p>
              <div style={tenantThemeVars(branding)} className="bg-canvas p-4">
                <div className="flex items-center gap-2.5 rounded-xl border border-line bg-surface px-3 py-2.5 shadow-sm">
                  <BrandMark className="h-9 w-9" src={branding.logoUrl || "/logo.svg"} />
                  <span className="min-w-0 leading-tight">
                    <span className="block truncate text-sm font-bold text-ink">{branding.name || "Workspace"}</span>
                    <span className="block truncate text-[11px] text-faint">{branding.tagline || "Learning hub"}</span>
                  </span>
                </div>
                <div className="mt-3 rounded-xl bg-primary p-4 text-white shadow-sm" style={{ color: "#fff" }}>
                  <p className="text-[11px] font-semibold opacity-80">{branding.name} Learning</p>
                  <p className="mt-1 line-clamp-3 text-sm leading-relaxed">{lms.welcomeMessage}</p>
                  <span className="mt-3 inline-flex h-8 items-center rounded-lg bg-white px-3 text-xs font-bold text-primary">Browse courses</span>
                </div>
                <p className="mt-3 px-1 text-[11px] text-faint">Pass mark {lms.passingScorePercent}% · Self-enrollment {lms.selfEnrollment ? "on" : "off"}</p>
              </div>
            </Card>
          </div>

          <Separator />
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="flex items-center gap-2 text-xs text-sub">
              <ShieldCheck size={14} className="shrink-0 text-primary" />
              <span>{isAdmin ? "Only company admins can save these settings (enforced by the API)." : "You can view these settings — saving requires an admin."}</span>
            </p>
            <Button type="submit" disabled={saving || !isAdmin} className="shrink-0 px-5">
              <Save size={15} /> {saving ? "Saving…" : "Save LMS settings"}
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}
