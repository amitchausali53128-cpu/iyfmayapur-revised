import { useEffect, useRef, useState } from "react";
import { LoaderCircle } from "lucide-react";

const GSI_SCRIPT_SRC = "https://accounts.google.com/gsi/client";

let gsiScriptPromise = null;

function loadGoogleIdentityScript() {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("Window is not available."));
  }

  if (window.google?.accounts?.id) {
    return Promise.resolve(window.google);
  }

  if (gsiScriptPromise) {
    return gsiScriptPromise;
  }

  gsiScriptPromise = new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[src="${GSI_SCRIPT_SRC}"]`);
    if (existing) {
      existing.addEventListener("load", () => resolve(window.google));
      existing.addEventListener("error", () =>
        reject(new Error("Failed to load Google Sign-In script."))
      );
      return;
    }

    const script = document.createElement("script");
    script.src = GSI_SCRIPT_SRC;
    script.async = true;
    script.defer = true;
    script.onload = () => resolve(window.google);
    script.onerror = () => {
      gsiScriptPromise = null;
      reject(new Error("Failed to load Google Sign-In script."));
    };
    document.head.appendChild(script);
  });

  return gsiScriptPromise;
}

export default function GoogleSignInButton({
  apiUrl,
  disabled = false,
  onSuccess,
  onError,
}) {
  const containerRef = useRef(null);
  const onSuccessRef = useRef(onSuccess);
  const onErrorRef = useRef(onError);

  const [clientId, setClientId] = useState(
    () => (import.meta.env.VITE_GOOGLE_CLIENT_ID || "").trim()
  );
  const [checkingConfig, setCheckingConfig] = useState(
    () => !(import.meta.env.VITE_GOOGLE_CLIENT_ID || "").trim()
  );
  const [gisReady, setGisReady] = useState(false);
  const [verifying, setVerifying] = useState(false);

  useEffect(() => {
    onSuccessRef.current = onSuccess;
    onErrorRef.current = onError;
  }, [onSuccess, onError]);

  useEffect(() => {
    if (clientId) {
      setCheckingConfig(false);
      return;
    }

    let active = true;
    fetch(`${apiUrl}/api/user/google/config`, {
      headers: { "x-skip-loader": "true" },
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active) return;
        if (data?.clientId) {
          setClientId(String(data.clientId).trim());
        }
      })
      .catch(() => {
        // Ignore if backend is unreachable; fallback notice handles it
      })
      .finally(() => {
        if (active) setCheckingConfig(false);
      });

    return () => {
      active = false;
    };
  }, [apiUrl, clientId]);

  useEffect(() => {
    if (!clientId || !containerRef.current) return;

    let active = true;

    loadGoogleIdentityScript()
      .then((google) => {
        if (!active || !google?.accounts?.id || !containerRef.current) return;

        google.accounts.id.initialize({
          client_id: clientId,
          callback: async (response) => {
            if (!response?.credential) {
              onErrorRef.current?.("Google sign-in did not return a credential.");
              return;
            }

            try {
              setVerifying(true);
              const apiResponse = await fetch(`${apiUrl}/api/user/google`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ credential: response.credential }),
              });

              const data = await apiResponse.json().catch(() => ({}));
              if (!apiResponse.ok) {
                throw new Error(
                  data.message || "Google sign-in failed. Please try again."
                );
              }

              onSuccessRef.current?.(data);
            } catch (err) {
              onErrorRef.current?.(
                err.message || "Unable to complete Google sign-in."
              );
            } finally {
              if (active) setVerifying(false);
            }
          },
        });

        containerRef.current.innerHTML = "";
        const containerWidth = containerRef.current.offsetWidth || 320;
        google.accounts.id.renderButton(containerRef.current, {
          type: "standard",
          theme: "outline",
          size: "large",
          text: "continue_with",
          shape: "pill",
          logo_alignment: "left",
          width: Math.max(240, Math.min(400, containerWidth)),
        });

        setGisReady(true);
      })
      .catch((err) => {
        if (!active) return;
        setGisReady(false);
        onErrorRef.current?.(err.message);
      });

    return () => {
      active = false;
    };
  }, [apiUrl, clientId]);

  if (checkingConfig) {
    return (
      <div className="flex h-11 items-center justify-center gap-2 rounded-full border border-[#123047]/15 bg-white/70 text-xs font-medium text-[#123047]/65">
        <LoaderCircle size={15} className="animate-spin text-orange-500" />
        Loading Google Sign-In...
      </div>
    );
  }

  if (!clientId) {
    return (
      <button
        type="button"
        disabled={disabled}
        onClick={() =>
          onErrorRef.current?.(
            "Google Sign-In requires GOOGLE_CLIENT_ID in Sadhna-Backend/.env (or VITE_GOOGLE_CLIENT_ID in frontend .env)."
          )
        }
        className="inline-flex w-full items-center justify-center gap-2.5 rounded-full border border-[#123047]/15 bg-white/85 px-6 py-3 text-sm font-semibold text-[#123047] shadow-xs transition hover:bg-white"
      >
        <GoogleLogo />
        Continue with Google
      </button>
    );
  }

  return (
    <div className="relative flex flex-col items-center">
      <div
        ref={containerRef}
        className={`flex min-h-[44px] w-full items-center justify-center ${
          disabled || verifying ? "pointer-events-none opacity-60" : ""
        }`}
      />
      {!gisReady && (
        <div className="flex h-11 w-full items-center justify-center gap-2 rounded-full border border-[#123047]/15 bg-white/80 text-xs font-medium text-[#123047]/65">
          <LoaderCircle size={15} className="animate-spin text-orange-500" />
          Preparing Google Sign-In...
        </div>
      )}
      {verifying && (
        <div className="mt-2 flex items-center gap-2 text-xs font-medium text-[#123047]/75">
          <LoaderCircle size={14} className="animate-spin text-orange-500" />
          Signing you in with Google...
        </div>
      )}
    </div>
  );
}

function GoogleLogo() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" aria-hidden="true">
      <path
        fill="#EA4335"
        d="M12 10.2v3.9h5.4c-.2 1.3-1.5 3.9-5.4 3.9-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.7 3.5 14.6 2.6 12 2.6 6.8 2.6 2.6 6.8 2.6 12s4.2 9.4 9.4 9.4c5.4 0 9-3.8 9-9.1 0-.6-.1-1.1-.2-1.6H12z"
      />
      <path
        fill="#34A853"
        d="M3.6 7.5l3.2 2.3C7.7 7.7 9.7 6 12 6c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.7 3.5 14.6 2.6 12 2.6c-3.7 0-6.9 2.1-8.4 4.9z"
      />
      <path
        fill="#FBBC05"
        d="M12 21.4c2.5 0 4.6-.8 6.2-2.3l-2.9-2.4c-.8.5-1.9.9-3.3.9-2.5 0-4.7-1.7-5.5-4l-3.2 2.5c1.5 3.1 4.7 5.3 8.7 5.3z"
      />
      <path
        fill="#4285F4"
        d="M21 12.3c0-.6-.1-1.1-.2-1.6H12v3.9h5.4c-.3 1.2-1 2.2-2 2.9l2.9 2.4c1.7-1.6 2.7-3.9 2.7-7.6z"
      />
    </svg>
  );
}
