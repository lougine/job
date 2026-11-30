import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, X } from "lucide-react";
import "../styles/auth.css";

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID;

export default function AuthModal({
  initialMode = "login",
  resetToken = "",
  onClose,
  onAuthenticate,
  onGoogleAuthenticate,
  onForgotPassword,
  onResetPassword,
}) {
  const [mode, setMode] = useState(initialMode);
  const [role, setRole] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [busy, setBusy] = useState(false);
  const googleButton = useRef(null);
  const form = useRef(null);

  useEffect(() => {
    if (
      !GOOGLE_CLIENT_ID ||
      !googleButton.current ||
      !["login", "signup"].includes(mode)
    )
      return undefined;
    let active = true;
    const renderGoogleButton = () => {
      if (!active || !window.google?.accounts?.id || !googleButton.current)
        return;
      googleButton.current.replaceChildren();
      window.google.accounts.id.initialize({
        client_id: GOOGLE_CLIENT_ID,
        callback: async ({ credential }) => {
          if (mode === "signup" && !role) {
            setError(
              "Choose whether you are signing up as an employee or employer.",
            );
            return;
          }
          setBusy(true);
          setError("");
          try {
            const data = new FormData(form.current);
            await onGoogleAuthenticate(credential, {
              role: role || undefined,
              company: data.get("company") || "",
              mode,
            });
          } catch (failure) {
            setError(
              failure.message ||
                "Could not continue with Google. Please try again.",
            );
          } finally {
            setBusy(false);
          }
        },
      });
      window.google.accounts.id.renderButton(googleButton.current, {
        type: "standard",
        theme: "outline",
        size: "large",
        text: "continue_with",
        shape: "rectangular",
        width: Math.min(
          360,
          Math.max(250, googleButton.current.clientWidth || 320),
        ),
      });
    };

    const existingScript = document.querySelector(
      "script[data-google-identity]",
    );
    if (window.google?.accounts?.id) renderGoogleButton();
    else if (existingScript)
      existingScript.addEventListener("load", renderGoogleButton, {
        once: true,
      });
    else {
      const script = document.createElement("script");
      script.src = "https://accounts.google.com/gsi/client";
      script.async = true;
      script.defer = true;
      script.dataset.googleIdentity = "true";
      script.onload = renderGoogleButton;
      script.onerror = () =>
        setError(
          "Google sign-in could not load. Check your connection and try again.",
        );
      document.head.appendChild(script);
    }
    return () => {
      active = false;
    };
  }, [mode, role, onGoogleAuthenticate]);

  async function submit(event) {
    event.preventDefault();
    setError("");
    setSuccess("");
    const data = Object.fromEntries(new FormData(event.currentTarget));
    if (mode === "signup" && !role) {
      setError("Choose whether you are signing up as an employee or employer.");
      return;
    }
    setBusy(true);
    try {
      if (mode === "forgot") {
        await onForgotPassword(data.email);
        setSuccess(
          "If an account with that email exists, a password reset link has been sent.",
        );
      } else if (mode === "reset") {
        await onResetPassword(resetToken, data.password);
      } else {
        await onAuthenticate({ ...data, role, mode });
      }
    } catch (failure) {
      setError(failure.message || "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  function changeMode(nextMode) {
    setMode(nextMode);
    setError("");
    setSuccess("");
  }

  const authForm = mode === "login" || mode === "signup";
  const title =
    mode === "signup"
      ? "Create your account"
      : mode === "forgot"
        ? "Reset your password"
        : mode === "reset"
          ? "Choose a new password"
          : "Welcome back";

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <form
        ref={form}
        className="modal-card post-modal auth-modal"
        onSubmit={submit}
        onClick={(event) => event.stopPropagation()}
      >
        <button
          type="button"
          className="modal-close"
          aria-label="Close"
          onClick={onClose}
        >
          <X size={19} />
        </button>
        <div className="section-label">
          <span className="label-dot" /> YOUR NEXT STEP STARTS HERE
        </div>
        {authForm ? (
          <div
            className="auth-mode-toggle"
            role="tablist"
            aria-label="Account access"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === "login"}
              className={mode === "login" ? "selected" : ""}
              onClick={() => changeMode("login")}
            >
              Sign in
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === "signup"}
              className={mode === "signup" ? "selected" : ""}
              onClick={() => changeMode("signup")}
            >
              Sign up
            </button>
          </div>
        ) : (
          <button
            type="button"
            className="auth-back"
            onClick={() => changeMode("login")}
          >
            <ArrowLeft size={14} /> Back to sign in
          </button>
        )}
        <h2>{title}</h2>
        <p>
          {mode === "signup"
            ? "Join Opportune to apply, save your resume, or find your next hire. You’ll be signed in automatically."
            : mode === "forgot"
              ? "Enter the email on your account and we’ll send you a password reset link."
              : mode === "reset"
                ? "Choose a new password for your Opportune account."
                : "Sign in to continue to your Opportune account."}
        </p>

        {mode === "signup" && (
          <>
            <div
              className="account-type-toggle"
              role="group"
              aria-label="Choose account type"
            >
              <button
                type="button"
                className={role === "candidate" ? "selected" : ""}
                aria-pressed={role === "candidate"}
                onClick={() => setRole("candidate")}
              >
                Employee / job seeker
              </button>
              <button
                type="button"
                className={role === "employer" ? "selected" : ""}
                aria-pressed={role === "employer"}
                onClick={() => setRole("employer")}
              >
                Employer
              </button>
            </div>
            {role === "employer" && (
              <label className="form-label">
                Company name
                <input name="company" autoComplete="organization" required />
              </label>
            )}
          </>
        )}
        {authForm && (
          <div className="google-auth-area">
            {GOOGLE_CLIENT_ID ? (
              <div className="google-button-slot" ref={googleButton} />
            ) : (
              <button
                type="button"
                className="google-fallback"
                onClick={() =>
                  setError(
                    "Google sign-in needs a Google OAuth client ID in the app configuration.",
                  )
                }
              >
                <span className="google-g">G</span> Continue with Google
              </button>
            )}
            <div className="auth-divider">
              <span>or continue with email</span>
            </div>
          </div>
        )}

        {mode === "signup" && (
          <>
            <label className="form-label">
              Full name
              <input name="name" autoComplete="name" required />
            </label>
          </>
        )}
        {mode !== "reset" && (
          <label className="form-label">
            Email
            <input name="email" type="email" autoComplete="email" required />
          </label>
        )}
        {(mode === "signup" || mode === "login") && (
          <label className="form-label">
            Password
            <input
              name="password"
              type="password"
              minLength={8}
              autoComplete={
                mode === "signup" ? "new-password" : "current-password"
              }
              required
            />
            {mode === "signup" && (
              <small className="auth-hint">Use at least 8 characters.</small>
            )}
          </label>
        )}
        {mode === "reset" && (
          <label className="form-label">
            New password
            <input
              name="password"
              type="password"
              minLength={8}
              autoComplete="new-password"
              required
            />
            <small className="auth-hint">Use at least 8 characters.</small>
          </label>
        )}
        {mode === "login" && (
          <button
            type="button"
            className="forgot-password-link"
            onClick={() => changeMode("forgot")}
          >
            Forgot password?
          </button>
        )}
        {error && (
          <p className="auth-error" role="alert">
            {error}
          </p>
        )}
        {success && (
          <p className="auth-success" role="status">
            {success}
          </p>
        )}
        <button
          className="search-button full"
          type="submit"
          disabled={busy || (mode === "forgot" && !!success)}
        >
          {busy
            ? "Please wait…"
            : mode === "signup"
              ? "Create account"
              : mode === "forgot"
                ? "Send reset link"
                : mode === "reset"
                  ? "Save new password"
                  : "Sign in"}{" "}
          <ArrowRight size={16} />
        </button>
      </form>
    </div>
  );
}
