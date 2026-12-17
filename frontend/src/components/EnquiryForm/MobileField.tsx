/**
 * Mobile number input field.
 *
 * Preserves the existing mobile input design (fixed +91 prefix, 10-digit
 * input) without any OTP behaviour. The mobile number is stored as digits
 * only and normalized to +91XXXXXXXXXX on the backend.
 *
 * The number is never marked as phone-verified — Turnstile verifies the
 * submission, not ownership of the phone number.
 */

import { useEffect, useState, type ChangeEvent, type FC } from "react";
import { useFormContext } from "react-hook-form";
import { cn } from "@/components/ui/cn";

interface MobileFieldProps {
  error?: string;
}

export const MobileField: FC<MobileFieldProps> = ({ error }) => {
  const { setValue, watch } = useFormContext<{
    mobile: string;
  }>();
  const mobile = watch("mobile") ?? "";
  const [digits, setDigits] = useState(
    mobile.replace(/^\+91/, "").replace(/\D/g, "").slice(0, 10)
  );

  useEffect(() => {
    setDigits(mobile.replace(/^\+91/, "").replace(/\D/g, "").slice(0, 10));
  }, [mobile]);

  const isValid = /^[6-9]\d{9}$/.test(digits);

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const next = e.target.value.replace(/\D/g, "").slice(0, 10);
    setDigits(next);
    setValue("mobile", next ? `+91${next}` : "", { shouldValidate: true });
  };

  return (
    <div className="space-y-2" aria-live="polite">
      <label htmlFor="mobile-number" className="block text-xs font-semibold text-brand-navy">
        Mobile number
      </label>

      <div className="flex items-stretch gap-2">
        <div
          className={cn(
            "flex flex-1 items-center rounded-lg border bg-brand-surface/50 overflow-hidden focus-within:bg-white focus-within:ring-2 focus-within:ring-brand-primary/40 focus-within:border-brand-navy transition-colors",
            error ? "border-red-500" : "border-slate-300"
          )}
        >
          <span className="px-3 py-2.5 text-sm font-semibold text-brand-navy border-r border-slate-200 bg-slate-100/70 select-none">
            +91
          </span>
          <input
            id="mobile-number"
            type="tel"
            inputMode="numeric"
            maxLength={10}
            value={digits}
            onChange={handleChange}
            placeholder="10-digit mobile number"
            autoComplete="tel-national"
            className="w-full bg-transparent px-3 py-2.5 text-sm text-brand-navy placeholder-slate-400 focus:outline-none disabled:text-slate-600"
          />
        </div>
      </div>

      {error && (
        <p className="text-xs text-red-600 flex items-center gap-1">{error}</p>
      )}
      {!error && digits.length > 0 && !isValid ? (
        <p className="text-xs text-red-600 flex items-center gap-1">
          Enter a valid 10-digit Indian mobile number (starting with 6–9).
        </p>
      ) : null}
    </div>
  );
};
