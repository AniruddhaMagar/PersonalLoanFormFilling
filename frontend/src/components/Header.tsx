import { type FC } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";

interface HeaderProps {
  onCheckNowClick?: () => void;
  minimal?: boolean;
}

const NAV_LINKS = [
  { label: "How it works", href: "#how-it-works" },
  { label: "Eligibility", href: "#eligibility" },
  { label: "Documents", href: "#documents" },
];

export const Header: FC<HeaderProps> = ({
  onCheckNowClick,
  minimal = false,
}) => {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/85">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-4">
          <Link to="/" aria-label="Dynamic Financial Services home">
            <BrandLogo />
          </Link>

          {!minimal && (
            <>
              <nav
                className="hidden md:flex items-center gap-8 text-sm font-medium"
                aria-label="Primary"
              >
                {NAV_LINKS.map((link) => (
                  <a
                    key={link.label}
                    href={link.href}
                    className="text-slate-600 hover:text-brand-navy transition-colors"
                  >
                    {link.label}
                  </a>
                ))}
              </nav>

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={onCheckNowClick}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-brand-primary hover:bg-brand-primaryHover px-3.5 py-2 text-sm font-semibold text-brand-navy transition-colors"
                >
                  <span>Check eligibility</span>
                  <ArrowRight className="w-3.5 h-3.5 hidden sm:inline" />
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
};
