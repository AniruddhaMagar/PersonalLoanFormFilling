import { forwardRef, type InputHTMLAttributes } from "react";
import { cn } from "@/components/ui/cn";

interface FieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  required?: boolean;
  helperText?: string;
}

export const Field = forwardRef<HTMLInputElement, FieldProps>(
  ({ label, error, required = false, helperText, className, id, ...props }, ref) => {
    const inputId = id ?? label.toLowerCase().replace(/\s+/g, "-");
    return (
      <div className="space-y-1.5">
        <label
          htmlFor={inputId}
          className="block text-xs font-semibold text-brand-navy"
        >
          {label}
          {required && <span className="sr-only"> (required)</span>}
        </label>
        <input
          id={inputId}
          ref={ref}
          className={cn(
            "block w-full rounded-lg border bg-brand-surface/50 px-3 py-2.5 text-sm text-brand-navy placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-primary/40 focus:border-brand-navy transition-colors disabled:bg-slate-100 disabled:cursor-not-allowed",
            error ? "border-red-500 focus:ring-red-500/30" : "border-slate-300",
            className
          )}
          disabled={props.readOnly ?? props.disabled}
          {...props}
        />
        {error && <p className="text-xs text-red-600">{error}</p>}
        {helperText && !error && (
          <p className="text-[11px] text-slate-500">{helperText}</p>
        )}
      </div>
    );
  }
);

Field.displayName = "Field";
