import { type FC } from "react";
import { ArrowRight } from "lucide-react";
import coinIllustration from "@/assets/coin.png";
import { EnquiryForm } from "./EnquiryForm";

interface HeroSectionProps {
  onSubmitSuccess: (firstName: string, confirmationToken: string) => void;
  onScrollToForm: () => void;
}

const STAT_CARDS = [
  { value: "₹50,000–₹50 Lakh", label: "Loan amount" },
  { value: "9.99% p.a.*", label: "Interest starting from" },
  { value: "24–48 hours*", label: "Earliest disbursal after verification" },
];

export const HeroSection: FC<HeroSectionProps> = ({
  onSubmitSuccess,
  onScrollToForm,
}) => {
  return (
    <section className="bg-brand-surface pt-8 pb-12 sm:pt-12 sm:pb-16 px-4 sm:px-6 lg:px-8 border-b border-slate-200/70">
      <div className="max-w-6xl mx-auto">
        <div className="lg:grid lg:grid-cols-12 lg:gap-12 lg:items-start">
          {/* Left column: Hero copy, 3 stat cards, illustration, disclaimer */}
          <div className="lg:col-span-7 space-y-5">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#EADBC0] bg-brand-goldTint px-3 py-1 text-[11px] font-semibold tracking-wider uppercase text-brand-navy">
              <span className="h-1.5 w-1.5 rounded-full bg-brand-primary" aria-hidden="true" />
              PERSONAL LOANS
            </div>

            <h1 className="text-3xl sm:text-5xl font-extrabold text-brand-navy leading-[1.12] tracking-tight">
              Need Funds? Get a Personal Loan of Up to ₹50 Lakh
            </h1>

            <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
              Unsecured loans from ₹50,000 to ₹50 Lakh. No collateral, no
              guarantor, and a simple paperless process.
            </p>

            {/* 3 Stat Cards */}
            <div className="grid grid-cols-3 gap-2.5 sm:gap-3 pt-1">
              {STAT_CARDS.map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-xl border border-slate-200/90 bg-white px-3 py-3 sm:px-4 sm:py-3.5 shadow-card"
                >
                  <div className="text-xs sm:text-base font-bold text-brand-navy leading-snug">
                    {stat.value}
                  </div>
                  <div className="mt-1 text-[11px] sm:text-xs text-slate-500 leading-snug">
                    {stat.label}
                  </div>
                </div>
              ))}
            </div>

            {/* Mobile disclaimer + primary scroll CTA */}
            <p className="text-xs text-slate-500 lg:hidden">
              *Rate, approval, amount, tenure and disbursal depend on the
              lender&rsquo;s assessment.
            </p>
            <div className="lg:hidden pb-2">
              <button
                type="button"
                onClick={onScrollToForm}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-brand-navy hover:bg-brand-navyHover text-white font-semibold py-3.5 px-5 text-sm shadow-sm transition-colors"
              >
                Check eligibility <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            {/* Desktop hero illustration */}
            <div className="hidden lg:block pt-2">
              <img
                src={coinIllustration}
                alt=""
                aria-hidden="true"
                className="w-full max-w-md h-auto select-none"
              />
              <p className="text-xs text-slate-500 mt-1">
                *Rate, approval, amount, tenure and disbursal depend on the
                lender&rsquo;s assessment.
              </p>
            </div>
          </div>

          {/* Right column (desktop) / stacked below (mobile): Enquiry Form */}
          <div id="enquiry-form" className="lg:col-span-5 mt-4 lg:mt-0 scroll-mt-20">
            <EnquiryForm onSubmitSuccess={onSubmitSuccess} />
          </div>
        </div>
      </div>
    </section>
  );
};
