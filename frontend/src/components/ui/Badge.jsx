import { cn } from "../../lib/utils";

export function Badge({ children, tone = "campus", className }) {
  const tones = {
    campus: "bg-campus/10 text-campus",
    mint: "bg-mint/10 text-emerald-700",
    sun: "bg-sun/20 text-amber-800",
    rose: "bg-rose/10 text-rose",
    slate: "bg-slate-100 text-slate-700"
  };
  return <span className={cn("inline-flex rounded-full px-2.5 py-1 text-xs font-bold", tones[tone], className)}>{children}</span>;
}
