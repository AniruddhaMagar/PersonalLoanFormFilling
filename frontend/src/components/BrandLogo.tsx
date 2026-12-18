import { type FC } from "react";
import dfsLogo from "@/assets/dfs-logo.png";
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
      <img
        src={dfsLogo}
        alt="Dynamic Financial Services"
        className="h-9 w-9 shrink-0 rounded-xl object-contain"
      />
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
