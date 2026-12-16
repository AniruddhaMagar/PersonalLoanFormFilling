import { Fragment } from "react";
import { Info } from "lucide-react";

const STEPS = [
  {
    number: "01",
    title: "Share Your Details",
    body: "Fill in the short enquiry form or contact us by phone.",
  },
  {
    number: "02",
    title: "Check Eligibility",
    body: "We review income, employment and credit profile to shortlist suitable lenders.",
  },
  {
    number: "03",
    title: "Choose Your Offer",
    body: "Compare the interest rate, tenure, monthly EMI and processing fees before deciding.",
  },
  {
    number: "04",
    title: "Submit Documents",
    body: "Submit KYC and income documents securely online after enquiry. Most lenders support Aadhaar-based e-KYC.",
  },
  {
    number: "05",
    title: "Approval and Disbursal",
    body: "The lender verifies and approves your application, then credits your bank account.",
  },
];

export const HowItWorks = () => {
  return (
    <section
      id="how-it-works"
      className="py-14 sm:py-16 px-4 sm:px-6 lg:px-8 bg-brand-surface border-y border-slate-200/70 scroll-mt-16"
    >
      <div className="max-w-6xl mx-auto">
        <div className="mb-8 sm:mb-10">
          <p className="text-[11px] font-semibold tracking-wider uppercase text-slate-500">
            02 / HOW IT WORKS
          </p>
          <h2 className="mt-2 text-2xl sm:text-3xl font-extrabold text-brand-navy tracking-tight">
            From enquiry to disbursal
          </h2>
          <p className="mt-2 text-sm sm:text-base text-slate-600">
            Five steps, so you know what to expect after you enquiry.
          </p>
        </div>

        <div className="flex flex-col lg:flex-row lg:items-stretch gap-2.5 lg:gap-2">
          {STEPS.map((step, i) => (
            <Fragment key={step.number}>
              <div className="flex-1 rounded-xl border border-slate-200/90 bg-white p-5 shadow-card flex lg:flex-col gap-3.5 items-start">
                <div
                  className={
                    i === 0
                      ? "flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-primary text-brand-navy font-bold text-xs"
                      : "flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-600 font-bold text-xs"
                  }
                >
                  {step.number}
                </div>
                <div>
                  <h3 className="text-sm sm:text-base font-bold text-brand-navy mb-1">
                    {step.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {step.body}
                  </p>
                </div>
              </div>

              {i < STEPS.length - 1 && (
                <div
                  className="flex items-center justify-center shrink-0 py-0.5 lg:py-0"
                  aria-hidden="true"
                >
                  <div className="flex h-9 w-9 items-center justify-center rounded-full border border-[#EADBC0] bg-white shadow-sm">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      className="h-5 w-5 text-brand-navy rotate-90 lg:rotate-0"
                    >
                      <path
                        d="M4 12h14"
                        stroke="#C59B47"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                      />
                      <path
                        d="m13 6 6 6-6 6"
                        stroke="#0D223B"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </div>
                </div>
              )}
            </Fragment>
          ))}
        </div>

        <div className="mt-5 rounded-xl border border-slate-200/90 bg-white px-4 py-3 flex items-start sm:items-center gap-2.5 text-xs text-slate-600">
          <Info className="w-4 h-4 shrink-0 text-slate-500 mt-0.5 sm:mt-0" />
          <span>
            Many lenders disburse within 24–48 hours after verification. Approval
            and disbursal are controlled by the lender and subject to its policy.
          </span>
        </div>
      </div>
    </section>
  );
};
