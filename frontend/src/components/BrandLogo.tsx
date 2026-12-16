import { type FC } from "react";
import { cn } from "@/components/ui/cn";

interface BrandLogoProps {
  subtitle?: string;
  compact?: boolean;
  className?: string;
}

export const BrandLogo: FC<BrandLogoProps> = ({
  subtitle = "FINANCIAL SERVICES",
  compact = false,
  className,
}) => {
  return (
    <div className={cn("inline-flex items-center gap-2.5", className)}>
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-navy shadow-sm">
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M6 5h6.5a6.5 6.5 0 0 1 0 13H6V5Z"
            stroke="#C59B47"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <path
            d="M9.5 9.5h3a2.5 2.5 0 0 1 0 5h-3v-5Z"
            fill="#C59B47"
            fillOpacity="0.35"
          />
          <path
            d="M10.5 14.5 15 9.5"
            stroke="#C59B47"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
      </div>
      <div className="leading-tight">
        <div
          className={cn(
            "font-bold tracking-tight text-brand-navy",
            compact ? "text-base" : "text-lg"
          )}
        >
          {subtitle === "Personal loan enquiries"
            ? "Dynamic Financial Services"
            : "Dynamic"}
        </div>
        <div
          className={cn(
            "text-slate-600",
            subtitle === "Personal loan enquiries"
              ? "text-xs"
              : "text-[10px] font-semibold tracking-[0.14em] uppercase"
          )}
        >
          {subtitle}
        </div>
      </div>
    </div>
  );
};
