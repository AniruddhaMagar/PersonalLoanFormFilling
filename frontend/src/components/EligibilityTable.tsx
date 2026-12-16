const ELIGIBILITY_ROWS = [
  { criterion: "Age", requirement: "21–58 years at loan maturity" },
  { criterion: "Net monthly income", requirement: "Usually ₹25,000 or more" },
  { criterion: "Total work experience", requirement: "At least 1 year" },
  {
    criterion: "Current employment",
    requirement: "At least 6 months with your current employer",
  },
  { criterion: "Credit score", requirement: "700+ preferred" },
  {
    criterion: "Better interest rate profile",
    requirement: "750+ often gets the best rates",
  },
  { criterion: "Residency", requirement: "Resident Indian citizen" },
];

export const EligibilityTable = () => {
  return (
    <section
      id="eligibility"
      className="py-14 sm:py-16 px-4 sm:px-6 lg:px-8 bg-white scroll-mt-16"
    >
      <div className="max-w-6xl mx-auto">
        <div className="lg:grid lg:grid-cols-12 lg:gap-12 lg:items-start">
          <div className="lg:col-span-4 mb-6 lg:mb-0">
            <p className="text-[11px] font-semibold tracking-wider uppercase text-slate-500">
              03 / ELIGIBILITY
            </p>
            <h2 className="mt-2 text-2xl sm:text-3xl font-extrabold text-brand-navy tracking-tight">
              What lenders typically look for
            </h2>
            <p className="mt-2.5 text-sm text-slate-600 leading-relaxed">
              Use these common requirements as a guide. Each lender sets its own
              criteria.
            </p>
          </div>

          <div className="lg:col-span-8">
            <div className="rounded-xl border border-slate-200/90 bg-white shadow-card overflow-hidden">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-brand-surface border-b border-slate-200">
                    <th className="px-4 sm:px-6 py-3.5 text-[11px] font-semibold tracking-wider uppercase text-slate-500 w-5/12">
                      CRITERION
                    </th>
                    <th className="px-4 sm:px-6 py-3.5 text-[11px] font-semibold tracking-wider uppercase text-slate-500">
                      TYPICAL REQUIREMENT
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/80 text-xs sm:text-sm">
                  {ELIGIBILITY_ROWS.map((row) => (
                    <tr key={row.criterion}>
                      <td className="px-4 sm:px-6 py-3.5 font-semibold text-brand-navy align-top">
                        {row.criterion}
                      </td>
                      <td className="px-4 sm:px-6 py-3.5 text-slate-600 align-top">
                        {row.requirement}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
