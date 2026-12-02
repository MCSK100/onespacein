import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useState } from "react";
import { Check, Save, ShieldCheck } from "lucide-react";
import { parseCompanySettings, plans, products, productsForPlan } from "../../lib/productCatalog";
import { supabase } from "../../lib/supabase";
import { useWorkspaceStore } from "../../stores/workspace";
const weekdays = [["mon", "Mon"], ["tue", "Tue"], ["wed", "Wed"], ["thu", "Thu"], ["fri", "Fri"], ["sat", "Sat"], ["sun", "Sun"]];
const apiBase = (import.meta.env.VITE_API_BASE_URL ?? "http://localhost:4000/api/v1").replace(/\/+$/, "");
export default function CompanySettingsPage() {
    const organizationId = useWorkspaceStore((state) => state.organizationId);
    const savedSettings = useWorkspaceStore((state) => state.settings);
    const setSettings = useWorkspaceStore((state) => state.setSettings);
    const [draft, setDraft] = useState(savedSettings);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [notice, setNotice] = useState("");
    useEffect(() => {
        let active = true;
        async function load() {
            if (!organizationId || !supabase) {
                setError("Sign in and select a company workspace to manage products and policies.");
                setLoading(false);
                return;
            }
            try {
                const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
                if (sessionError)
                    throw sessionError;
                const token = sessionData.session?.access_token;
                if (!token)
                    throw new Error("Your session has expired. Sign in again to continue.");
                const response = await fetch(`${apiBase}/organizations/settings`, {
                    headers: { Authorization: `Bearer ${token}`, "x-organization-id": organizationId }
                });
                const result = await response.json();
                if (!response.ok)
                    throw new Error(result.error?.message ?? "Could not load company settings.");
                const settings = parseCompanySettings(result.data.settings);
                if (active) {
                    setDraft(settings);
                    setSettings(settings);
                    setError("");
                }
            }
            catch (loadError) {
                if (active)
                    setError(loadError instanceof Error ? loadError.message : "Could not load company settings.");
            }
            finally {
                if (active)
                    setLoading(false);
            }
        }
        void load();
        return () => { active = false; };
    }, [organizationId, setSettings]);
    function choosePlan(plan) {
        setDraft((current) => ({
            ...current,
            plan,
            products: productsForPlan(plan, current.products)
        }));
    }
    function toggleProduct(id) {
        setDraft((current) => ({ ...current, products: { ...current.products, [id]: !current.products[id] } }));
    }
    function toggleDay(day) {
        setDraft((current) => {
            const selected = current.policies.workWeek.includes(day);
            return {
                ...current,
                policies: {
                    ...current.policies,
                    workWeek: selected ? current.policies.workWeek.filter((value) => value !== day) : [...current.policies.workWeek, day]
                }
            };
        });
    }
    async function save(event) {
        event.preventDefault();
        setError("");
        setNotice("");
        if (!organizationId || !supabase) {
            setError("Company settings are not available. Check your connection and sign in again.");
            return;
        }
        if (draft.policies.workWeek.length === 0) {
            setError("Choose at least one working day.");
            return;
        }
        setSaving(true);
        try {
            const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
            if (sessionError)
                throw sessionError;
            const token = sessionData.session?.access_token;
            if (!token)
                throw new Error("Your session has expired. Sign in again to continue.");
            const response = await fetch(`${apiBase}/organizations/settings`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}`, "x-organization-id": organizationId },
                body: JSON.stringify(draft)
            });
            const result = await response.json();
            if (!response.ok)
                throw new Error(result.error?.message ?? "Could not save company settings.");
            const settings = parseCompanySettings(result.data.settings);
            setDraft(settings);
            setSettings(settings);
            setNotice("Your company products and policies have been saved.");
        }
        catch (saveError) {
            setError(saveError instanceof Error ? saveError.message : "Could not save company settings.");
        }
        finally {
            setSaving(false);
        }
    }
    return _jsxs("div", { children: [_jsxs("div", { className: "mb-6", children: [_jsx("p", { className: "text-xs text-[#748077]", children: "Company / Settings" }), _jsx("h1", { className: "mt-1 text-2xl font-semibold text-[#2D4032]", children: "Products & policies" }), _jsx("p", { className: "mt-2 max-w-2xl text-sm leading-6 text-[#748077]", children: "Choose the WorkSphere products your team uses and keep your working practices in one clear place." })] }), error && _jsx("p", { role: "alert", className: "mb-5 rounded-lg border border-[#F0D0C9] bg-[#FFF6F3] px-4 py-3 text-sm text-[#9A5145]", children: error }), notice && _jsx("p", { role: "status", className: "mb-5 rounded-lg border border-[#D6E4D4] bg-[#F0F6EF] px-4 py-3 text-sm text-[#426147]", children: notice }), loading ? _jsx("div", { className: "grid min-h-64 place-items-center text-sm text-[#748077]", children: "Loading company settings\u2026" }) : _jsxs("form", { onSubmit: save, className: "space-y-5", children: [_jsxs("section", { className: "setup-section", children: [_jsxs("div", { className: "setup-section-heading", children: [_jsx("span", { className: "setup-step", children: "01" }), _jsxs("div", { children: [_jsx("h2", { children: "Plan" }), _jsx("p", { children: "Choose the plan that fits your company. Billing is not enabled in workspace setup." })] })] }), _jsx("div", { className: "mt-5 grid gap-3 md:grid-cols-3", children: plans.map((plan) => _jsxs("button", { type: "button", onClick: () => choosePlan(plan.id), className: `setup-plan-card text-left ${draft.plan === plan.id ? "setup-plan-selected" : ""}`, children: [_jsxs("span", { className: "flex items-center justify-between", children: [_jsx("span", { className: "font-semibold text-[#35483A]", children: plan.name }), _jsx("span", { className: `grid h-5 w-5 place-items-center rounded-full border ${draft.plan === plan.id ? "border-[#315B45] bg-[#315B45] text-white" : "border-[#CED8CC] text-transparent"}`, children: _jsx(Check, { size: 12 }) })] }), _jsxs("span", { className: "mt-3 block text-lg font-semibold text-[#263B2E]", children: [plan.price, _jsx("span", { className: "ml-1 text-[10px] font-normal text-[#849087]", children: plan.interval })] }), _jsx("span", { className: "mt-1 block text-xs text-[#78847A]", children: plan.description })] }, plan.id)) })] }), _jsxs("section", { className: "setup-section", children: [_jsxs("div", { className: "setup-section-heading", children: [_jsx("span", { className: "setup-step", children: "02" }), _jsxs("div", { children: [_jsx("h2", { children: "Products" }), _jsx("p", { children: "Starter includes People and Operations. Other areas are available on Growth and Enterprise." })] })] }), _jsx("div", { className: "mt-5 grid gap-2 sm:grid-cols-2", children: products.map((product) => {
                                    const available = draft.plan !== "starter" || product.id === "people" || product.id === "operations";
                                    return _jsxs("label", { className: `setup-product ${draft.products[product.id] ? "setup-product-active" : ""} ${!available ? "setup-product-locked" : ""}`, children: [_jsx("input", { type: "checkbox", checked: draft.products[product.id], disabled: !available, onChange: () => toggleProduct(product.id) }), _jsxs("span", { className: "min-w-0", children: [_jsxs("span", { className: "block text-sm font-medium text-[#3D5142]", children: [product.name, !available && _jsx("span", { className: "ml-2 text-[10px] font-normal text-[#8A948B]", children: "Growth plan" })] }), _jsx("span", { className: "mt-1 block text-xs leading-5 text-[#829087]", children: product.description })] })] }, product.id);
                                }) })] }), _jsxs("section", { className: "setup-section", children: [_jsxs("div", { className: "setup-section-heading", children: [_jsx("span", { className: "setup-step", children: "03" }), _jsxs("div", { children: [_jsx("h2", { children: "Company policies" }), _jsx("p", { children: "These are workspace settings, not legal or employment advice. Confirm they fit your local requirements." })] })] }), _jsxs("div", { className: "mt-5 grid gap-6 md:grid-cols-2", children: [_jsxs("div", { children: [_jsx("label", { className: "auth-label", htmlFor: "leave-days", children: "Annual paid leave allowance" }), _jsxs("div", { className: "flex items-center gap-3", children: [_jsx("input", { id: "leave-days", type: "number", min: 0, max: 60, value: draft.policies.annualLeaveDays, onChange: (event) => setDraft((current) => ({ ...current, policies: { ...current.policies, annualLeaveDays: Number(event.target.value) } })), className: "auth-input max-w-[130px]" }), _jsx("span", { className: "text-sm text-[#748077]", children: "days per year" })] }), _jsx("p", { className: "mt-1.5 text-[11px] leading-5 text-[#849087]", children: "Stored as a policy reference; automatic leave accrual is not enabled yet." })] }), _jsxs("fieldset", { children: [_jsx("legend", { className: "auth-label", children: "Working days" }), _jsx("div", { className: "flex flex-wrap gap-1.5", children: weekdays.map(([day, label]) => _jsx("button", { type: "button", "aria-pressed": draft.policies.workWeek.includes(day), onClick: () => toggleDay(day), className: `rounded-lg border px-2.5 py-2 text-[11px] font-medium ${draft.policies.workWeek.includes(day) ? "border-[#B8CBB7] bg-[#EEF4EC] text-[#426147]" : "border-[#E3E8E1] bg-white text-[#839087]"}`, children: label }, day)) })] })] }), _jsx("p", { className: "mt-4 text-[11px] leading-5 text-[#849087]", children: "Working days are stored as company policy. Automatic calendar and leave-balance enforcement is not enabled yet." }), _jsxs("div", { className: "mt-5 space-y-3", children: [_jsxs("label", { className: "setup-toggle", children: [_jsxs("span", { children: [_jsx("span", { className: "block text-sm font-medium text-[#45574A]", children: "Require manager approval for leave" }), _jsx("span", { className: "block text-xs text-[#839087]", children: "Leave requests start as pending for review." })] }), _jsx("input", { type: "checkbox", checked: draft.policies.requireManagerApproval, onChange: (event) => setDraft((current) => ({ ...current, policies: { ...current.policies, requireManagerApproval: event.target.checked } })) })] }), _jsxs("label", { className: "setup-toggle", children: [_jsxs("span", { children: [_jsx("span", { className: "block text-sm font-medium text-[#45574A]", children: "Enable attendance check-in" }), _jsx("span", { className: "block text-xs text-[#839087]", children: "Allow your team to record working hours." })] }), _jsx("input", { type: "checkbox", checked: draft.policies.attendanceCheckIn, onChange: (event) => setDraft((current) => ({ ...current, policies: { ...current.policies, attendanceCheckIn: event.target.checked } })) })] })] })] }), _jsxs("div", { className: "flex flex-col-reverse items-center justify-between gap-4 border-t border-[#E5EAE2] pt-5 sm:flex-row", children: [_jsxs("p", { className: "flex items-center gap-2 text-xs text-[#849087]", children: [_jsx(ShieldCheck, { size: 15 }), " Only company admins can change these settings."] }), _jsxs("button", { disabled: saving || loading, className: "public-button w-full justify-center sm:w-auto", children: [_jsx(Save, { size: 15 }), " ", saving ? "Saving…" : "Save changes"] })] })] })] });
}
