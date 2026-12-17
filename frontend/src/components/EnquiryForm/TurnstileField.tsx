/**
 * Cloudflare Turnstile field for the enquiry form.
 *
 * Renders the Turnstile widget (Managed mode) using VITE_TURNSTILE_SITE_KEY,
 * handles successful token generation, expiry, errors and timeouts, and
 * supports resetting the widget. The secret key is never touched here —
 * verification happens exclusively on the backend.
 *
 * The widget is rendered inside a plain container so it inherits the form's
 * existing spacing and requires no visual redesign.
 */

import { useEffect, useRef, useState, type FC } from "react";

export type TurnstileStatus = "idle" | "ready" | "success" | "expired" | "error";

interface TurnstileApi {
  render: (
    container: HTMLElement,
    options: {
      sitekey: string;
      theme?: "light" | "dark" | "auto";
      size?: "normal" | "compact" | "flexible";
      callback?: (token: string) => void;
      "expired-callback"?: () => void;
      "error-callback"?: () => void;
      "timeout-callback"?: () => void;
    }
  ) => string;
  reset: (widgetId: string) => void;
  remove?: (widgetId: string) => void;
}

declare global {
  interface Window {
    turnstile?: TurnstileApi;
    turnstileOnload?: () => void;
  }
}

interface TurnstileFieldProps {
  /** Optional site key override; falls back to VITE_TURNSTILE_SITE_KEY. */
  siteKey?: string;
  /** Increment to reset the widget (e.g., after a failed submit). */
  resetSignal?: number;
  /** Fired with the Turnstile token when verification succeeds. */
  onToken?: (token: string) => void;
  /** Fired when the token expires or verification fails. */
  onError?: (message: string) => void;
}

export const TurnstileField: FC<TurnstileFieldProps> = ({
  siteKey: propSiteKey,
  resetSignal = 0,
  onToken,
  onError,
}) => {
  const siteKey = propSiteKey || import.meta.env.VITE_TURNSTILE_SITE_KEY;
  const widgetRef = useRef<HTMLDivElement | null>(null);
  const widgetIdRef = useRef<string | null>(null);
  const onTokenRef = useRef(onToken);
  const onErrorRef = useRef(onError);
  onTokenRef.current = onToken;
  onErrorRef.current = onError;

  const [status, setStatus] = useState<TurnstileStatus>("idle");
  const [error, setError] = useState<string | null>(null);

  // Load the Turnstile API script once.
  useEffect(() => {
    if (!siteKey) {
      setStatus("error");
      setError("Verification is not configured.");
      return;
    }
    if (window.turnstile) {
      setStatus("ready");
      return;
    }

    const existing = document.querySelector<HTMLScriptElement>(
      'script[src^="https://challenges.cloudflare.com/turnstile/v0/api.js"]'
    );
    window.turnstileOnload = () => {
      setStatus("ready");
    };

    if (!existing) {
      const script = document.createElement("script");
      script.src =
        "https://challenges.cloudflare.com/turnstile/v0/api.js?onload=turnstileOnload";
      script.async = true;
      script.defer = true;
      document.head.appendChild(script);
    }

    return () => {
      delete window.turnstileOnload;
    };
  }, [siteKey]);

  // Render Managed-mode widget into the container when ready.
  useEffect(() => {
    if (
      status !== "ready" ||
      !siteKey ||
      !widgetRef.current ||
      !window.turnstile ||
      widgetIdRef.current !== null
    ) {
      return undefined;
    }

    widgetIdRef.current = window.turnstile.render(widgetRef.current, {
      sitekey: siteKey,
      theme: "light",
      size: "flexible",
      callback: (t: string) => {
        setStatus("success");
        setError(null);
        onTokenRef.current?.(t);
      },
      "expired-callback": () => {
        setStatus("expired");
        const msg = "Verification expired. Please verify again.";
        setError(msg);
        onErrorRef.current?.(msg);
      },
      "timeout-callback": () => {
        setStatus("expired");
        const msg = "Verification timed out. Please try again.";
        setError(msg);
        onErrorRef.current?.(msg);
      },
      "error-callback": () => {
        setStatus("error");
        const msg = "Verification failed. Please try again.";
        setError(msg);
        onErrorRef.current?.(msg);
      },
    });
  }, [status, siteKey]);

  // Remove widget only on component unmount.
  useEffect(() => {
    return () => {
      if (widgetIdRef.current !== null && window.turnstile?.remove) {
        try {
          window.turnstile.remove(widgetIdRef.current);
        } catch {
          // Ignore cleanup errors
        }
        widgetIdRef.current = null;
      }
    };
  }, []);

  // Reset widget when requested by parent (e.g. after submit failure).
  useEffect(() => {
    if (resetSignal > 0 && widgetIdRef.current !== null && window.turnstile) {
      try {
        window.turnstile.reset(widgetIdRef.current);
        setStatus("ready");
        setError(null);
      } catch {
        // Ignore reset errors
      }
    }
  }, [resetSignal]);

  return (
    <div className="space-y-1.5">
      <div ref={widgetRef} className="min-h-[65px]" />
      {(status === "expired" || status === "error") && error && (
        <p role="alert" aria-live="polite" className="text-xs text-red-600">
          {error}
        </p>
      )}
    </div>
  );
};
