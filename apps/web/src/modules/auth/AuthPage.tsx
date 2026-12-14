import { useEffect, useState, type FormEvent } from "react";
import { BriefcaseBusiness, Eye, EyeOff, ShieldCheck, Users } from "lucide-react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { supabase } from "../../lib/supabase";
import { plans } from "../../lib/productCatalog";

type AuthMode = "sign-in" | "sign-up" | "reset-password";

const inputClass =
  "w-full rounded-xl border border-[#111111]/15 bg-white px-4 py-3 text-[15px] text-[#111111] shadow-sm transition-colors focus:border-[#1A4BE0] focus:outline-none focus:ring-2 focus:ring-[#1A4BE0]/25";

export default function AuthPage({ mode }: { mode: AuthMode }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState(() => (location.state as { notice?: string } | null)?.notice ?? "");
  const [loading, setLoading] = useState(false);

  const selectedPlan = searchParams.get("plan");
  const selectedPlanName = plans.find((plan) => plan.id === selectedPlan)?.name;
  const onboardingUrl = `/onboarding${selectedPlan ? `?plan=${encodeURIComponent(selectedPlan)}` : ""}`;
  const signingUp = mode === "sign-up";
  const resetting = mode === "reset-password";

  useEffect(() => {
    document.title = resetting ? "Choose a new password — WorkSphere" : signingUp ? "Create an account — WorkSphere" : "Sign in — WorkSphere";
    let robots = document.querySelector<HTMLMetaElement>('meta[name="robots"]');
    if (!robots) {
      robots = document.createElement("meta");
      robots.name = "robots";
      document.head.append(robots);
    }
    robots.content = "noindex,nofollow";
  }, [resetting, signingUp]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");
    if (!supabase) {
      setError("Sign-in is not configured yet. Add the Supabase URL and public key to the web environment.");
      return;
    }

    setLoading(true);
    try {
      if (resetting) {
        const { error: updateError } = await supabase.auth.updateUser({ password });
        if (updateError) throw updateError;
        navigate("/sign-in", { replace: true, state: { notice: "Your password has been updated. Sign in with your new password." } });
        return;
      }
      if (mode === "sign-up") {
        const { data, error: authError } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: {
              full_name: name.trim(),
              terms_accepted_version: "2026-12-02",
              privacy_notice_version: "2026-12-02",
            },
            emailRedirectTo: `${window.location.origin}${onboardingUrl}`,
          },
        });
        if (authError) throw authError;
        if (!data.session) {
          setNotice("Check your inbox to confirm your email. Once confirmed, you can finish setting up your company.");
          return;
        }
        navigate(onboardingUrl, { replace: true });
        return;
      }

      const { error: authError } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
      if (authError) throw authError;
      const destination = (location.state as { from?: string } | null)?.from ?? "/overview";
      navigate(destination, { replace: true });
    } catch (authError) {
      setError(authError instanceof Error ? authError.message : "We could not complete your request. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function resetPassword() {
    setError("");
    setNotice("");
    if (!email.trim()) {
      setError("Enter your email address first, and we’ll send you a reset link.");
      return;
    }
    if (!supabase) {
      setError("Password reset is not configured yet. Please contact your administrator.");
      return;
    }
    setLoading(true);
    try {
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: `${window.location.origin}/reset-password`,
      });
      if (resetError) throw resetError;
      setNotice("If an account exists for this address, a password reset link is on its way.");
    } catch (resetError) {
      setError(resetError instanceof Error ? resetError.message : "We could not send a reset link. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="graph-paper flex min-h-screen bg-[#FBFBFF] [font-family:'Instrument_Sans',Inter,ui-sans-serif,sans-serif]">
      {/* Brand panel */}
      <aside className="graph-paper-dark sticky top-0 hidden h-screen w-[44%] flex-col justify-between bg-[#111111] p-10 text-white lg:flex xl:p-14">
        <Link to="/" className="flex items-center gap-2.5 text-[17px] font-semibold tracking-tight">
          <span className="grid h-8 w-8 place-items-center rounded-full border-2 border-white text-sm font-bold">W</span>
          WorkSphere
        </Link>
        <div>
          <h2 className="max-w-md text-4xl font-medium leading-[1.08] tracking-[-0.03em] text-white [font-family:'Instrument_Sans',Inter,ui-sans-serif,sans-serif] xl:text-5xl">
            Your company,
            <br />
            on one page.
          </h2>
          <ul className="mt-10 space-y-5">
            {[
              { icon: <Users size={18} />, title: "People", text: "Employee records, teams and structure" },
              { icon: <BriefcaseBusiness size={18} />, title: "Operations", text: "Attendance, leave, projects and tasks" },
              { icon: <ShieldCheck size={18} />, title: "Policies", text: "Written once. Visible to everyone." },
            ].map((row) => (
              <li key={row.title} className="flex items-start gap-3.5">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-white/10 text-white">{row.icon}</span>
                <span>
                  <span className="block text-[15px] font-semibold">{row.title}</span>
                  <span className="block text-sm text-white/55">{row.text}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
        <p className="text-sm text-white/45">Starter is free. No card is charged during setup.</p>
      </aside>

      {/* Form panel */}
      <section className="flex flex-1 items-center justify-center px-5 py-16 sm:px-10">
        <div className="w-full max-w-[400px]">
          <Link to="/" className="mb-10 flex items-center gap-2.5 text-[17px] font-semibold tracking-tight text-[#111111] lg:hidden">
            <span className="grid h-8 w-8 place-items-center rounded-full border-2 border-[#111111] text-sm font-bold">W</span>
            WorkSphere
          </Link>

          <h1 className="text-3xl font-medium tracking-tight text-[#111111] [font-family:'Instrument_Sans',Inter,ui-sans-serif,sans-serif]">
            {resetting ? "Choose a new password." : signingUp ? "Create your account." : "Good to see you again."}
          </h1>
          <p className="mt-3 leading-relaxed text-[#111111]/60">
            {resetting
              ? "Choose a new password for your WorkSphere account."
              : signingUp
                ? "Create your admin account, then set up a workspace around your company."
                : "Sign in to pick up where your team left off."}
          </p>
          {signingUp && selectedPlanName && (
            <p className="mt-5 inline-flex rounded-full border border-[#1A4BE0]/30 bg-[#EEF2FE] px-3.5 py-1.5 text-xs font-medium text-[#1A4BE0]">
              Plan: {selectedPlanName}
            </p>
          )}

          <form onSubmit={submit} className="mt-8 space-y-5">
            {signingUp && (
              <div className="space-y-2">
                <label htmlFor="full-name" className="text-sm font-medium text-[#111111]/80">
                  Your name
                </label>
                <input id="full-name" autoComplete="name" required maxLength={100} value={name} onChange={(e) => setName(e.target.value)} className={inputClass} />
              </div>
            )}
            {!resetting && (
              <div className="space-y-2">
                <label htmlFor="email" className="text-sm font-medium text-[#111111]/80">
                  Work email
                </label>
                <input id="email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} className={inputClass} />
              </div>
            )}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label htmlFor="password" className="text-sm font-medium text-[#111111]/80">
                  {resetting ? "New password" : "Password"}
                </label>
                {!signingUp && !resetting && (
                  <button
                    type="button"
                    onClick={() => void resetPassword()}
                    disabled={loading}
                    className="text-sm font-medium text-[#1A4BE0] transition-colors hover:underline disabled:opacity-50"
                  >
                    Forgot password?
                  </button>
                )}
              </div>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete={signingUp || resetting ? "new-password" : "current-password"}
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={`${inputClass} pr-12`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((value) => !value)}
                  aria-pressed={showPassword}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-1.5 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-lg text-[#111111]/45 transition-colors hover:text-[#111111]"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {(signingUp || resetting) && <p className="text-xs text-[#111111]/50">Use at least 8 characters.</p>}
            </div>

            {signingUp && (
              <label className="flex items-start gap-2.5 text-sm leading-relaxed text-[#111111]/65">
                <input
                  type="checkbox"
                  required
                  checked={acceptedTerms}
                  onChange={(e) => setAcceptedTerms(e.target.checked)}
                  className="mt-0.5 h-4 w-4 accent-[#1A4BE0]"
                />
                <span>
                  I agree to the{" "}
                  <Link className="font-medium text-[#1A4BE0] underline underline-offset-2" to="/terms">
                    Terms
                  </Link>{" "}
                  and have read the{" "}
                  <Link className="font-medium text-[#1A4BE0] underline underline-offset-2" to="/privacy">
                    Privacy overview
                  </Link>
                  .
                </span>
              </label>
            )}

            {error && (
              <p role="alert" className="rounded-xl border border-[#FCA5A5] bg-[#FEF2F2] px-4 py-3 text-sm text-[#B91C1C]">
                {error}
              </p>
            )}
            {notice && (
              <p role="status" className="rounded-xl border border-[#BBF7D0] bg-[#F0FDF4] px-4 py-3 text-sm text-[#166534]">
                {notice}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-full bg-[#1A4BE0] py-3.5 font-medium text-white shadow-[0_12px_28px_-10px_rgb(26_75_224/0.55)] transition-all hover:bg-[#143C9E] active:scale-[0.98] disabled:pointer-events-none disabled:opacity-60"
            >
              {loading ? "Please wait…" : resetting ? "Update password" : signingUp ? "Create your account" : "Sign in"}
            </button>
          </form>

          {!resetting && (
            <p className="mt-8 text-center text-sm text-[#111111]/60">
              {signingUp ? "Already have an account?" : "New to WorkSphere?"}{" "}
              <Link
                to={signingUp ? "/sign-in" : `/sign-up${selectedPlan ? `?plan=${encodeURIComponent(selectedPlan)}` : ""}`}
                className="font-semibold text-[#1A4BE0] hover:underline"
              >
                {signingUp ? "Sign in" : "Create an account"}
              </Link>
            </p>
          )}

          <p className="mt-10 text-xs text-[#111111]/40">© {new Date().getFullYear()} WorkSphere</p>
        </div>
      </section>
    </main>
  );
}
