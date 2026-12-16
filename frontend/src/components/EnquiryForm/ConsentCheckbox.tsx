import { type FC } from "react";
import { clientConfig } from "@/shared/config";

interface ConsentCheckboxProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  error?: string;
}

export const ConsentCheckbox: FC<ConsentCheckboxProps> = ({
  checked,
  onChange,
  error,
}) => {
  const policyUrl = clientConfig.privacyPolicyUrl;
  const termsUrl = clientConfig.termsUrl;

  return (
    <div className="space-y-1">
      <div className="flex gap-2.5 items-start">
        <input
          type="checkbox"
          id="consent"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          className="mt-0.5 h-4 w-4 rounded border-slate-300 text-brand-primary focus:ring-brand-primary cursor-pointer accent-[#C59B47]"
        />
        <label
          htmlFor="consent"
          className="text-xs leading-relaxed text-slate-600 cursor-pointer select-text"
        >
          I agree to be contacted by Dynamic Financial Services by call, SMS,
          WhatsApp and email, and accept the{" "}
          <a
            href={policyUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-brand-navy underline underline-offset-2 hover:text-brand-primary"
          >
            Privacy Policy
          </a>{" "}
          and{" "}
          <a
            href={termsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-brand-navy underline underline-offset-2 hover:text-brand-primary"
          >
            Terms
          </a>
          .
        </label>
      </div>
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
};
