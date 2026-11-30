import { useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  LockKeyhole,
  UserRound,
  X,
} from "lucide-react";
import "../styles/account.css";

export default function AccountModal({
  initialMode = "settings",
  profile,
  onClose,
  onSaveDetails,
  onChangePassword,
  onChangeRole,
}) {
  const [mode, setMode] = useState(initialMode);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [accountType, setAccountType] = useState(profile.role);
  const [details, setDetails] = useState({
    name: profile.name || "",
    company: profile.company || "",
    headline: profile.title || "",
    location: profile.location || "",
    education: profile.school || "",
    skills: Array.isArray(profile.skills)
      ? profile.skills.join(", ")
      : profile.skills || "",
  });

  async function submitDetails(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      await onSaveDetails({
        ...details,
        skills: details.skills
          .split(",")
          .map((skill) => skill.trim())
          .filter(Boolean),
      });
      onClose();
    } catch (failure) {
      setError(failure.message || "Could not save your profile.");
    } finally {
      setBusy(false);
    }
  }

  async function submitPassword(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const currentPassword = form.get("currentPassword");
    const newPassword = form.get("newPassword");
    if (newPassword !== form.get("confirmPassword")) {
      setError("The new passwords do not match.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      await onChangePassword({ currentPassword, newPassword });
      onClose();
    } catch (failure) {
      setError(failure.message || "Could not change your password.");
    } finally {
      setBusy(false);
    }
  }

  async function toggleAccountType() {
    const nextType = accountType === "employer" ? "candidate" : "employer";
    setAccountType(nextType);
    setError("");

    setBusy(true);
    try {
      await onChangeRole(nextType, "");
      onClose();
    } catch (failure) {
      setAccountType(profile.role);
      setError(failure.message || "Could not change your account type.");
    } finally {
      setBusy(false);
    }
  }

  const update = (key) => (event) =>
    setDetails((current) => ({ ...current, [key]: event.target.value }));

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <section
        className="modal-card account-modal"
        onClick={(event) => event.stopPropagation()}
        aria-labelledby="account-modal-title"
      >
        <button
          type="button"
          className="modal-close"
          aria-label="Close"
          onClick={onClose}
        >
          <X size={19} />
        </button>
        {mode !== "settings" && (
          <button
            type="button"
            className="auth-back"
            onClick={() => {
              setMode("settings");
              setError("");
            }}
          >
            <ArrowLeft size={14} /> Account settings
          </button>
        )}
        <h2 id="account-modal-title">
          {mode === "settings"
            ? "Settings"
            : mode === "details"
              ? "Edit your details"
              : "Change password"}
        </h2>
        {mode === "settings" && (
          <>
            <p>Manage your profile and account access.</p>
            <div className="account-summary">
              <b>{profile.name}</b>
              <span>{profile.email}</span>
              <small>
                {profile.role === "employer"
                  ? "Hiring recruiter"
                  : "Job seeker"}
              </small>
            </div>
            <div className="account-role-control">
              <span>
                <b>Account type</b>
                <small>
                  {accountType === "employer"
                    ? "Employer account"
                    : "Employee / job seeker account"}
                </small>
              </span>
              <button
                type="button"
                className={`role-switch ${accountType === "employer" ? "is-employer" : ""}`}
                role="switch"
                aria-checked={accountType === "employer"}
                aria-label="Switch between employee and employer account"
                disabled={busy}
                onClick={toggleAccountType}
              >
                <span />
              </button>
            </div>
            {error && (
              <p className="auth-error" role="alert">
                {error}
              </p>
            )}
            <button
              type="button"
              className="account-setting-link"
              onClick={() => {
                setMode("details");
                setError("");
              }}
            >
              <UserRound size={17} />
              <span>
                <b>Edit profile details</b>
                <small>Update your name, education, skills, and more</small>
              </span>
              <ArrowRight size={16} />
            </button>
            <button
              type="button"
              className="account-setting-link"
              onClick={() => {
                setMode("password");
                setError("");
              }}
            >
              <LockKeyhole size={17} />
              <span>
                <b>Change password</b>
                <small>Update the password for your account</small>
              </span>
              <ArrowRight size={16} />
            </button>
          </>
        )}
        {mode === "details" && (
          <form onSubmit={submitDetails}>
            <label className="form-label">
              Full name
              <input
                name="name"
                autoComplete="name"
                value={details.name}
                onChange={update("name")}
                required
              />
            </label>
            <label className="form-label">
              Email
              <input value={profile.email || ""} disabled readOnly />
              <small className="auth-hint">
                Contact support if you need to change your email address.
              </small>
            </label>
            {profile.role === "employer" && (
              <label className="form-label">
                <span className="account-field-label">
                  <Building2 size={14} /> Company
                </span>
                <input
                  name="company"
                  autoComplete="organization"
                  value={details.company}
                  onChange={update("company")}
                  required
                />
              </label>
            )}
            <label className="form-label">
              Location
              <input
                name="location"
                value={details.location}
                onChange={update("location")}
              />
            </label>
            {profile.role === "candidate" && (
              <>
                <label className="form-label">
                  Education
                  <input
                    name="education"
                    value={details.education}
                    onChange={update("education")}
                  />
                </label>
                <label className="form-label">
                  Skills{" "}
                  <small className="auth-hint">
                    Separate skills with commas.
                  </small>
                  <textarea
                    rows="3"
                    name="skills"
                    value={details.skills}
                    onChange={update("skills")}
                  />
                </label>
              </>
            )}
            {error && (
              <p className="auth-error" role="alert">
                {error}
              </p>
            )}
            <button
              className="search-button full"
              type="submit"
              disabled={busy}
            >
              {busy ? "Saving…" : "Save details"} <ArrowRight size={16} />
            </button>
          </form>
        )}
        {mode === "password" && (
          <form onSubmit={submitPassword}>
            <p>Use your current password to choose a new one.</p>
            <label className="form-label">
              Current password
              <input
                name="currentPassword"
                type="password"
                autoComplete="current-password"
                required
              />
            </label>
            <label className="form-label">
              New password
              <input
                name="newPassword"
                type="password"
                autoComplete="new-password"
                minLength={8}
                required
              />
              <small className="auth-hint">Use at least 8 characters.</small>
            </label>
            <label className="form-label">
              Confirm new password
              <input
                name="confirmPassword"
                type="password"
                autoComplete="new-password"
                minLength={8}
                required
              />
            </label>
            {error && (
              <p className="auth-error" role="alert">
                {error}
              </p>
            )}
            <button
              className="search-button full"
              type="submit"
              disabled={busy}
            >
              {busy ? "Updating…" : "Update password"} <ArrowRight size={16} />
            </button>
          </form>
        )}
      </section>
    </div>
  );
}
