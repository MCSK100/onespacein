import { jsxs as _jsxs, jsx as _jsx } from "react/jsx-runtime";
import { Search } from "lucide-react";
function titleCase(value) {
    return value.split("-").map((word) => word[0]?.toUpperCase() + word.slice(1)).join(" ");
}
export default function ModulePage({ title }) {
    const label = titleCase(title);
    return (_jsxs("div", { children: [_jsxs("div", { className: "mb-5 flex items-center justify-between", children: [_jsxs("div", { children: [_jsxs("p", { className: "text-xs text-[#747B91]", children: ["Workspace / ", label] }), _jsx("h1", { className: "mt-1 text-2xl font-semibold", children: label })] }), _jsx("button", { className: "rounded-lg bg-[#5B5CE2] px-4 py-2.5 text-sm font-medium text-white", children: "Create new" })] }), _jsxs("div", { className: "rounded-xl border border-[#E9EBF2] bg-white dark:border-white/10 dark:bg-[#191F30]", children: [_jsxs("div", { className: "flex items-center justify-between border-b border-[#E9EBF2] p-4 dark:border-white/10", children: [_jsxs("div", { className: "flex items-center gap-2 rounded-lg border border-[#E9EBF2] px-3 py-2 text-sm text-[#747B91] dark:border-white/10", children: [_jsx(Search, { size: 15 }), "Search ", label] }), _jsx("button", { className: "text-sm text-[#747B91]", children: "Filter" })] }), _jsx("div", { className: "grid min-h-64 place-items-center p-8 text-center", children: _jsxs("div", { children: [_jsx("div", { className: "mx-auto mb-3 grid h-12 w-12 place-items-center rounded-xl bg-[#EFEEFF] text-[#5B5CE2]", children: title[0]?.toUpperCase() }), _jsxs("p", { className: "font-medium", children: [label, " workspace"] }), _jsx("p", { className: "mt-1 max-w-md text-sm text-[#747B91]", children: "Create the first record or connect this module to the WorkSphere API." })] }) })] })] }));
}
