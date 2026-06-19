import { Loader2 } from "lucide-react";
import { cn } from "../../lib/utils";

export function Button({ children, className, variant = "primary", loading, ...props }) {
  const styles = {
    primary: "bg-campus text-white hover:bg-campus/90",
    secondary: "bg-white text-ink border border-slate-200 hover:border-campus/40",
    ghost: "bg-transparent text-ink hover:bg-slate-100",
    danger: "bg-rose text-white hover:bg-rose/90"
  };

  return (
    <button
      className={cn(
        "inline-flex min-h-10 items-center justify-center gap-2 rounded-md px-4 py-2 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-60",
        styles[variant],
        className
      )}
      disabled={loading || props.disabled}
      {...props}
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin" />}
      {children}
    </button>
  );
}
