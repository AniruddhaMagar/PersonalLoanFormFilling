import { useEffect, useState, type FC } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  AlertCircle,
  ArrowRight,
  Loader2,
  Lock,
  ShieldCheck,
} from "lucide-react";
import { loanFormSchema, type LoanFormValues } from "@/shared/validation";
import { Field } from "@/components/ui/Field";
import { EmploymentToggle } from "./EmploymentToggle";
import { MobileOtpField } from "./MobileOtpField";
import { ConsentCheckbox } from "./ConsentCheckbox";
import { IncomeInput } from "./IncomeInput";
import { CityInput } from "./CityInput";

interface EnquiryFormProps {
  onSubmitSuccess: (firstName: string) => void;
}

export const EnquiryForm: FC<EnquiryFormProps> = ({ onSubmitSuccess }) => {
  const [isOtpVerified, setIsOtpVerified] = useState(false);
  const [otpRequiredError, setOtpRequiredError] = useState<string | undefined>();
  const [submitFailed, setSubmitFailed] = useState(false);
  const [isOffline, setIsOffline] = useState(
    typeof navigator !== "undefined" ? !navigator.onLine : false
  );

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

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<LoanFormValues>({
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

  const employmentType = watch("employmentType");
  const consent = watch("consent");
  const mobile = watch("mobile");

  const onSubmit = async (data: LoanFormValues) => {
    if (isOffline) return;

    if (!isOtpVerified) {
      setOtpRequiredError("Please verify your mobile number with OTP.");
      return;
    }

    setOtpRequiredError(undefined);
    setSubmitFailed(false);

    try {
      await new Promise((r) => setTimeout(r, 800));
      const firstName = data.fullName.trim().split(/\s+/)[0];
      onSubmitSuccess(firstName);
    } catch {
      setSubmitFailed(true);
    }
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

      {/* State 12: Offline banner */}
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

      {/* State 11: Couldn't submit banner */}
      {submitFailed && !isOffline && (
        <div
          role="alert"
          className="mb-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700 flex items-start gap-2"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold">We couldn&rsquo;t submit your enquiry.</p>
            <p>Your details are still here. Please try again.</p>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <Field
          label="Full name"
          error={errors.fullName?.message}
          required
          placeholder="Enter your full name"
          autoComplete="name"
          {...register("fullName")}
        />

        <MobileOtpField
          mobile={mobile}
          onMobileChange={(next) => {
            setValue("mobile", next, { shouldValidate: false });
            setOtpRequiredError(undefined);
          }}
          onVerifiedChange={(verified) => {
            setIsOtpVerified(verified);
            if (verified) setOtpRequiredError(undefined);
          }}
          otpStateError={errors.mobile?.message ?? otpRequiredError}
        />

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

        <div className="space-y-2 pt-1">
          <button
            type="submit"
            disabled={isSubmitting || isOffline}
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
            ) : (
              <>
                Check Now <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>

          <p className="flex items-center justify-center gap-1.5 text-[11px] text-slate-500">
            <Lock className="w-3 h-3" />
            {isOtpVerified
              ? "Mobile number verified."
              : "Mobile verification is required to submit."}
          </p>
        </div>
      </form>
    </div>
  );
};
