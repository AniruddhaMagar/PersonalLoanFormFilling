import { Check, CreditCard, Home, FileText, Landmark } from "lucide-react";

const DOCUMENT_GROUPS = [
  {
    title: "Identity proof",
    icon: CreditCard,
    items: [
      { text: "PAN card (mandatory)", bold: true },
      { text: "Aadhaar card", bold: false },
      { text: "Passport", bold: false },
      { text: "Voter ID", bold: false },
    ],
  },
  {
    title: "Address proof",
    icon: Home,
    items: [
      { text: "Aadhaar card", bold: false },
      { text: "Driving licence", bold: false },
      { text: "Passport", bold: false },
      { text: "Recent utility bill (within 3 months)", bold: false },
    ],
  },
  {
    title: "Income proof",
    icon: FileText,
    items: [
      { text: "Last 3 months' salary slips", bold: false },
      { text: "Form 16 or latest ITR", bold: false },
    ],
  },
  {
    title: "Bank statements",
    icon: Landmark,
    items: [{ text: "Last 3–6 months, showing salary credits", bold: false }],
  },
];

export const DocumentsChecklist = () => {
  return (
    <section
      id="documents"
      className="py-14 sm:py-16 px-4 sm:px-6 lg:px-8 bg-brand-surface border-t border-slate-200/70 scroll-mt-16"
    >
      <div className="max-w-6xl mx-auto">
        <div className="mb-8 sm:mb-10">
          <p className="text-[11px] font-semibold tracking-wider uppercase text-slate-500">
            04 / DOCUMENTS REQUIRED
          </p>
          <h2 className="mt-2 text-2xl sm:text-3xl font-extrabold text-brand-navy tracking-tight">
            Know what to have ready
          </h2>
          <p className="mt-2 text-sm sm:text-base text-slate-600">
            For salaried applicants. This is a preparation checklist;
            there&rsquo;s nothing to upload on this page.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {DOCUMENT_GROUPS.map((group) => (
            <div
              key={group.title}
              className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-card"
            >
              <div className="flex items-center gap-2.5 mb-3.5">
                <div className="w-7 h-7 rounded-md bg-brand-surface border border-slate-200 flex items-center justify-center">
                  <group.icon className="w-3.5 h-3.5 text-slate-700" />
                </div>
                <h3 className="text-base font-bold text-brand-navy">
                  {group.title}
                </h3>
              </div>
              <ul className="space-y-2 text-xs sm:text-sm text-slate-600">
                {group.items.map((item) => (
                  <li key={item.text} className="flex items-start gap-2">
                    <Check className="w-3.5 h-3.5 shrink-0 text-slate-400 mt-1" />
                    <span className={item.bold ? "font-semibold text-brand-navy" : undefined}>
                      {item.text}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <p className="mt-5 text-xs text-slate-500">
          Self-employed requirements can vary. Ask the loan team which documents
          apply to you.
        </p>
      </div>
    </section>
  );
};
