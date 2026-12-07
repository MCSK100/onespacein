import { useEffect, useState, type FormEvent } from "react";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { supabase } from "../../lib/supabase";
import { Card, Button, Input } from "@worksphere/ui";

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
    <main className="min-h-screen bg-[#FAFAF9] flex items-center justify-center px-4">
      <Card className="w-full max-w-md p-8 shadow-md">
        <Link to="/" className="flex items-center gap-2 mb-8 text-[#111827] font-bold tracking-tight">
          <div className="grid h-8 w-8 place-items-center rounded-lg bg-[#0F766E] text-white text-xs font-black">W</div>
          WorkSphere
        </Link>

        <p className="text-xs font-semibold tracking-wider text-[#0F766E] uppercase mb-2">
          {resetting ? "ACCOUNT SECURITY" : signingUp ? "A BETTER WAY TO WORK" : "WELCOME BACK"}
        </p>
        <h1 className="mb-2 text-2xl font-serif text-[#111827] tracking-tight">
          {resetting ? "Choose a new password." : signingUp ? "Start with a clear space." : "Good to see you again."}
        </h1>
        <p className="mb-8 text-sm text-[#6B7280] leading-relaxed">
          {resetting ? "Choose a new password for your WorkSphere account." : signingUp ? "Create your admin account, then set up a workspace around your company." : "Sign in to pick up where your team left off."}
        </p>

        <form onSubmit={submit} className="space-y-5">
          {signingUp && (
            <div className="space-y-2">
              <label className="text-xs font-medium text-[#111827]">Your name</label>
              <Input id="full-name" autoComplete="name" required maxLength={100} value={name} onChange={(e) => setName(e.target.value)} placeholder="Jordan Lee" />
            </div>
          )}
          {!resetting && (
            <div className="space-y-2">
              <label className="text-xs font-medium text-[#111827]">Work email</label>
              <Input id="email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@company.com" />
            </div>
          )}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-medium text-[#111827]">{resetting ? "New password" : "Password"}</label>
              {!signingUp && !resetting && (
                <button type="button" onClick={() => void resetPassword()} disabled={loading} className="text-xs font-medium text-[#0F766E] hover:underline transition-colors">
                  Forgot password?
                </button>
              )}
            </div>
            <Input id="password" type="password" autoComplete={signingUp || resetting ? "new-password" : "current-password"} required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="At least 8 characters" />
          </div>

          {signingUp && (
            <label className="flex items-start gap-2 text-xs leading-5 text-[#6B7280]">
              <input type="checkbox" required checked={acceptedTerms} onChange={(e) => setAcceptedTerms(e.target.checked)} className="mt-0.5 accent-[#0F766E]" />
              <span>I agree to the <Link className="font-medium text-[#0F766E] underline underline-offset-2" to="/terms">Terms</Link> and have read the <Link className="font-medium text-[#0F766E] underline underline-offset-2" to="/privacy">Privacy overview</Link>.</span>
            </label>
          )}

          {error && <p role="alert" className="text-sm text-[#DC2626] bg-[#FEF2F2] rounded-lg border border-[#FCA5A5] px-3 py-2">{error}</p>}
          {notice && <p role="status" className="text-sm text-[#16A34A] bg-[#F0FDF4] rounded-lg border border-[#BBF7D0] px-3 py-2">{notice}</p>}

          <button disabled={loading} className="w-full" type="submit">
            {loading ? "Please wait…" : resetting ? "Update password" : signingUp ? "Create your account" : "Sign in"}
          </button>
        </form>

        {!resetting && (
          <p className="mt-8 text-center text-sm text-[#6B7280]">
            {signingUp ? "Already have an account?" : "New to WorkSphere?"}{" "}
            <Link to={signingUp ? "/sign-in" : `/sign-up${selectedPlan ? `?plan=${encodeURIComponent(selectedPlan)}` : ""}`} className="font-semibold text-[#0F766E] hover:underline transition-colors">
              {signingUp ? "Sign in" : "Create an account"}
            </Link>
          </p>
        )}

        <p className="mt-8 text-xs text-[#9CA3AF]">© {new Date().getFullYear()} WorkSphere</p>
      </Card>

      {signingUp && (
        <aside className="mt-8 flex flex-col items-center gap-4 text-center">
          <div className="flex items-center gap-2 text-sm font-medium text-[#0F766E]">
            <Check size={17} />
            Built around your team
          </div>
          <h2 className="text-xl font-serif text-[#111827] tracking-tight">A workspace that works the way you do.</h2>
          <p className="text-sm text-[#6B7280] max-w-md leading-relaxed">
            Choose the products you need, write down the policies that matter and give your people one place to find it all.
          </p>
        </aside>
      )}
    </main>
  );
}
