/**
 * Cloudflare Turnstile field for the enquiry form.
 *
 * Renders the Turnstile widget (Managed mode) using VITE_TURNSTILE_SITE_KEY,
 * handles script load failures with a retry path, handles token generation,
 * expiry, errors and timeouts, and supports resetting the widget.
 */

import { useEffect, useRef, useState, type FC } from "react";

export type TurnstileStatus =
  | "idle"
  | "ready"
  | "success"
  | "expired"
  | "error"
  | "script_error";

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

const SCRIPT_SRC = "https://challenges.cloudflare.com/turnstile/v0/api.js";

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
  const [scriptRetryCount, setScriptRetryCount] = useState(0);

  // Load the Turnstile API script with real load/error listeners and retry support.
  useEffect(() => {
    if (!siteKey) {
      setStatus("error");
      setError("Verification is not configured.");
      return undefined;
    }
    if (window.turnstile) {
      setStatus("ready");
      return undefined;
    }

    let script = document.querySelector<HTMLScriptElement>(
      `script[src^="${SCRIPT_SRC}"]`
    );

    // If retrying after a failed load, replace the failed script element.
    if (scriptRetryCount > 0 && script) {
      script.remove();
      script = null;
    }

    if (!script) {
      script = document.createElement("script");
      script.src =
        scriptRetryCount > 0
          ? `${SCRIPT_SRC}?retry=${scriptRetryCount}`
          : SCRIPT_SRC;
      script.async = true;
      script.defer = true;
      document.head.appendChild(script);
    }

    const handleLoad = () => {
      if (window.turnstile) {
        setError(null);
        setStatus("ready");
      } else {
        const msg = "Verification widget failed to initialize. Please retry.";
        setStatus("script_error");
        setError(msg);
        onErrorRef.current?.(msg);
      }
    };

    const handleError = () => {
      const msg = "Couldn't load verification widget. Please retry.";
      setStatus("script_error");
      setError(msg);
      onErrorRef.current?.(msg);
    };

    script.addEventListener("load", handleLoad);
    script.addEventListener("error", handleError);

    return () => {
      script?.removeEventListener("load", handleLoad);
      script?.removeEventListener("error", handleError);
    };
  }, [siteKey, scriptRetryCount]);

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

  const handleRetryScript = () => {
    setError(null);
    setStatus("idle");
    setScriptRetryCount((n) => n + 1);
  };

  return (
    <div className="space-y-1.5">
      <div ref={widgetRef} className="min-h-[65px]" />
      {status === "script_error" && error && (
        <div role="alert" aria-live="polite" className="flex items-center justify-between gap-2 text-xs text-red-600">
          <span>{error}</span>
          <button
            type="button"
            onClick={handleRetryScript}
            className="font-semibold text-brand-navy underline underline-offset-2 hover:text-brand-primary shrink-0"
          >
            Retry
          </button>
        </div>
      )}
      {(status === "expired" || status === "error") && error && (
        <p role="alert" aria-live="polite" className="text-xs text-red-600">
          {error}
        </p>
      )}
    </div>
  );
};
