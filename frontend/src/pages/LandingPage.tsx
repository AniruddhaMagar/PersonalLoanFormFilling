import { useNavigate } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { HeroSection } from "@/components/HeroSection";
import { BenefitsSection } from "@/components/BenefitsSection";
import { HowItWorks } from "@/components/HowItWorks";
import { EligibilityTable } from "@/components/EligibilityTable";
import { DocumentsChecklist } from "@/components/DocumentsChecklist";

export const LandingPage = () => {
  const navigate = useNavigate();

  const handleSubmitSuccess = (firstName: string, confirmationToken: string) => {
    // No PII in URL — pass confirmation token via route state (and sessionStorage)
    navigate("/thank-you", { state: { firstName, confirmationToken } });
  };

  const scrollToForm = () => {
    const el = document.getElementById("enquiry-form");
    el?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="min-h-screen bg-white text-slate-900">
      <Header onCheckNowClick={scrollToForm} />
      <main>
        <HeroSection
          onSubmitSuccess={handleSubmitSuccess}
          onScrollToForm={scrollToForm}
        />
        <BenefitsSection />
        <HowItWorks />
        <EligibilityTable />
        <DocumentsChecklist />

        {/* Bottom dark navy CTA banner */}
        <section className="py-12 sm:py-14 px-4 sm:px-6 lg:px-8 bg-white">
          <div className="max-w-6xl mx-auto">
            <div className="rounded-2xl bg-brand-navy px-6 py-8 sm:px-10 sm:py-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
              <div>
                <p className="text-[11px] font-semibold tracking-wider uppercase text-slate-400">
                  TAKE THE NEXT STEP
                </p>
                <h2 className="mt-1.5 text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                  Ready to check your eligibility?
                </h2>
                <p className="mt-1.5 text-sm text-slate-300">
                  Send an enquiry and our team will follow up to discuss your
                  options.
                </p>
              </div>
              <button
                type="button"
                onClick={scrollToForm}
                className="w-full sm:w-auto shrink-0 inline-flex items-center justify-center gap-2 rounded-xl bg-brand-primary hover:bg-brand-primaryHover px-5 py-3 text-sm font-semibold text-brand-navy transition-colors"
              >
                Check eligibility <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
};
