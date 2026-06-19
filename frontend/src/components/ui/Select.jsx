import { forwardRef } from "react";

export const Select = forwardRef(function Select({ label, error, children, ...props }, ref) {
  return (
    <label className="block">
      {label && <span className="mb-1.5 block text-sm font-semibold text-slate-700">{label}</span>}
      <select ref={ref} className="focus-ring w-full rounded-md border border-slate-200 bg-white px-3 py-2.5 text-sm text-ink shadow-sm" {...props}>
        {children}
      </select>
      {error && <span className="mt-1 block text-xs font-medium text-rose">{error}</span>}
    </label>
  );
});
