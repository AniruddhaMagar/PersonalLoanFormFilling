import { type FC } from "react";
import { Briefcase, Building2, Check } from "lucide-react";
import { cn } from "@/components/ui/cn";
import { type EmploymentType } from "@/shared/config";

interface EmploymentToggleProps {
  value: EmploymentType | "";
  onChange: (value: EmploymentType) => void;
}

const OPTIONS: { value: EmploymentType; label: string; icon: typeof Briefcase }[] = [
  { value: "salaried", label: "Salaried", icon: Briefcase },
  { value: "self-employed", label: "Self-employed", icon: Building2 },
];

export const EmploymentToggle: FC<EmploymentToggleProps> = ({
  value,
  onChange,
}) => {
  return (
    <div
      role="radiogroup"
      aria-label="Employment type"
      className="grid grid-cols-2 gap-2.5"
    >
      {OPTIONS.map((option) => {
        const checked = value === option.value;
        const Icon = option.icon;
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={checked}
            onClick={() => onChange(option.value)}
            className={cn(
              "min-h-[44px] px-3 py-2.5 rounded-lg border text-sm font-medium flex items-center justify-center gap-2 transition-all",
              checked
                ? "border-brand-navy bg-brand-surface text-brand-navy ring-1 ring-brand-navy"
                : "border-slate-300 bg-white text-slate-700 hover:border-slate-400 hover:bg-slate-50"
            )}
          >
            <Icon className="w-4 h-4 shrink-0 text-slate-600" />
            <span>{option.label}</span>
            {checked && <Check className="w-3.5 h-3.5 shrink-0 text-brand-navy" />}
          </button>
        );
      })}
    </div>
  );
};
