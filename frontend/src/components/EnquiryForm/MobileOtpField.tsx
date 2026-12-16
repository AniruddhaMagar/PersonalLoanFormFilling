import {
  type FC,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import { AlertCircle, Check, Loader2 } from "lucide-react";
import { cn } from "@/components/ui/cn";

export type OtpState =
  | "idle"
  | "sending"
  | "sent"
  | "verifying"
  | "verified"
  | "failed"
  | "expired"
  | "blocked"
  | "delivery_failed";

interface MobileOtpFieldProps {
  mobile: string;
  onMobileChange: (next: string) => void;
  onVerifiedChange: (verified: boolean) => void;
  otpStateError?: string;
}

export const MobileOtpField: FC<MobileOtpFieldProps> = ({
  mobile,
  onMobileChange,
  onVerifiedChange,
  otpStateError,
}) => {
  const [otpDigits, setOtpDigits] = useState<string[]>(Array(6).fill(""));
  const [otpState, setOtpState] = useState<OtpState>("idle");
  const [countdownSeconds, setCountdownSeconds] = useState(0);
  const [wrongAttempts, setWrongAttempts] = useState(0);

  const otpInputRefs = useRef<(HTMLInputElement | null)[]>([]);
  const mobileInputRef = useRef<HTMLInputElement | null>(null);
  const prevDigitsRef = useRef(mobile.replace(/^\+91/, "").replace(/\D/g, ""));

  const digits = mobile.replace(/^\+91/, "").replace(/\D/g, "").slice(0, 10);
  const isValidIndianMobile = /^[6-9]\d{9}$/.test(digits);

  // Reset OTP state when mobile digits change (FR-005 / AC-011)
  useEffect(() => {
    if (digits !== prevDigitsRef.current) {
      prevDigitsRef.current = digits;
      setOtpDigits(Array(6).fill(""));
      setOtpState("idle");
      setCountdownSeconds(0);
      setWrongAttempts(0);
      onVerifiedChange(false);
    }
  }, [digits, onVerifiedChange]);

  // Countdown timer for resend (30s cooldown matching mockup)
  useEffect(() => {
    if (
      (otpState === "sent" || otpState === "failed") &&
      countdownSeconds > 0
    ) {
      const timer = setTimeout(() => {
        setCountdownSeconds((s) => Math.max(0, s - 1));
      }, 1000);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [otpState, countdownSeconds]);

  const handleSendOtp = async () => {
    if (!isValidIndianMobile) return;

    onMobileChange(`+91${digits}`);
    setOtpState("sending");
    setOtpDigits(Array(6).fill(""));

    // Mock OTP send (demo: valid OTP is 123456)
    await new Promise((r) => setTimeout(r, 700));

    setOtpState("sent");
    setCountdownSeconds(30);
    setTimeout(() => otpInputRefs.current[0]?.focus(), 50);
  };

  const handleChangeNumber = () => {
    setOtpDigits(Array(6).fill(""));
    setOtpState("idle");
    setCountdownSeconds(0);
    setWrongAttempts(0);
    onVerifiedChange(false);
    onMobileChange("");
    setTimeout(() => mobileInputRef.current?.focus(), 50);
  };

  const handleVerifyOtp = async (overrideCode?: string) => {
    const code = overrideCode ?? otpDigits.join("");
    if (code.length !== 6) return;

    setOtpState("verifying");
    await new Promise((r) => setTimeout(r, 600));

    if (code === "123456") {
      setOtpState("verified");
      setWrongAttempts(0);
      onVerifiedChange(true);
    } else {
      const nextAttempts = wrongAttempts + 1;
      setWrongAttempts(nextAttempts);
      onVerifiedChange(false);
      if (nextAttempts >= 5) {
        setOtpState("blocked");
      } else {
        setOtpState("failed");
      }
    }
  };

  const handleOtpBoxChange = (index: number, rawVal: string) => {
    const clean = rawVal.replace(/\D/g, "");
    if (!clean) {
      const next = [...otpDigits];
      next[index] = "";
      setOtpDigits(next);
      return;
    }

    // Handle paste of full 6 digits
    if (clean.length > 1) {
      const pasted = clean.slice(0, 6).split("");
      const next = Array.from({ length: 6 }, (_, i) => pasted[i] ?? "");
      setOtpDigits(next);
      const focusIdx = Math.min(clean.length - 1, 5);
      otpInputRefs.current[focusIdx]?.focus();
      if (next.every((d) => d !== "")) {
        void handleVerifyOtp(next.join(""));
      }
      return;
    }

    const next = [...otpDigits];
    next[index] = clean[0];
    setOtpDigits(next);

    if (index < 5) {
      otpInputRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (
    e: KeyboardEvent<HTMLInputElement>,
    index: number
  ) => {
    if (e.key === "Backspace" && !otpDigits[index] && index > 0) {
      otpInputRefs.current[index - 1]?.focus();
    }
  };

  const countdownDisplay = `00:${String(countdownSeconds).padStart(2, "0")}`;
  const showOtpPanel =
    otpState === "sent" ||
    otpState === "verifying" ||
    otpState === "failed" ||
    otpState === "expired" ||
    otpState === "blocked";

  const isErrorPanel =
    otpState === "failed" || otpState === "expired" || otpState === "blocked";

  return (
    <div className="space-y-2" aria-live="polite">
      <label
        htmlFor="mobile-number"
        className="block text-xs font-semibold text-brand-navy"
      >
        Mobile number
      </label>

      {/* Mobile input row */}
      <div className="flex items-stretch gap-2">
        <div
          className={cn(
            "flex flex-1 items-center rounded-lg border bg-brand-surface/50 overflow-hidden focus-within:bg-white focus-within:ring-2 focus-within:ring-brand-primary/40 focus-within:border-brand-navy transition-colors",
            otpStateError ? "border-red-500" : "border-slate-300"
          )}
        >
          <span className="px-3 py-2.5 text-sm font-semibold text-brand-navy border-r border-slate-200 bg-slate-100/70 select-none">
            +91
          </span>
          <input
            ref={mobileInputRef}
            id="mobile-number"
            type="tel"
            inputMode="numeric"
            maxLength={10}
            value={digits}
            disabled={otpState === "verified" || otpState === "sending"}
            onChange={(e) => {
              const nextDigits = e.target.value.replace(/\D/g, "").slice(0, 10);
              onMobileChange(nextDigits);
            }}
            placeholder="10-digit mobile number"
            className="w-full bg-transparent px-3 py-2.5 text-sm text-brand-navy placeholder-slate-400 focus:outline-none disabled:text-slate-600"
          />
        </div>

        {otpState === "verified" ? (
          <div className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 border border-emerald-200 px-3 text-xs font-semibold text-emerald-700 shrink-0">
            <Check className="w-3.5 h-3.5" />
            Verified
          </div>
        ) : otpState === "sending" ? (
          <button
            type="button"
            disabled
            className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 text-xs font-semibold text-brand-navy shrink-0 opacity-80"
          >
            Sending…
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          </button>
        ) : otpState === "delivery_failed" ? (
          <button
            type="button"
            onClick={handleSendOtp}
            className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white hover:bg-slate-50 px-3.5 text-xs font-semibold text-brand-navy shrink-0 transition-colors"
          >
            Resend OTP
          </button>
        ) : (
          <button
            type="button"
            onClick={handleSendOtp}
            disabled={!isValidIndianMobile || showOtpPanel}
            className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white hover:bg-slate-50 px-3.5 text-xs font-semibold text-brand-navy shrink-0 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            Send OTP
          </button>
        )}
      </div>

      {/* Helper / Error under mobile row */}
      {otpStateError ? (
        <p className="text-xs text-red-600 flex items-center gap-1">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
          {otpStateError}
        </p>
      ) : otpState === "idle" ? (
        <p className="text-[11px] text-slate-500">
          We&rsquo;ll send a verification code by SMS.
        </p>
      ) : otpState === "sending" ? (
        <p className="text-[11px] text-slate-500">
          Sending your verification code by SMS.
        </p>
      ) : otpState === "delivery_failed" ? (
        <p className="text-xs text-red-600 flex items-center gap-1">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
          We couldn&rsquo;t send the OTP. Please try again.
        </p>
      ) : otpState === "verified" ? (
        <button
          type="button"
          onClick={handleChangeNumber}
          className="text-xs font-semibold text-brand-navy underline underline-offset-2 hover:text-brand-primary"
        >
          Change number
        </button>
      ) : null}

      {/* Boxed 6-digit OTP Panel (states 02–06) */}
      {showOtpPanel && (
        <div
          className={cn(
            "rounded-xl border p-3.5 space-y-3",
            isErrorPanel
              ? "border-red-200 bg-red-50/70"
              : "border-slate-200 bg-brand-surface"
          )}
        >
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-xs font-bold text-brand-navy">
                Enter 6-digit OTP
              </p>
              <p className="text-[11px] text-slate-500 mt-0.5">
                SMS sent to {maskMobileDigits(digits)}. (Demo OTP: 123456)
              </p>
            </div>
            <button
              type="button"
              onClick={handleChangeNumber}
              className="text-xs font-semibold text-brand-navy underline underline-offset-2 hover:text-brand-primary shrink-0"
            >
              Change number
            </button>
          </div>

          <div className="grid grid-cols-6 gap-2">
            {otpDigits.map((digit, i) => (
              <input
                key={i}
                ref={(el) => {
                  otpInputRefs.current[i] = el;
                }}
                type="text"
                inputMode="numeric"
                autoComplete={i === 0 ? "one-time-code" : "off"}
                maxLength={6}
                aria-label={`OTP digit ${i + 1}`}
                value={digit}
                disabled={otpState === "verifying" || otpState === "blocked"}
                onChange={(e) => handleOtpBoxChange(i, e.target.value)}
                onKeyDown={(e) => handleOtpKeyDown(e, i)}
                className={cn(
                  "h-10 w-full rounded-lg border bg-white text-center text-sm font-bold text-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-primary/40 focus:border-brand-navy",
                  isErrorPanel ? "border-red-300" : "border-slate-300"
                )}
              />
            ))}
          </div>

          {otpState === "failed" && (
            <p className="text-xs text-red-600 flex items-center gap-1.5">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              The OTP you entered is incorrect. Try again.
            </p>
          )}
          {otpState === "expired" && (
            <p className="text-xs text-red-600 flex items-center gap-1.5">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              This OTP has expired. Request a new code.
            </p>
          )}
          {otpState === "blocked" && (
            <p className="text-xs text-red-600 flex items-center gap-1.5">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              Too many attempts. Wait before requesting a new code.
            </p>
          )}

          {otpState === "expired" ? (
            <button
              type="button"
              onClick={handleSendOtp}
              className="w-full rounded-lg bg-brand-primary hover:bg-brand-primaryHover py-2 text-xs font-semibold text-brand-navy transition-colors"
            >
              Request new OTP
            </button>
          ) : otpState !== "blocked" ? (
            <div className="flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => void handleVerifyOtp()}
                disabled={
                  otpState === "verifying" || otpDigits.join("").length !== 6
                }
                className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-brand-primary hover:bg-brand-primaryHover px-4 py-2 text-xs font-semibold text-brand-navy disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
              >
                {otpState === "verifying" ? (
                  <>
                    Verifying…
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  </>
                ) : (
                  "Verify OTP"
                )}
              </button>

              {countdownSeconds > 0 ? (
                <span className="text-xs text-slate-500">
                  Resend in {countdownDisplay}
                </span>
              ) : (
                <button
                  type="button"
                  onClick={handleSendOtp}
                  className="text-xs font-semibold text-brand-navy underline underline-offset-2 hover:text-brand-primary"
                >
                  Resend OTP
                </button>
              )}
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
};

function maskMobileDigits(digits: string): string {
  if (digits.length !== 10) return `+91 ${digits}`;
  return `+91 ${digits.slice(0, 2)}••• ••${digits.slice(7)}`;
}
