import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { supabase } from "../../lib/supabase";
export default function AuthPage({ mode }) {
    const navigate = useNavigate();
    const location = useLocation();
    const [searchParams] = useSearchParams();
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [acceptedTerms, setAcceptedTerms] = useState(false);
    const [error, setError] = useState("");
    const [notice, setNotice] = useState(() => location.state?.notice ?? "");
    const [loading, setLoading] = useState(false);
    const selectedPlan = searchParams.get("plan");
    const onboardingUrl = `/onboarding${selectedPlan ? `?plan=${encodeURIComponent(selectedPlan)}` : ""}`;
    const signingUp = mode === "sign-up";
    const resetting = mode === "reset-password";
    useEffect(() => {
        document.title = resetting ? "Choose a new password — WorkSphere" : signingUp ? "Create an account — WorkSphere" : "Sign in — WorkSphere";
        let robots = document.querySelector('meta[name="robots"]');
        if (!robots) {
            robots = document.createElement("meta");
            robots.name = "robots";
            document.head.append(robots);
        }
        robots.content = "noindex,nofollow";
    }, [resetting, signingUp]);
    async function submit(event) {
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
                if (updateError)
                    throw updateError;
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
                if (authError)
                    throw authError;
                if (!data.session) {
                    setNotice("Check your inbox to confirm your email. Once confirmed, you can finish setting up your company.");
                    return;
                }
                navigate(onboardingUrl, { replace: true });
                return;
            }
            const { error: authError } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
            if (authError)
                throw authError;
            const destination = location.state?.from ?? "/overview";
            navigate(destination, { replace: true });
        }
        catch (authError) {
            setError(authError instanceof Error ? authError.message : "We could not complete your request. Please try again.");
        }
        finally {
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
            if (resetError)
                throw resetError;
            setNotice("If an account exists for this address, a password reset link is on its way.");
        }
        catch (resetError) {
            setError(resetError instanceof Error ? resetError.message : "We could not send a reset link. Please try again.");
        }
        finally {
            setLoading(false);
        }
    }
    return (_jsxs("main", { className: "auth-page", children: [_jsxs("div", { className: "auth-layout", children: [_jsxs("section", { className: "auth-form-panel", children: [_jsxs(Link, { to: "/", className: "auth-brand", children: [_jsx("span", { className: "auth-brand-mark", children: "W" }), _jsx("span", { children: "WorkSphere" })] }), _jsxs("div", { className: "auth-form-content", children: [_jsxs(Link, { to: "/", className: "auth-back", children: [_jsx(ArrowLeft, { size: 15 }), " Back to home"] }), _jsx("p", { className: "public-eyebrow mt-9", children: resetting ? "ACCOUNT SECURITY" : signingUp ? "A BETTER WAY TO WORK" : "WELCOME BACK" }), _jsx("h1", { className: "public-display mt-3 text-4xl tracking-[-.045em] text-[#263B2E]", children: resetting ? "Choose a new password." : signingUp ? "Start with a clear space." : "Good to see you again." }), _jsx("p", { className: "mt-3 text-sm leading-6 text-[#748077]", children: resetting ? "Choose a new password for your WorkSphere account." : signingUp ? "Create your admin account, then set up a workspace around your company." : "Sign in to pick up where your team left off." }), _jsxs("form", { onSubmit: submit, className: "mt-8 space-y-4", children: [signingUp && _jsxs("div", { children: [_jsx("label", { className: "auth-label", htmlFor: "full-name", children: "Your name" }), _jsx("input", { id: "full-name", autoComplete: "name", required: true, maxLength: 100, value: name, onChange: (event) => setName(event.target.value), className: "auth-input", placeholder: "Jordan Lee" })] }), !resetting && _jsxs("div", { children: [_jsx("label", { className: "auth-label", htmlFor: "email", children: "Work email" }), _jsx("input", { id: "email", type: "email", autoComplete: "email", required: true, value: email, onChange: (event) => setEmail(event.target.value), className: "auth-input", placeholder: "you@company.com" })] }), _jsxs("div", { children: [_jsxs("div", { className: "flex items-center justify-between", children: [_jsx("label", { className: "auth-label", htmlFor: "password", children: resetting ? "New password" : "Password" }), !signingUp && !resetting && _jsx("button", { type: "button", className: "text-xs font-medium text-[#55765D] hover:underline", onClick: () => void resetPassword(), disabled: loading, children: "Forgot password?" })] }), _jsx("input", { id: "password", type: "password", autoComplete: signingUp || resetting ? "new-password" : "current-password", required: true, minLength: 8, value: password, onChange: (event) => setPassword(event.target.value), className: "auth-input", placeholder: "At least 8 characters" })] }), signingUp && _jsxs("label", { className: "flex items-start gap-2.5 text-xs leading-5 text-[#748077]", children: [_jsx("input", { type: "checkbox", required: true, checked: acceptedTerms, onChange: (event) => setAcceptedTerms(event.target.checked), className: "mt-0.5 accent-[#315B45]" }), _jsxs("span", { children: ["I agree to the ", _jsx(Link, { className: "font-medium text-[#47654D] underline underline-offset-2", to: "/terms", children: "Terms" }), " and have read the ", _jsx(Link, { className: "font-medium text-[#47654D] underline underline-offset-2", to: "/privacy", children: "Privacy overview" }), "."] })] }), error && _jsx("p", { role: "alert", className: "auth-message auth-error", children: error }), notice && _jsx("p", { role: "status", className: "auth-message auth-notice", children: notice }), _jsxs("button", { disabled: loading, className: "auth-submit", children: [loading ? "Please wait…" : resetting ? "Update password" : signingUp ? "Create your account" : "Sign in", " ", _jsx(ArrowRight, { size: 16 })] })] }), !resetting && _jsxs("p", { className: "mt-6 text-center text-sm text-[#748077]", children: [signingUp ? "Already have an account?" : "New to WorkSphere?", " ", _jsx(Link, { to: signingUp ? "/sign-in" : `/sign-up${selectedPlan ? `?plan=${encodeURIComponent(selectedPlan)}` : ""}`, className: "font-semibold text-[#45664C] hover:underline", children: signingUp ? "Sign in" : "Create an account" })] })] }), _jsxs("p", { className: "mt-auto pt-12 text-xs text-[#8A948B]", children: ["\u00A9 ", new Date().getFullYear(), " WorkSphere"] })] }), _jsx("aside", { className: "auth-aside", children: _jsxs("div", { className: "auth-aside-card", children: [_jsxs("div", { className: "flex items-center gap-2 text-sm font-medium text-[#45664C]", children: [_jsx(Check, { size: 17 }), " Built around your team"] }), _jsx("h2", { className: "public-display mt-5 text-4xl leading-tight tracking-[-.04em] text-[#263B2E]", children: "A workspace that works the way you do." }), _jsx("p", { className: "mt-4 text-sm leading-7 text-[#6F7D71]", children: "Choose the products you need, write down the policies that matter and give your people one place to find it all." }), _jsx("div", { className: "mt-8 space-y-3", children: ["Choose your products", "Set policies for your company", "Bring your team together"].map((item) => _jsxs("div", { className: "flex items-center gap-3 rounded-xl border border-[#E3E9E0] bg-white/70 px-4 py-3 text-sm text-[#506253]", children: [_jsx("span", { className: "grid h-6 w-6 place-items-center rounded-full bg-[#EAF1E8] text-[#55765D]", children: _jsx(Check, { size: 13 }) }), item] }, item)) })] }) })] }), _jsxs(Link, { to: "/", className: "auth-mobile-brand", children: [_jsx("span", { className: "auth-brand-mark", children: "W" }), " WorkSphere"] })] }));
}
