import { useState } from "react";
import { Plus, Search, SlidersHorizontal } from "lucide-react";
import { Button } from "@worksphere/ui";

function titleCase(value: string) {
  return value.split("-").map((word) => word[0]?.toUpperCase() + word.slice(1)).join(" ");
}

export default function ModulePage({ title }: { title: string }) {
  const label = titleCase(title);
  const [query, setQuery] = useState("");

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <p className="text-sm font-medium text-faint">Workspace / {label}</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-ink">{label}</h1>
        </div>
        <Button className="shrink-0 px-4 sm:self-center">
          <Plus size={16} /> Create new
        </Button>
      </div>

      <div className="overflow-hidden rounded-2xl border border-line bg-surface shadow-soft">
        <div className="flex flex-col gap-3 border-b border-line p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:max-w-xs">
            <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-faint" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={`Search ${label.toLowerCase()}`}
              aria-label={`Search ${label}`}
              className="h-10 w-full rounded-xl border border-line bg-canvas py-2 pl-9 pr-3 text-sm text-ink shadow-sm transition-colors placeholder:text-faint focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>
          <button type="button" className="inline-flex h-10 shrink-0 items-center gap-2 self-start rounded-xl border border-line bg-surface px-3.5 text-sm font-medium text-sub shadow-sm transition-colors hover:bg-raised hover:text-ink sm:self-auto">
            <SlidersHorizontal size={15} /> Filter
          </button>
        </div>

        <div className="grid min-h-72 place-items-center p-8 text-center">
          <div className="max-w-md">
            <span className="mx-auto mb-4 grid h-12 w-12 place-items-center rounded-2xl bg-primary-soft font-display text-xl font-bold text-primary">
              {title[0]?.toUpperCase()}
            </span>
            <p className="font-semibold text-ink">{label} workspace</p>
            <p className="mt-1.5 text-sm leading-relaxed text-sub">
              {query.trim()
                ? `Nothing matches “${query.trim()}” yet.`
                : "Create the first record or connect this module to the Workspace API."}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
