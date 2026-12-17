import { useCallback, useEffect, useState, type FC } from "react";
import { ArrowLeft, Check, FileText } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { ContactActions } from "@/components/ContactActions";

const API_BASE = (import.meta.env.VITE_API_BASE_URL ?? "").replace(/\/$/, "");

interface ConfirmationData {
  firstName: string;
  transactionId: string;
}

export const ThankYouPage: FC = () => {
  const location = useLocation();
  const [firstName, setFirstName] = useState<string>("");
  const [transactionId, setTransactionId] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [invalid, setInvalid] = useState(false);
  const [lookupError, setLookupError] = useState(false);

  // Prefer route-state token from the current history entry; fall back to
  // sessionStorage (guarded) so browser refreshes continue to work.
  let storedToken: string | null = null;
  try {
    storedToken = sessionStorage.getItem("pl_confirmation_token");
  } catch {
    storedToken = null;
  }
  const confirmationToken =
    (location.state as { confirmationToken?: string } | undefined)?.confirmationToken ??
    storedToken;

  const fetchConfirmation = useCallback(async () => {
    if (!confirmationToken) {
      setInvalid(true);
      setLookupError(false);
      setLoading(false);
      return;
    }

    setLoading(true);
    setLookupError(false);
    setInvalid(false);

    try {
      const response = await fetch(`${API_BASE}/api/v1/leads/confirmation`, {
        headers: {
          "X-Confirmation-Token": confirmationToken,
        },
      });
      if (response.ok) {
        const data: ConfirmationData = await response.json();
        setFirstName(data.firstName);
        setTransactionId(data.transactionId);
      } else if (response.status >= 500 || response.status === 429) {
        setLookupError(true);
      } else {
        setInvalid(true);
      }
    } catch {
      setLookupError(true);
    } finally {
      setLoading(false);
    }
  }, [confirmationToken]);

  useEffect(() => {
    void fetchConfirmation();
  }, [fetchConfirmation]);

  const hasConfirmedEnquiry = Boolean(firstName);

  return (
    <div className="min-h-screen flex flex-col bg-brand-surface text-slate-900">
      <Header minimal />

      <main className="flex-1 flex flex-col items-center justify-center px-4 sm:px-6 py-12 sm:py-16">
        {loading ? (
          <div className="w-full max-w-md space-y-6 text-center">
            <div className="rounded-2xl border border-slate-200/90 bg-white px-6 py-8 sm:px-8 sm:py-10 shadow-card-lg space-y-3">
              <p className="text-[11px] font-semibold tracking-[0.14em] uppercase text-brand-navy">
                PERSONAL LOAN ENQUIRY
              </p>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-brand-navy tracking-tight">
                Confirming your enquiry…
              </h1>
            </div>
          </div>
        ) : lookupError ? (
          <div className="w-full max-w-md space-y-6 text-center">
            <div className="rounded-2xl border border-slate-200/90 bg-white px-6 py-8 sm:px-8 sm:py-10 shadow-card-lg space-y-4">
              <p className="text-[11px] font-semibold tracking-[0.14em] uppercase text-brand-navy">
                PERSONAL LOAN ENQUIRY
              </p>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-brand-navy tracking-tight">
                Unable to load confirmation
              </h1>
              <p className="text-sm text-slate-600 leading-relaxed">
                We couldn&rsquo;t verify your confirmation right now due to a
                temporary connection issue. Please try again.
              </p>
              <button
                type="button"
                onClick={() => void fetchConfirmation()}
                className="inline-flex items-center justify-center rounded-xl bg-brand-primary hover:bg-brand-primaryHover px-5 py-2.5 text-sm font-semibold text-brand-navy transition-colors"
              >
                Try again
              </button>
            </div>
          </div>
        ) : invalid ? (
          <div className="w-full max-w-md space-y-6 text-center">
            <div className="rounded-2xl border border-slate-200/90 bg-white px-6 py-8 sm:px-8 sm:py-10 shadow-card-lg space-y-3">
              <p className="text-[11px] font-semibold tracking-[0.14em] uppercase text-brand-navy">
                PERSONAL LOAN ENQUIRY
              </p>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-brand-navy tracking-tight">
                Enquiry not confirmed
              </h1>
              <p className="text-sm text-slate-600 leading-relaxed">
                We could not confirm this enquiry. Return to the personal loan
                page to submit a new enquiry.
              </p>
            </div>

            <p>
              <Link
                to="/"
                className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-brand-navy hover:text-brand-primary transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Back to personal loans
              </Link>
            </p>
          </div>
        ) : hasConfirmedEnquiry ? (
          <div className="w-full max-w-xl space-y-6 text-center">
            <div className="rounded-2xl border border-slate-200/90 bg-white px-6 py-8 sm:px-10 sm:py-10 shadow-card-lg space-y-6">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-brand-surface">
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-brand-primary text-brand-navy">
                  <Check className="w-5 h-5 stroke-[2.5]" />
                </div>
              </div>

              <div className="space-y-3">
                <p className="text-[11px] font-semibold tracking-[0.14em] uppercase text-brand-navy">
                  ENQUIRY RECEIVED
                </p>
                <h1 className="text-3xl sm:text-4xl font-extrabold text-brand-navy leading-tight tracking-tight">
                  Thank You, {firstName}!
                  <br />
                  We&rsquo;ve Received Your Request.
                </h1>
                <p className="text-sm sm:text-base text-slate-600 max-w-md mx-auto leading-relaxed">
                  A loan expert will call you to discuss your enquiry and explain
                  the next steps. Please keep your phone handy.
                </p>
              </div>

              <div className="rounded-xl bg-brand-surface border border-slate-200/70 p-4 flex items-start gap-3 text-left">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white border border-slate-200 shadow-sm">
                  <FileText className="w-4 h-4 text-brand-navy" />
                </div>
                <div>
                  <p className="text-xs sm:text-sm font-bold text-brand-navy">
                    Keep these handy
                  </p>
                  <p className="mt-0.5 text-xs text-slate-600">
                    Your PAN card and, if salaried, your latest salary slip.
                  </p>
                </div>
              </div>

              <div className="space-y-3 pt-1">
                <p className="text-xs font-semibold text-slate-600">
                  Prefer to speak with us now?
                </p>
                <ContactActions />
              </div>
            </div>

            <p>
              <Link
                to="/"
                className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-brand-navy hover:text-brand-primary transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Back to personal loans
              </Link>
            </p>

            {transactionId && (
              <p className="text-[11px] text-slate-400">
                Reference: {transactionId}
              </p>
            )}
          </div>
        ) : (
          <div className="w-full max-w-md space-y-6 text-center">
            <div className="rounded-2xl border border-slate-200/90 bg-white px-6 py-8 sm:px-8 sm:py-10 shadow-card-lg space-y-3">
              <p className="text-[11px] font-semibold tracking-[0.14em] uppercase text-brand-navy">
                PERSONAL LOAN ENQUIRY
              </p>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-brand-navy tracking-tight">
                No confirmed enquiry
              </h1>
              <p className="text-sm text-slate-600 leading-relaxed">
                We can&rsquo;t confirm an enquiry on this page. Return to the
                personal loan page to get started.
              </p>
            </div>

            <p>
              <Link
                to="/"
                className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-brand-navy hover:text-brand-primary transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Back to personal loans
              </Link>
            </p>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
};
