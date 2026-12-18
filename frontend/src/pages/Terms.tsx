import { ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";

export const Terms = () => {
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
                Terms &amp; Conditions
              </h1>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                Please read these Terms and Conditions carefully before
                accessing or using the Dynamic Financial Services website or
                submitting any loan or credit card inquiry.
              </p>
              <p className="text-xs font-semibold text-slate-500">
                Effective &amp; Last Updated: December 4, 2026
              </p>
            </header>

            <section className="space-y-2.5">
              <h2 className="text-lg sm:text-xl font-bold text-brand-navy">
                1. Acceptance of Terms
              </h2>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                By accessing, browsing, or submitting an inquiry on this website
                operated by Dynamic Financial Services (&ldquo;we&rdquo;,
                &ldquo;us&rdquo;, or &ldquo;our&rdquo;), you agree to be bound
                by these Terms and Conditions, our Privacy Policy, our Financial
                Disclaimer, and our Cookie Policy. If you do not agree with any
                part of these terms, please discontinue use of this website
                immediately.
              </p>
            </section>

            <section className="space-y-2.5">
              <h2 className="text-lg sm:text-xl font-bold text-brand-navy">
                2. Nature of Services
              </h2>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                Dynamic Financial Services operates as a financial services
                consultant and loan/credit card intermediary. We assist
                individuals and businesses in comparing, understanding, and
                applying for financial products&mdash;such as personal loans,
                business loans, home loans, loans against property, and credit
                cards&mdash;offered by partner banks, Non-Banking Financial
                Companies (NBFCs), and regulated lending institutions
                (&ldquo;Lending Partners&rdquo;).
              </p>
              <ul className="list-disc pl-5 space-y-2 text-sm sm:text-base text-slate-600 leading-relaxed">
                <li>
                  Dynamic Financial Services is not a bank or direct lender and
                  does not independently underwrite, sanction, or disburse loans
                  or issue credit cards.
                </li>
                <li>
                  All loan approvals, credit limits, interest rates, processing
                  fees, tenure, and repayment terms are determined solely by the
                  respective Lending Partner based on their internal credit
                  policies and regulatory norms.
                </li>
              </ul>
            </section>

            <section className="space-y-2.5">
              <h2 className="text-lg sm:text-xl font-bold text-brand-navy">
                3. Eligibility
              </h2>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                By using this website and submitting an application or inquiry,
                you represent that:
              </p>
              <ul className="list-disc pl-5 space-y-2 text-sm sm:text-base text-slate-600 leading-relaxed">
                <li>
                  You are at least 18 years of age and legally competent to
                  enter into a binding contract under the Indian Contract Act,
                  1872.
                </li>
                <li>
                  You are a resident of India (or otherwise eligible under the
                  specific Lending Partner&rsquo;s guidelines).
                </li>
                <li>
                  All personal, employment, income, and financial information
                  you provide is true, accurate, current, and complete.
                </li>
              </ul>
            </section>

            <section className="space-y-2.5">
              <h2 className="text-lg sm:text-xl font-bold text-brand-navy">
                4. User Responsibilities &amp; Verification
              </h2>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                When you submit a lead, callback request, or product
                application, you authorize Dynamic Financial Services and its
                authorized representatives to contact you via phone call, SMS,
                WhatsApp, or email&mdash;even if your number is registered on
                the National Do Not Call (NDNC) registry&mdash;for the purpose
                of assisting with your financial product inquiry.
              </p>
              <ul className="list-disc pl-5 space-y-2 text-sm sm:text-base text-slate-600 leading-relaxed">
                <li>
                  You are responsible for reviewing the sanction letter, Key
                  Fact Statement (KFS), fee schedule, and loan agreement issued
                  directly by the Lending Partner before accepting any financial
                  product.
                </li>
                <li>
                  Submission of false, forged, or misleading KYC or financial
                  documents is strictly prohibited and may result in rejection
                  of your application and reporting to relevant authorities.
                </li>
              </ul>
            </section>

            <section className="space-y-2.5">
              <h2 className="text-lg sm:text-xl font-bold text-brand-navy">
                5. Fees, Interest Rates &amp; Calculators
              </h2>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                Any interest rates, EMI calculations, eligibility figures,
                processing fees, or comparison tables displayed on this website
                are indicative only and are subject to change without prior
                notice. Final charges, Annual Percentage Rate (APR), prepayment
                penalties, and foreclosure terms are governed exclusively by the
                agreement between you and the Lending Partner.
              </p>
            </section>

            <section className="space-y-2.5">
              <h2 className="text-lg sm:text-xl font-bold text-brand-navy">
                6. Prohibited Activities
              </h2>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                You agree not to:
              </p>
              <ul className="list-disc pl-5 space-y-2 text-sm sm:text-base text-slate-600 leading-relaxed">
                <li>
                  Use this website for any unlawful, fraudulent, or unauthorized
                  purpose.
                </li>
                <li>
                  Attempt to gain unauthorized access to our servers, admin
                  systems, or databases.
                </li>
                <li>
                  Interfere with website security, introduce malicious code, or
                  scrape data using automated tools.
                </li>
                <li>
                  Impersonate another person or submit inquiries on behalf of a
                  third party without their explicit consent.
                </li>
              </ul>
            </section>

            <section className="space-y-2.5">
              <h2 className="text-lg sm:text-xl font-bold text-brand-navy">
                7. Third-Party Links &amp; Partner Services
              </h2>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                This website may contain links to websites or portals operated
                by Lending Partners or other third parties. We do not control
                and are not responsible for the content, availability, security,
                or privacy practices of external websites. Your interactions with
                any Lending Partner are governed by that partner&rsquo;s own
                terms and policies.
              </p>
            </section>

            <section className="space-y-2.5">
              <h2 className="text-lg sm:text-xl font-bold text-brand-navy">
                8. Limitation of Liability &amp; Indemnification
              </h2>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                To the fullest extent permitted by applicable law, Dynamic
                Financial Services and its directors, employees, and associates
                shall not be liable for any direct, indirect, incidental,
                consequential, or special damages arising out of or in
                connection with:
              </p>
              <ul className="list-disc pl-5 space-y-2 text-sm sm:text-base text-slate-600 leading-relaxed">
                <li>
                  Rejection, delay, or modification of any loan or credit card
                  application by a Lending Partner.
                </li>
                <li>
                  Inaccuracies in third-party product terms or temporary
                  unavailability of this website.
                </li>
                <li>
                  Any financial decision you make based on general educational
                  content or EMI calculators on this website.
                </li>
              </ul>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                You agree to indemnify and hold harmless Dynamic Financial
                Services from any claims, losses, or liabilities arising from
                your breach of these Terms or provision of inaccurate
                information.
              </p>
            </section>

            <section className="space-y-2.5">
              <h2 className="text-lg sm:text-xl font-bold text-brand-navy">
                9. Modifications to Terms
              </h2>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                We may update or revise these Terms and Conditions at any time
                to reflect changes in our services, Lending Partner
                requirements, or applicable laws. Updated terms take effect upon
                publication on this page. Continued use of the website
                constitutes acceptance of the revised terms.
              </p>
            </section>

            <section className="space-y-2.5">
              <h2 className="text-lg sm:text-xl font-bold text-brand-navy">
                10. Governing Law &amp; Jurisdiction
              </h2>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                These Terms and Conditions are governed by and construed in
                accordance with the laws of India. Any disputes arising out of
                or relating to the use of this website or our services shall be
                subject to the exclusive jurisdiction of the competent courts in
                Pune, Maharashtra, India.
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
