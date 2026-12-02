import { Search } from "lucide-react";

function titleCase(value: string) {
  return value.split("-").map((word) => word[0]?.toUpperCase() + word.slice(1)).join(" ");
}

export default function ModulePage({ title }: { title: string }) {
  const label = titleCase(title);
  return (
    <div>
      <div className="mb-5 flex items-center justify-between">
        <div><p className="text-xs text-[#747B91]">Workspace / {label}</p><h1 className="mt-1 text-2xl font-semibold">{label}</h1></div>
        <button className="rounded-lg bg-[#5B5CE2] px-4 py-2.5 text-sm font-medium text-white">Create new</button>
      </div>
      <div className="rounded-xl border border-[#E9EBF2] bg-white dark:border-white/10 dark:bg-[#191F30]">
        <div className="flex items-center justify-between border-b border-[#E9EBF2] p-4 dark:border-white/10">
          <div className="flex items-center gap-2 rounded-lg border border-[#E9EBF2] px-3 py-2 text-sm text-[#747B91] dark:border-white/10"><Search size={15} />Search {label}</div>
          <button className="text-sm text-[#747B91]">Filter</button>
        </div>
        <div className="grid min-h-64 place-items-center p-8 text-center">
          <div><div className="mx-auto mb-3 grid h-12 w-12 place-items-center rounded-xl bg-[#EFEEFF] text-[#5B5CE2]">{title[0]?.toUpperCase()}</div><p className="font-medium">{label} workspace</p><p className="mt-1 max-w-md text-sm text-[#747B91]">Create the first record or connect this module to the WorkSphere API.</p></div>
        </div>
      </div>
    </div>
  );
}
