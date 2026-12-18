import { ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";

export const PrivacyPolicy = () => {
  return (
    <div className="min-h-screen flex flex-col bg-brand-surface text-slate-900">
      <Header minimal />

      <main className="flex-1 py-10 sm:py-14 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto space-y-6">
          <div>
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-brand-navy hover:text-brand-primary transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to personal loans
            </Link>
          </div>

          <article className="rounded-2xl border border-slate-200/90 bg-white px-6 py-8 sm:px-10 sm:py-10 shadow-card-lg space-y-8">
            <header className="border-b border-slate-200 pb-6 space-y-3">
              <p className="text-[11px] font-semibold tracking-[0.14em] uppercase text-brand-navy">
                Legal &amp; Compliance
              </p>
              <h1 className="text-3xl sm:text-4xl font-extrabold text-brand-navy tracking-tight">
                Privacy Policy
              </h1>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                This Privacy Policy explains how Dynamic Financial Services
                collects, processes, stores, shares, and safeguards your
                personal and financial information.
              </p>
              <p className="text-xs font-semibold text-slate-500">
                Effective &amp; Last Updated: December 4, 2026
              </p>
            </header>

            <section className="space-y-2.5">
              <h2 className="text-lg sm:text-xl font-bold text-brand-navy">
                1. Scope &amp; Commitment
              </h2>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                Dynamic Financial Services respects your privacy and is
                committed to protecting the personal and financial data you
                share with us. This Privacy Policy applies to all visitors,
                applicants, and users who interact with our website, forms, and
                consultation services, in alignment with the Information
                Technology Act, 2000, the Information Technology (Reasonable
                Security Practices and Procedures and Sensitive Personal Data or
                Information) Rules, 2011, and the Digital Personal Data
                Protection Act, 2023 (DPDP Act).
              </p>
            </section>

            <section className="space-y-2.5">
              <h2 className="text-lg sm:text-xl font-bold text-brand-navy">
                2. Information We Collect
              </h2>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                Depending on the product or service you inquire about, we may
                collect:
              </p>
              <ul className="list-disc pl-5 space-y-2 text-sm sm:text-base text-slate-600 leading-relaxed">
                <li>
                  <strong className="text-brand-navy">
                    Identity &amp; Contact Details:
                  </strong>{" "}
                  Full name, mobile number, email address, city/residential
                  address, and date of birth.
                </li>
                <li>
                  <strong className="text-brand-navy">
                    Financial &amp; Employment Details:
                  </strong>{" "}
                  Occupation type (salaried or self-employed), monthly or annual
                  income, employer or business details, desired loan amount, and
                  existing financial obligations (only when voluntarily provided
                  during consultation).
                </li>
                <li>
                  <strong className="text-brand-navy">
                    KYC &amp; Verification Documents:
                  </strong>{" "}
                  PAN, Aadhaar (masked/redacted where required), bank
                  statements, or income proofs when you proceed with a formal
                  loan or credit card application through our assisted process.
                </li>
                <li>
                  <strong className="text-brand-navy">
                    Technical &amp; Usage Data:
                  </strong>{" "}
                  IP address, browser type, device information, pages visited,
                  referral URLs, and cookie preferences.
                </li>
              </ul>
            </section>

            <section className="space-y-2.5">
              <h2 className="text-lg sm:text-xl font-bold text-brand-navy">
                3. Purpose of Processing Your Data
              </h2>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                We process your personal information strictly for lawful and
                specified purposes:
              </p>
              <ul className="list-disc pl-5 space-y-2 text-sm sm:text-base text-slate-600 leading-relaxed">
                <li>
                  Evaluating your preliminary eligibility for loans, credit
                  cards, or financial products.
                </li>
                <li>
                  Connecting you with suitable partner banks and NBFCs
                  (&ldquo;Lending Partners&rdquo;) based on your request.
                </li>
                <li>
                  Contacting you via phone, SMS, WhatsApp, or email to provide
                  consultation, application updates, and customer support.
                </li>
                <li>
                  Preventing fraud, verifying identity, and fulfilling legal,
                  audit, or regulatory obligations.
                </li>
                <li>
                  Improving website performance, security, and user experience.
                </li>
              </ul>
            </section>

            <section className="space-y-2.5">
              <h2 className="text-lg sm:text-xl font-bold text-brand-navy">
                4. Consent &amp; Withdrawal of Consent
              </h2>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                By submitting an inquiry or application form and checking the
                consent box, you provide explicit, informed consent for Dynamic
                Financial Services to store and process your personal data for
                the purposes stated above.
              </p>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                You may withdraw your consent at any time by writing to us using
                the contact details below or via our Grievance Redressal
                process. Withdrawal of consent will not affect the lawfulness of
                processing carried out prior to withdrawal, though it may
                prevent us from continuing to process an active loan or credit
                card inquiry.
              </p>
            </section>

            <section className="space-y-2.5">
              <h2 className="text-lg sm:text-xl font-bold text-brand-navy">
                5. Sharing &amp; Disclosure of Information
              </h2>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                We do not sell or rent your personal data to unrelated
                third-party marketers. We share your information only on a
                need-to-know basis with:
              </p>
              <ul className="list-disc pl-5 space-y-2 text-sm sm:text-base text-slate-600 leading-relaxed">
                <li>
                  <strong className="text-brand-navy">
                    Partner Banks &amp; NBFCs:
                  </strong>{" "}
                  To process your requested loan or credit card application and
                  perform underwriting or credit checks.
                </li>
                <li>
                  <strong className="text-brand-navy">
                    Authorized Service Providers:
                  </strong>{" "}
                  Hosting, cloud infrastructure, CRM, and communication providers
                  bound by strict confidentiality and security obligations.
                </li>
                <li>
                  <strong className="text-brand-navy">
                    Regulatory &amp; Legal Authorities:
                  </strong>{" "}
                  When required by law, court order, or statutory request from
                  government or financial regulators.
                </li>
              </ul>
            </section>

            <section className="space-y-2.5">
              <h2 className="text-lg sm:text-xl font-bold text-brand-navy">
                6. Data Security &amp; Retention
              </h2>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                We implement appropriate technical and organizational safeguards
                including HTTPS encryption in transit, role-based access
                controls, and audit logging to protect your information against
                unauthorized access, alteration, disclosure, or destruction.
              </p>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                Personal data is retained only for as long as necessary to
                fulfill your requested service, resolve disputes, or comply
                with applicable statutory and regulatory retention requirements,
                after which it is securely deleted or anonymized.
              </p>
            </section>

            <section className="space-y-2.5">
              <h2 className="text-lg sm:text-xl font-bold text-brand-navy">
                7. Your Rights
              </h2>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                Subject to applicable Indian law, you have the right to:
              </p>
              <ul className="list-disc pl-5 space-y-2 text-sm sm:text-base text-slate-600 leading-relaxed">
                <li>
                  Request confirmation and a summary of the personal data we
                  hold about you.
                </li>
                <li>
                  Request correction or updating of inaccurate or incomplete
                  personal information.
                </li>
                <li>
                  Request erasure of personal data that is no longer required
                  for the purpose collected.
                </li>
                <li>
                  Lodge a grievance or nominate an individual to exercise your
                  rights in accordance with the DPDP Act.
                </li>
              </ul>
            </section>

            <section className="space-y-2.5">
              <h2 className="text-lg sm:text-xl font-bold text-brand-navy">
                8. Cookies &amp; Tracking
              </h2>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                We use essential and analytical cookies to ensure smooth website
                operation. For full details, please read our Cookie Policy.
              </p>
            </section>

            <section className="rounded-xl bg-brand-surface border border-slate-200/80 p-5 space-y-2">
              <h2 className="text-lg font-bold text-brand-navy">
                Contact Information
              </h2>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                If you have any questions, requests, or concerns regarding this
                policy or our financial facilitation services, please reach out
                to Dynamic Financial Services:
              </p>
              <p className="text-sm font-semibold text-brand-navy">
                Dynamic Financial Services
              </p>
            </section>
          </article>
        </div>
      </main>

      <Footer />
    </div>
  );
};
