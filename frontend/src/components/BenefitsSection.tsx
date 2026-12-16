import { ShieldCheck, UserCheck, FileText, Clock } from "lucide-react";

const BENEFITS = [
  {
    icon: ShieldCheck,
    title: "No collateral",
    body: "An unsecured loan, so there's no need to pledge an asset.",
  },
  {
    icon: UserCheck,
    title: "No guarantor",
    body: "Enquire in your own name, without a guarantor.",
  },
  {
    icon: FileText,
    title: "Paperless process",
    body: "Start online and prepare only the documents your lender asks for.",
  },
  {
    icon: Clock,
    title: "Fast disbursal",
    body: "As little as 24–48 hours after verification, subject to lender policy.",
  },
];

export const BenefitsSection = () => {
  return (
    <section className="py-14 sm:py-16 px-4 sm:px-6 lg:px-8 bg-white">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8 sm:mb-10">
          <p className="text-[11px] font-semibold tracking-wider uppercase text-slate-500">
            01 / LOAN BENEFITS
          </p>
          <h2 className="mt-2 text-2xl sm:text-3xl font-extrabold text-brand-navy tracking-tight">
            Borrow without the paperwork pile.
          </h2>
          <p className="mt-2 text-sm sm:text-base text-slate-600">
            An unsecured personal loan from ₹50,000 to ₹50,00,000, with rates
            starting at 9.99% p.a.*
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {BENEFITS.map((benefit) => (
            <div
              key={benefit.title}
              className="rounded-xl border border-slate-200/90 bg-brand-surface p-5"
            >
              <div className="w-8 h-8 rounded-lg bg-white border border-slate-200 flex items-center justify-center mb-4 shadow-sm">
                <benefit.icon className="w-4 h-4 text-slate-700" />
              </div>
              <h3 className="text-base font-bold text-brand-navy mb-1.5">
                {benefit.title}
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                {benefit.body}
              </p>
            </div>
          ))}
        </div>

        <p className="mt-5 text-xs text-slate-500">
          *Starting rate is subject to the lender&rsquo;s assessment.
        </p>
      </div>
    </section>
  );
};
