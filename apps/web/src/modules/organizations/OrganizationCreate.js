import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, Check, ShieldCheck } from "lucide-react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { defaultCompanySettings, plans, products, productsForPlan } from "../../lib/productCatalog";
import { supabase } from "../../lib/supabase";
import { useWorkspaceStore } from "../../stores/workspace";
const weekdays = [
    ["mon", "Monday"], ["tue", "Tuesday"], ["wed", "Wednesday"], ["thu", "Thursday"],
    ["fri", "Friday"], ["sat", "Saturday"], ["sun", "Sunday"]
];
function emptySettings(plan) {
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
        let robots = document.querySelector('meta[name="robots"]');
        if (!robots) {
            robots = document.createElement("meta");
            robots.name = "robots";
            document.head.append(robots);
        }
        robots.content = "noindex,nofollow";
    }, []);
    function updateName(value) {
        setName(value);
        if (!slugEdited)
            setSlug(value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, ""));
    }
    function choosePlan(plan) {
        setSettings(emptySettings(plan));
    }
    function toggleProduct(id) {
        setSettings((current) => ({ ...current, products: { ...current.products, [id]: !current.products[id] } }));
    }
    function toggleWeekday(day) {
        setSettings((current) => {
            const selected = current.policies.workWeek.includes(day);
            const workWeek = selected ? current.policies.workWeek.filter((value) => value !== day) : [...current.policies.workWeek, day];
            return { ...current, policies: { ...current.policies, workWeek } };
        });
    }
    async function submit(event) {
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
            if (sessionError)
                throw sessionError;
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
            if (!response.ok)
                throw new Error(result.error?.message ?? "Could not create your company workspace.");
            setOrganizationId(result.data.id);
            navigate("/overview", { replace: true });
        }
        catch (submitError) {
            setError(submitError instanceof Error ? submitError.message : "Could not create your company workspace.");
        }
        finally {
            setLoading(false);
        }
    }
    return (_jsxs("main", { className: "setup-page", children: [_jsxs("header", { className: "setup-header", children: [_jsxs(Link, { to: "/", className: "auth-brand", children: [_jsx("span", { className: "auth-brand-mark", children: "W" }), _jsx("span", { children: "WorkSphere" })] }), _jsxs("div", { className: "hidden items-center gap-2 text-xs font-medium text-[#748077] sm:flex", children: [_jsx(ShieldCheck, { size: 15, className: "text-[#66816A]" }), " Private company workspace"] })] }), _jsxs("form", { onSubmit: submit, className: "setup-content", children: [_jsxs(Link, { to: "/sign-in", className: "auth-back", children: [_jsx(ArrowLeft, { size: 15 }), " Back"] }), _jsxs("div", { className: "mt-8", children: [_jsx("p", { className: "public-eyebrow", children: "YOUR WORKSPACE, YOUR RULES" }), _jsx("h1", { className: "public-display mt-3 text-4xl tracking-[-.045em] text-[#263B2E] sm:text-5xl", children: "Set up your company." }), _jsx("p", { className: "mt-3 max-w-2xl text-sm leading-6 text-[#748077]", children: "Choose a plan, turn on the products your team needs and set a few starting policies. You can update these later." })] }), _jsxs("section", { className: "setup-section mt-9", children: [_jsxs("div", { className: "setup-section-heading", children: [_jsx("span", { className: "setup-step", children: "01" }), _jsxs("div", { children: [_jsx("h2", { children: "Company details" }), _jsx("p", { children: "Give your private workspace a name." })] })] }), _jsxs("div", { className: "mt-5 grid gap-4 sm:grid-cols-2", children: [_jsxs("div", { children: [_jsx("label", { className: "auth-label", htmlFor: "company-name", children: "Company name" }), _jsx("input", { id: "company-name", required: true, minLength: 2, maxLength: 100, value: name, onChange: (event) => updateName(event.target.value), className: "auth-input", placeholder: "Northstar Studio" })] }), _jsxs("div", { children: [_jsx("label", { className: "auth-label", htmlFor: "company-slug", children: "Workspace address" }), _jsxs("div", { className: "flex items-center rounded-xl border border-[#DDE4DA] bg-white focus-within:border-[#78927A] focus-within:ring-2 focus-within:ring-[#78927A]/15", children: [_jsx("span", { className: "pl-3 text-sm text-[#8A948B]", children: "/" }), _jsx("input", { id: "company-slug", required: true, minLength: 1, maxLength: 80, pattern: "[a-z0-9]+(?:-[a-z0-9]+)*", value: slug, onChange: (event) => { setSlugEdited(true); setSlug(event.target.value); }, className: "h-11 min-w-0 flex-1 rounded-xl bg-transparent px-2 text-sm text-[#344839] outline-none", placeholder: "northstar-studio" })] }), _jsx("p", { className: "mt-1.5 text-[11px] text-[#8A948B]", children: "Lowercase letters, numbers and hyphens." })] })] })] }), _jsxs("section", { className: "setup-section mt-5", children: [_jsxs("div", { className: "setup-section-heading", children: [_jsx("span", { className: "setup-step", children: "02" }), _jsxs("div", { children: [_jsx("h2", { children: "Choose a plan" }), _jsx("p", { children: "You can change your selection later. Workspace setup does not charge you." })] })] }), _jsx("div", { className: "mt-5 grid gap-3 md:grid-cols-3", children: plans.map((plan) => _jsxs("button", { type: "button", onClick: () => choosePlan(plan.id), className: `setup-plan-card text-left ${settings.plan === plan.id ? "setup-plan-selected" : ""}`, children: [_jsxs("span", { className: "flex items-center justify-between", children: [_jsx("span", { className: "font-semibold text-[#35483A]", children: plan.name }), _jsx("span", { className: `grid h-5 w-5 place-items-center rounded-full border ${settings.plan === plan.id ? "border-[#315B45] bg-[#315B45] text-white" : "border-[#CED8CC] text-transparent"}`, children: _jsx(Check, { size: 12 }) })] }), _jsxs("span", { className: "mt-3 block text-lg font-semibold text-[#263B2E]", children: [plan.price, _jsx("span", { className: "ml-1 text-[10px] font-normal text-[#849087]", children: plan.interval })] }), _jsx("span", { className: "mt-1 block text-xs leading-5 text-[#78847A]", children: plan.description })] }, plan.id)) })] }), _jsxs("section", { className: "setup-section mt-5", children: [_jsxs("div", { className: "setup-section-heading", children: [_jsx("span", { className: "setup-step", children: "03" }), _jsxs("div", { children: [_jsx("h2", { children: "Turn on your products" }), _jsx("p", { children: "Choose the areas you want to set up first." })] })] }), _jsx("div", { className: "mt-5 grid gap-2 sm:grid-cols-2", children: products.map((product) => {
                                    const available = settings.plan !== "starter" || product.id === "people" || product.id === "operations";
                                    return _jsxs("label", { className: `setup-product ${settings.products[product.id] ? "setup-product-active" : ""} ${!available ? "setup-product-locked" : ""}`, children: [_jsx("input", { type: "checkbox", checked: settings.products[product.id], disabled: !available, onChange: () => toggleProduct(product.id) }), _jsxs("span", { className: "min-w-0", children: [_jsxs("span", { className: "block text-sm font-medium text-[#3D5142]", children: [product.name, !available && _jsx("span", { className: "ml-2 text-[10px] font-normal text-[#8A948B]", children: "Growth plan" })] }), _jsx("span", { className: "mt-1 block text-xs leading-5 text-[#829087]", children: product.description })] })] }, product.id);
                                }) })] }), _jsxs("section", { className: "setup-section mt-5", children: [_jsxs("div", { className: "setup-section-heading", children: [_jsx("span", { className: "setup-step", children: "04" }), _jsxs("div", { children: [_jsx("h2", { children: "Starting company policies" }), _jsx("p", { children: "Set a practical baseline; you can refine it from settings." })] })] }), _jsxs("div", { className: "mt-5 grid gap-6 md:grid-cols-2", children: [_jsxs("div", { children: [_jsx("label", { className: "auth-label", htmlFor: "leave-days", children: "Annual paid leave allowance" }), _jsxs("div", { className: "flex items-center gap-3", children: [_jsx("input", { id: "leave-days", type: "number", min: 0, max: 60, value: settings.policies.annualLeaveDays, onChange: (event) => setSettings((current) => ({ ...current, policies: { ...current.policies, annualLeaveDays: Number(event.target.value) } })), className: "auth-input max-w-[130px]" }), _jsx("span", { className: "text-sm text-[#748077]", children: "days per year" })] })] }), _jsxs("fieldset", { children: [_jsx("legend", { className: "auth-label", children: "Working days" }), _jsx("div", { className: "flex flex-wrap gap-1.5", children: weekdays.map(([day, label]) => _jsx("button", { type: "button", "aria-pressed": settings.policies.workWeek.includes(day), onClick: () => toggleWeekday(day), className: `rounded-lg border px-2.5 py-2 text-[11px] font-medium ${settings.policies.workWeek.includes(day) ? "border-[#B8CBB7] bg-[#EEF4EC] text-[#426147]" : "border-[#E3E8E1] bg-white text-[#839087]"}`, children: label.slice(0, 3) }, day)) })] })] }), _jsxs("div", { className: "mt-5 space-y-3", children: [_jsxs("label", { className: "setup-toggle", children: [_jsxs("span", { children: [_jsx("span", { className: "block text-sm font-medium text-[#45574A]", children: "Require manager approval for leave" }), _jsx("span", { className: "block text-xs text-[#839087]", children: "Leave requests start as pending for review." })] }), _jsx("input", { type: "checkbox", checked: settings.policies.requireManagerApproval, onChange: (event) => setSettings((current) => ({ ...current, policies: { ...current.policies, requireManagerApproval: event.target.checked } })) })] }), _jsxs("label", { className: "setup-toggle", children: [_jsxs("span", { children: [_jsx("span", { className: "block text-sm font-medium text-[#45574A]", children: "Enable attendance check-in" }), _jsx("span", { className: "block text-xs text-[#839087]", children: "Allow your team to record working hours." })] }), _jsx("input", { type: "checkbox", checked: settings.policies.attendanceCheckIn, onChange: (event) => setSettings((current) => ({ ...current, policies: { ...current.policies, attendanceCheckIn: event.target.checked } })) })] })] }), _jsx("p", { className: "mt-4 text-[11px] leading-5 text-[#849087]", children: "Working days and leave allowance are stored as policy references; automatic calendar and leave-balance enforcement is not enabled yet." })] }), error && _jsx("p", { role: "alert", className: "auth-message auth-error mt-5", children: error }), _jsxs("div", { className: "mt-6 flex flex-col-reverse items-center justify-between gap-4 border-t border-[#E5EAE2] pt-6 sm:flex-row", children: [_jsx("p", { className: "text-xs text-[#849087]", children: "Your settings are private to your company." }), _jsxs("button", { disabled: loading, className: "public-button w-full justify-center sm:w-auto", children: [loading ? "Creating workspace…" : "Create company workspace", " ", _jsx(ArrowRight, { size: 16 })] })] })] })] }));
}
