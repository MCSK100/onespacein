import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { supabase } from "../../lib/supabase";
import { apiErrorMessage, apiRequest } from "../../lib/api";
import { useWorkspaceStore } from "../../stores/workspace";
import BrandMark from "../../components/BrandMark";
import { Button, Card, Input } from "@worksphere/ui";

type Mode = "sign-in" | "sign-up";

export default function JoinPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token") ?? "";
  const navigate = useNavigate();
  const setOrganizationId = useWorkspaceStore((state) => state.setOrganizationId);
  const [mode, setMode] = useState<Mode>("sign-up");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [sessionEmail, setSessionEmail] = useState<string | null>(null);
  const [checking, setChecking] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    document.title = "Join your workspace — Workspace";
    if (!supabase) { setChecking(false); return; }
    void supabase.auth.getSession().then(({ data }) => {
      setSessionEmail(data.session?.user.email ?? null);
      setChecking(false);
    });
  }, []);

  async function acceptInvite() {
    setError(""); setNotice(""); setBusy(true);
    const result = await apiRequest<{ organizationId: string }>("/invitations/accept", {
      method: "POST",
      body: { token },
    });
    setBusy(false);
    if (result.status !== 200 || !result.json?.data?.organizationId) {
      setError(apiErrorMessage(result, "Could not accept this invitation."));
      return;
    }
    setOrganizationId(result.json.data.organizationId);
    navigate("/overview", { replace: true });
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase) { setError("Sign-in is not configured yet."); return; }
    setError(""); setNotice(""); setBusy(true);
    try {
      if (mode === "sign-up") {
        const { data, error: authError } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: { data: { full_name: name.trim() } },
        });
        if (authError) throw authError;
        if (!data.session) {
          setNotice("Check your inbox to confirm your email, then open this invite link again.");
          return;
        }
      } else {
        const { error: authError } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
        if (authError) throw authError;
      }
      const { data } = await supabase.auth.getSession();
      setSessionEmail(data.session?.user.email ?? null);
      await acceptInvite();
    } catch (authError) {
      setError(authError instanceof Error ? authError.message : "We could not complete your request.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="grid min-h-screen place-items-center bg-canvas px-4 py-10 font-sans text-ink">
      <div className="w-full max-w-md">
        <Link to="/" className="mb-8 flex items-center justify-center gap-2.5 text-[17px] font-semibold tracking-tight text-ink">
          <BrandMark className="h-9 w-9" /> Workspace
        </Link>
        <Card>
          <h1 className="font-display text-2xl tracking-tight text-ink">You’ve been invited</h1>
          <p className="mt-2 text-sm leading-relaxed text-sub">
            Sign in (or create an account) with the email address on your invite, then you’ll join the workspace automatically.
          </p>

          {!token ? (
            <p role="alert" className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300">
              This link is missing its invite token. Ask your admin for a fresh invite link.
            </p>
          ) : checking ? (
            <p className="mt-6 text-sm text-sub">Checking your session…</p>
          ) : sessionEmail ? (
            <div className="mt-6 space-y-4">
              <p className="text-sm text-sub">Signed in as <strong className="font-semibold text-ink">{sessionEmail}</strong></p>
              <Button className="w-full" disabled={busy} onClick={() => void acceptInvite()}>{busy ? "Joining…" : "Join workspace"}</Button>
            </div>
          ) : (
            <form onSubmit={submit} className="mt-6 space-y-4">
              <div className="grid grid-cols-2 gap-1 rounded-xl border border-line bg-raised2 p-1" role="group" aria-label="Account mode">
                {(["sign-up", "sign-in"] as Mode[]).map((m) => (
                  <button key={m} type="button" aria-pressed={mode === m} onClick={() => setMode(m)}
                    className={`h-8 rounded-lg text-sm font-medium transition-colors ${mode === m ? "bg-surface text-ink shadow-sm" : "text-sub hover:text-ink"}`}>
                    {m === "sign-up" ? "Create account" : "Sign in"}
                  </button>
                ))}
              </div>
              {mode === "sign-up" && (
                <div className="space-y-2">
                  <label htmlFor="join-name" className="text-sm font-medium text-ink">Your name</label>
                  <Input id="join-name" autoComplete="name" required value={name} onChange={(e) => setName(e.target.value)} />
                </div>
              )}
              <div className="space-y-2">
                <label htmlFor="join-email" className="text-sm font-medium text-ink">Work email</label>
                <Input id="join-email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@company.com" />
              </div>
              <div className="space-y-2">
                <label htmlFor="join-password" className="text-sm font-medium text-ink">Password</label>
                <Input id="join-password" type="password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} autoComplete={mode === "sign-up" ? "new-password" : "current-password"} />
                {mode === "sign-up" && <p className="text-xs text-faint">Use at least 8 characters. Use the exact email from your invite.</p>}
              </div>
              <Button type="submit" className="w-full" disabled={busy}>{busy ? "Please wait…" : mode === "sign-up" ? "Create account & join" : "Sign in & join"}</Button>
            </form>
          )}

          {error && <p role="alert" className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300">{error}</p>}
          {notice && <p role="status" className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300">{notice}</p>}
        </Card>
        <p className="mt-6 text-center text-sm text-sub">
          Already have a workspace? <Link to="/sign-in" className="font-semibold text-primary hover:underline">Sign in</Link>
        </p>
      </div>
    </main>
  );
}
