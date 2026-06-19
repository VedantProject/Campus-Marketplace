import { forwardRef } from "react";

export const Input = forwardRef(function Input({ label, error, as = "input", className = "", ...props }, ref) {
  const fieldClass = `focus-ring w-full rounded-md border border-slate-200 bg-white px-3 py-2.5 text-sm text-ink shadow-sm placeholder:text-slate-400 ${className}`;
  return (
    <label className="block">
      {label && <span className="mb-1.5 block text-sm font-semibold text-slate-700">{label}</span>}
      {as === "textarea" ? <textarea ref={ref} className={fieldClass} {...props} /> : <input ref={ref} className={fieldClass} {...props} />}
      {error && <span className="mt-1 block text-xs font-medium text-rose">{error}</span>}
    </label>
  );
});
