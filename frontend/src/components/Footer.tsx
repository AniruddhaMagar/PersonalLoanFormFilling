import { Link } from "react-router-dom";
import { MessageCircle } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { clientConfig } from "@/shared/config";

export const Footer = () => {
  const whatsappUrl = clientConfig.whatsappNumber
    ? `https://wa.me/${clientConfig.whatsappNumber}?text=${encodeURIComponent(clientConfig.whatsappMessage)}`
    : "#";

  return (
    <footer className="border-t border-slate-200 bg-brand-surface text-slate-600">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5 pb-6">
          <BrandLogo subtitle="Personal loan enquiries" compact />

          <div className="flex items-center gap-2.5">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs sm:text-sm font-medium text-brand-navy hover:bg-slate-50 transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              Chat on WhatsApp
            </a>
          </div>
        </div>

        <div className="border-t border-slate-200/90 pt-5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 text-xs text-slate-500">
          <p>Loan enquiries do not constitute an offer or guarantee of approval.</p>
          <div className="flex items-center gap-5">
            <Link
              to={clientConfig.privacyPolicyUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-brand-navy underline underline-offset-2 hover:text-brand-primary transition-colors"
            >
              Privacy Policy
            </Link>
            <Link
              to={clientConfig.termsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-brand-navy underline underline-offset-2 hover:text-brand-primary transition-colors"
            >
              Terms
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
