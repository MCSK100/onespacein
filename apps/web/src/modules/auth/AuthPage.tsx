import { useEffect, useState, type FormEvent } from "react";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { supabase } from "../../lib/supabase";

type AuthMode = "sign-in" | "sign-up" | "reset-password";

export default function AuthPage({ mode }: { mode: AuthMode }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState(() => (location.state as { notice?: string } | null)?.notice ?? "");
  const [loading, setLoading] = useState(false);

  const selectedPlan = searchParams.get("plan");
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
              privacy_notice_version: "2026-12-02"
            },
            emailRedirectTo: `${window.location.origin}${onboardingUrl}`
          }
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
        redirectTo: `${window.location.origin}/reset-password`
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
    <main className="auth-page">
      <div className="auth-layout">
        <section className="auth-form-panel">
          <Link to="/" className="auth-brand"><span className="auth-brand-mark">W</span><span>WorkSphere</span></Link>
          <div className="auth-form-content">
            <Link to="/" className="auth-back"><ArrowLeft size={15} /> Back to home</Link>
            <p className="public-eyebrow mt-9">{resetting ? "ACCOUNT SECURITY" : signingUp ? "A BETTER WAY TO WORK" : "WELCOME BACK"}</p>
            <h1 className="public-display mt-3 text-4xl tracking-[-.045em] text-[#263B2E]">{resetting ? "Choose a new password." : signingUp ? "Start with a clear space." : "Good to see you again."}</h1>
            <p className="mt-3 text-sm leading-6 text-[#748077]">{resetting ? "Choose a new password for your WorkSphere account." : signingUp ? "Create your admin account, then set up a workspace around your company." : "Sign in to pick up where your team left off."}</p>
            <form onSubmit={submit} className="mt-8 space-y-4">
              {signingUp && <div><label className="auth-label" htmlFor="full-name">Your name</label><input id="full-name" autoComplete="name" required maxLength={100} value={name} onChange={(event) => setName(event.target.value)} className="auth-input" placeholder="Jordan Lee" /></div>}
              {!resetting && <div><label className="auth-label" htmlFor="email">Work email</label><input id="email" type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} className="auth-input" placeholder="you@company.com" /></div>}
              <div>
                <div className="flex items-center justify-between"><label className="auth-label" htmlFor="password">{resetting ? "New password" : "Password"}</label>{!signingUp && !resetting && <button type="button" className="text-xs font-medium text-[#55765D] hover:underline" onClick={() => void resetPassword()} disabled={loading}>Forgot password?</button>}</div>
                <input id="password" type="password" autoComplete={signingUp || resetting ? "new-password" : "current-password"} required minLength={8} value={password} onChange={(event) => setPassword(event.target.value)} className="auth-input" placeholder="At least 8 characters" />
              </div>
              {signingUp && <label className="flex items-start gap-2.5 text-xs leading-5 text-[#748077]"><input type="checkbox" required checked={acceptedTerms} onChange={(event) => setAcceptedTerms(event.target.checked)} className="mt-0.5 accent-[#315B45]" /><span>I agree to the <Link className="font-medium text-[#47654D] underline underline-offset-2" to="/terms">Terms</Link> and have read the <Link className="font-medium text-[#47654D] underline underline-offset-2" to="/privacy">Privacy overview</Link>.</span></label>}
              {error && <p role="alert" className="auth-message auth-error">{error}</p>}
              {notice && <p role="status" className="auth-message auth-notice">{notice}</p>}
              <button disabled={loading} className="auth-submit">{loading ? "Please wait…" : resetting ? "Update password" : signingUp ? "Create your account" : "Sign in"} <ArrowRight size={16} /></button>
            </form>
            {!resetting && <p className="mt-6 text-center text-sm text-[#748077]">{signingUp ? "Already have an account?" : "New to WorkSphere?"}{" "}<Link to={signingUp ? "/sign-in" : `/sign-up${selectedPlan ? `?plan=${encodeURIComponent(selectedPlan)}` : ""}`} className="font-semibold text-[#45664C] hover:underline">{signingUp ? "Sign in" : "Create an account"}</Link></p>}
          </div>
          <p className="mt-auto pt-12 text-xs text-[#8A948B]">© {new Date().getFullYear()} WorkSphere</p>
        </section>
        <aside className="auth-aside">
          <div className="auth-aside-card">
            <div className="flex items-center gap-2 text-sm font-medium text-[#45664C]"><Check size={17} /> Built around your team</div>
            <h2 className="public-display mt-5 text-4xl leading-tight tracking-[-.04em] text-[#263B2E]">A workspace that works the way you do.</h2>
            <p className="mt-4 text-sm leading-7 text-[#6F7D71]">Choose the products you need, write down the policies that matter and give your people one place to find it all.</p>
            <div className="mt-8 space-y-3">
              {["Choose your products", "Set policies for your company", "Bring your team together"].map((item) => <div key={item} className="flex items-center gap-3 rounded-xl border border-[#E3E9E0] bg-white/70 px-4 py-3 text-sm text-[#506253]"><span className="grid h-6 w-6 place-items-center rounded-full bg-[#EAF1E8] text-[#55765D]"><Check size={13} /></span>{item}</div>)}
            </div>
          </div>
        </aside>
      </div>
      <Link to="/" className="auth-mobile-brand"><span className="auth-brand-mark">W</span> WorkSphere</Link>
    </main>
  );
}
