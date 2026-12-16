import { useEffect, useState, type ChangeEvent, type FC } from "react";
import { cn } from "@/components/ui/cn";
import { formatIndianDigits, parseIndianDigits } from "@/shared/validation";

interface IncomeInputProps {
  label: string;
  value: string;
  error?: string;
  onChange: (value: string) => void;
}

export const IncomeInput: FC<IncomeInputProps> = ({
  label,
  value,
  error,
  onChange,
}) => {
  const [raw, setRaw] = useState(value);

  useEffect(() => {
    setRaw(value);
  }, [value]);

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const digitsOnly = e.target.value.replace(/[^0-9]/g, "").slice(0, 9);
    if (!digitsOnly) {
      setRaw("");
      onChange("");
      return;
    }
    const formatted = formatIndianDigits(parseInt(digitsOnly, 10));
    setRaw(formatted);
    onChange(formatted);
  };

  const parsed = parseIndianDigits(raw);
  const invalidPositive = raw.length > 0 && (parsed === null || parsed <= 0);

  return (
    <div className="space-y-1.5">
      <label
        htmlFor="netMonthlyIncome"
        className="block text-xs font-semibold text-brand-navy"
      >
        {label}
      </label>
      <div className="relative">
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-slate-500">
          ₹
        </span>
        <input
          id="netMonthlyIncome"
          type="text"
          value={raw}
          onChange={handleChange}
          placeholder="e.g. 45,000"
          inputMode="numeric"
          className={cn(
            "block w-full pl-7 pr-3 py-2.5 rounded-lg border bg-brand-surface/50 text-sm text-brand-navy placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-primary/40 focus:border-brand-navy transition-colors",
            error || invalidPositive
              ? "border-red-500 focus:ring-red-500/30"
              : "border-slate-300"
          )}
        />
      </div>
      {error ? (
        <p className="text-xs text-red-600">{error}</p>
      ) : invalidPositive ? (
        <p className="text-xs text-red-600">
          Enter an amount greater than ₹0.
        </p>
      ) : (
        <p className="text-[11px] text-slate-500">
          Take-home pay after deductions.
        </p>
      )}
    </div>
  );
};
