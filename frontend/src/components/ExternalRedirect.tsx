import { useEffect } from "react";

interface ExternalRedirectProps {
  to: string;
  label: string;
}

export const ExternalRedirect = ({ to, label }: ExternalRedirectProps) => {
  useEffect(() => {
    window.location.replace(to);
  }, [to]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-brand-surface px-4 text-center">
      <div className="max-w-md space-y-3">
        <p className="text-sm text-slate-600">
          Redirecting to {label} on Dynamic Financial Services...
        </p>
        <a
          href={to}
          className="inline-block text-sm font-medium text-brand-navy underline underline-offset-2 hover:text-brand-primary"
        >
          Click here if you are not redirected automatically
        </a>
      </div>
    </div>
  );
};
