import { PackageOpen } from "lucide-react";

export function EmptyState({ title = "Nothing here yet", body = "Create something new or adjust your filters." }) {
  return (
    <div className="flex min-h-56 flex-col items-center justify-center rounded-md border border-dashed border-slate-300 bg-white p-8 text-center">
      <PackageOpen className="mb-3 h-8 w-8 text-campus" />
      <h3 className="text-lg font-bold text-ink">{title}</h3>
      <p className="mt-1 max-w-sm text-sm text-slate-500">{body}</p>
    </div>
  );
}
