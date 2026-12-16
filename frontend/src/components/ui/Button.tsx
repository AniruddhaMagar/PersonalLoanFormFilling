import { forwardRef, type ButtonHTMLAttributes } from "react";
import { cn } from "@/components/ui/cn";
import { Loader2 } from "lucide-react";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "ghost";
  size?: "sm" | "md" | "lg";
  isLoading?: boolean;
  type?: "button" | "submit" | "reset";
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = "primary",
      size = "md",
      isLoading = false,
      children,
      disabled,
      type = "button",
      ...props
    },
    ref
  ) => {
    const variants = {
      primary: "bg-brand-primary text-white hover:bg-brand-primaryHover active:bg-brand-primaryHover disabled:opacity-70 disabled:pointer-events-none",
      secondary:
        "bg-brand-accent text-white hover:bg-brand-accentHover active:bg-brand-accentHover disabled:opacity-70 disabled:pointer-events-none",
      outline:
        "border border-slate-200 bg-white hover:bg-slate-50 text-slate-900 hover:text-brand-primary disabled:opacity-70 disabled:pointer-events-none",
      ghost: "text-slate-600 hover:text-brand-primary disabled:opacity-70 disabled:pointer-events-none",
    };

    const sizes = {
      sm: "px-3 py-1.5 text-sm",
      md: "px-4 py-2.5 text-base",
      lg: "px-6 py-3 text-lg",
    };

    return (
      <button
        type={type}
        disabled={disabled || isLoading}
        ref={ref}
        className={cn(
          "inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-brand-primary focus:ring-offset-2 disabled:cursor-not-allowed",
          variants[variant],
          sizes[size],
          className
        )}
        {...props}
      >
        {isLoading ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            <span className="sr-only">Loading…</span>
          </>
        ) : (
          children
        )}
      </button>
    );
  }
);

Button.displayName = "Button";
