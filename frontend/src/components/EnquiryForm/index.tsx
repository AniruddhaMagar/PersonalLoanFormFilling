import { type FC, useEffect, useRef, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { AlertCircle, ArrowRight, Loader2, Lock, ShieldCheck } from "lucide-react";
import { clientConfig } from "@/shared/config";
import { loanFormSchema, type LoanFormValues } from "@/shared/validation";
import { zodResolver } from "@hookform/resolvers/zod";
import { Field } from "@/components/ui/Field";
import { EmploymentToggle } from "./EmploymentToggle";
import { MobileField } from "./MobileField";
import { TurnstileField } from "./TurnstileField";
import { ConsentCheckbox } from "./ConsentCheckbox";
import { IncomeInput } from "./IncomeInput";
import { CityInput } from "./CityInput";

const API_BASE = (import.meta.env.VITE_API_BASE_URL ?? "").replace(/\/$/, "");

interface EnquiryFormProps {
  onSubmitSuccess: (firstName: string, confirmationToken: string) => void;
}

function readAttribution() {
  if (typeof window === "undefined") return {};
  const params = new URLSearchParams(window.location.search);
  return {
    utmSource: params.get("utm_source") ?? undefined,
    utmMedium: params.get("utm_medium") ?? undefined,
    utmCampaign: params.get("utm_campaign") ?? undefined,
    utmTerm: params.get("utm_term") ?? undefined,
    utmContent: params.get("utm_content") ?? undefined,
    clickId: params.get("gclid") ?? params.get("fbclid") ?? undefined,
  };
}

export const EnquiryForm: FC<EnquiryFormProps> = ({ onSubmitSuccess }) => {
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null);
  const [turnstileError, setTurnstileError] = useState<string | undefined>();
  const [turnstileResetSignal, setTurnstileResetSignal] = useState(0);
  const [submitFailed, setSubmitFailed] = useState(false);
  const [submissionError, setSubmissionError] = useState<string | undefined>();
  const [isOffline, setIsOffline] = useState(
    typeof navigator !== "undefined" ? !navigator.onLine : false
  );
  const idempotencyRef = useRef<{ signature: string; key: string } | null>(null);

  useEffect(() => {
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  const methods = useForm<LoanFormValues>({
    resolver: zodResolver(loanFormSchema),
    defaultValues: {
      fullName: "",
      mobile: "",
      employmentType: "" as LoanFormValues["employmentType"],
      netMonthlyIncome: "",
      city: "",
      consent: false,
    },
  });

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = methods;

  const employmentType = watch("employmentType");
  const consent = watch("consent");

  const onSubmit = async (data: LoanFormValues) => {
    if (isOffline) return;

    if (!turnstileToken) {
      setTurnstileError("Please complete the verification above.");
      return;
    }

    setTurnstileError(undefined);
    setSubmitFailed(false);
    setSubmissionError(undefined);

    const payloadSignature = JSON.stringify({
      fullName: data.fullName,
      mobile: data.mobile,
      employmentType: data.employmentType,
      netMonthlyIncome: data.netMonthlyIncome,
      city: data.city,
      consent: data.consent,
    });

    if (
      !idempotencyRef.current ||
      idempotencyRef.current.signature !== payloadSignature
    ) {
      idempotencyRef.current = {
        signature: payloadSignature,
        key: crypto.randomUUID(),
      };
    }

    const idempotencyKey = idempotencyRef.current.key;
    const normalizedEmploymentType =
      data.employmentType === "self-employed" ? "self_employed" : "salaried";

    try {
      const response = await fetch(`${API_BASE}/api/v1/leads`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Idempotency-Key": idempotencyKey,
        },
        body: JSON.stringify({
          fullName: data.fullName,
          mobile: data.mobile.startsWith("+91") ? data.mobile : `+91${data.mobile}`,
          employmentType: normalizedEmploymentType,
          netMonthlyIncome: data.netMonthlyIncome,
          city: data.city,
          consent: data.consent,
          consentVersion: clientConfig.consentVersion,
          turnstileToken,
          idempotencyKey,
          ...readAttribution(),
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        setSubmissionError(
          result?.message || "We couldn't submit your enquiry. Please try again."
        );
        setSubmitFailed(true);
        setTurnstileToken(null);
        setTurnstileResetSignal((n) => n + 1);
        return;
      }

      if (result.confirmationToken) {
        try {
          sessionStorage.setItem("pl_confirmation_token", result.confirmationToken);
        } catch {
          // Best-effort storage: route state still carries the confirmation token.
        }
      }
      idempotencyRef.current = null;
      const firstName = data.fullName.trim().split(/\s+/)[0];
      onSubmitSuccess(firstName, result.confirmationToken ?? "");
    } catch {
      setSubmissionError("We couldn't submit your enquiry. Please try again.");
      setSubmitFailed(true);
      setTurnstileToken(null);
      setTurnstileResetSignal((n) => n + 1);
    }
  };

  const handleToken = (token: string) => {
    setTurnstileToken(token);
    setTurnstileError(undefined);
  };

  return (
    <div className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-card-lg">
      <div className="mb-5">
        <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-wider uppercase text-slate-500">
          <ShieldCheck className="w-3.5 h-3.5 text-brand-primary" />
          PERSONAL LOAN ENQUIRY
        </p>
        <h2 className="mt-1 text-xl font-extrabold text-brand-navy tracking-tight">
          Check your eligibility
        </h2>
        <p className="mt-0.5 text-xs text-slate-500">
          Share a few details to get started.
        </p>
      </div>

      {/* State: Offline banner */}
      {isOffline && (
        <div
          role="alert"
          className="mb-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700 flex items-start gap-2"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold">You&rsquo;re offline</p>
            <p>Your details are still here. Reconnect to try again.</p>
          </div>
        </div>
      )}

      {/* State: Submission failed banner */}
      {submitFailed && !isOffline && submissionError && (
        <div
          role="alert"
          className="mb-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700 flex items-start gap-2"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold">We couldn&rsquo;t submit your enquiry.</p>
            <p>{submissionError}</p>
          </div>
        </div>
      )}

      <FormProvider {...methods}>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <Field
          label="Full name"
          error={errors.fullName?.message}
          required
          placeholder="Enter your full name"
          autoComplete="name"
          {...register("fullName")}
        />

        <MobileField error={errors.mobile?.message} />

        {turnstileError && (
          <p className="text-xs text-red-600">{turnstileError}</p>
        )}

        <div className="space-y-1.5">
          <span className="block text-xs font-semibold text-brand-navy">
            Employment type
          </span>
          <EmploymentToggle
            value={employmentType}
            onChange={(v) =>
              setValue("employmentType", v, { shouldValidate: true })
            }
          />
          {errors.employmentType?.message && (
            <p className="text-xs text-red-600">{errors.employmentType.message}</p>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <IncomeInput
            label="Net monthly income"
            value={watch("netMonthlyIncome")}
            error={errors.netMonthlyIncome?.message}
            onChange={(v) =>
              setValue("netMonthlyIncome", v, { shouldValidate: true })
            }
          />

          <CityInput
            label="City"
            value={watch("city")}
            error={errors.city?.message}
            onChange={(v) => setValue("city", v, { shouldValidate: true })}
          />
        </div>

        <ConsentCheckbox
          checked={consent}
          onChange={(v) => setValue("consent", v, { shouldValidate: true })}
          error={errors.consent?.message}
        />

        <TurnstileField
          resetSignal={turnstileResetSignal}
          onToken={handleToken}
          onError={(message) => {
            setTurnstileToken(null);
            setTurnstileError(message);
          }}
        />

        <div className="space-y-2 pt-1">
          <button
            type="submit"
            disabled={isSubmitting || isOffline || !turnstileToken}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-brand-primary hover:bg-brand-primaryHover disabled:bg-slate-100 disabled:text-slate-500 disabled:border disabled:border-slate-200 py-3 px-4 text-sm font-semibold text-brand-navy transition-colors"
          >
            {isSubmitting ? (
              <>
                Checking…
                <Loader2 className="w-4 h-4 animate-spin" />
              </>
            ) : isOffline ? (
              "Check Now"
            ) : submitFailed ? (
              <>
                Try again <ArrowRight className="w-4 h-4" />
              </>
            ) : !turnstileToken ? (
              <>
                Verify above <ArrowRight className="w-4 h-4" />
              </>
            ) : (
              <>
                Check Now <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>

          <p className="flex items-center justify-center gap-1.5 text-[11px] text-slate-500">
            <Lock className="w-3 h-3" />
            {turnstileToken
              ? "Enquiry protected by Turnstile verification."
              : "Turnstile verification is required to submit."}
          </p>
        </div>
        </form>
      </FormProvider>
    </div>
  );
};
