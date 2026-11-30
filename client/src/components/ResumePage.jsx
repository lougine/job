import { useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  CircleCheck,
  Download,
  FileText,
  PanelTop,
  Plus,
  Save,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import {
  formatExperienceEntries,
  getExperienceEntries,
} from "../utils/resume.js";

const steps = ["Your details", "Education", "Experience & skills", "Preview"];

export default function ResumePage({
  resume,
  change,
  pdf,
  onSignIn,
  signedIn,
  onSaveResume,
  resumeSaved,
  canSaveResume,
}) {
  const currentYear = new Date().getFullYear();
  const graduationYears = Array.from({ length: 81 }, (_, index) =>
    String(currentYear + 5 - index),
  );
  const experienceEntries = getExperienceEntries(resume);
  const [step, setStep] = useState(resumeSaved ? 3 : 0);
  const [template, setTemplate] = useState("Classic");
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  async function saveResume() {
    setSaving(true);
    setSaveError("");
    try {
      await onSaveResume();
    } catch (error) {
      setSaveError(error.message || "Could not save your resume.");
    } finally {
      setSaving(false);
    }
  }
  const fields = (items) =>
    items.map(([key, label, multiline]) => (
      <label className="form-label" key={key}>
        {label}
        {multiline ? (
          <textarea
            rows="3"
            value={resume[key] || ""}
            onChange={(event) => change(key, event.target.value)}
          />
        ) : (
          <input
            value={resume[key] || ""}
            onChange={(event) => change(key, event.target.value)}
          />
        )}
      </label>
    ));
  const updateExperienceEntries = (entries) => {
    change("experiences", entries);
    if (resume.experience) change("experience", "");
  };
  const addExperience = (type) => {
    updateExperienceEntries([
      ...experienceEntries,
      {
        type,
        position: "",
        company: "",
        description: "",
        startYear: "",
        endYear: "",
      },
    ]);
  };
  const updateExperience = (index, key, value) => {
    updateExperienceEntries(
      experienceEntries.map((entry, entryIndex) =>
        entryIndex === index ? { ...entry, [key]: value } : entry,
      ),
    );
  };

  return (
    <>
      <section className="page-heading">
        <div>
          <h1>
            Build a resume <span>that’s yours</span>
          </h1>
          <p className="subheading">
            A few guided steps turn your experience into a polished resume.
          </p>
        </div>
      </section>
      <div className="resume-wizard card-panel">
        <div className="resume-steps" aria-label="Resume progress">
          {steps.map((label, index) => (
            <div
              key={label}
              className={
                index === step ? "current" : index < step ? "complete" : ""
              }
            >
              <span>
                {index < step ? <CircleCheck size={15} /> : index + 1}
              </span>
              {label}
            </div>
          ))}
        </div>
        {step < 3 ? (
          <div className="resume-step-content">
            {step === 0 && (
              <>
                {fields([
                  ["name", "Full name"],
                  ["email", "Email"],
                  ["phone", "Phone"],
                  ["location", "City / location"],
                  ["summary", "A short introduction", true],
                ])}
              </>
            )}
            {step === 1 && (
              <>
                <div className="form-row education-fields">
                  {fields([["education", "Education and degree", true]])}
                  <label className="form-label">
                    Graduation year
                    <select
                      value={resume.graduationYear || ""}
                      onChange={(event) =>
                        change("graduationYear", event.target.value)
                      }
                    >
                      <option value="">Select year</option>
                      {graduationYears.map((year) => (
                        <option key={year} value={year}>
                          {year}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
                <p className="wizard-hint">
                  Add your degree and school, then choose your graduation year.
                </p>
              </>
            )}
            {step === 2 && (
              <>
                <h3 className="experience-section-title">
                  Jobs and internships
                </h3>
                {experienceEntries.map((entry, index) => (
                  <section className="experience-entry" key={index}>
                    <div className="experience-entry-heading">
                      <strong>{entry.type || "Experience"}</strong>
                      <button
                        className="experience-remove"
                        type="button"
                        aria-label={`Remove ${entry.type || "experience"}`}
                        onClick={() =>
                          updateExperienceEntries(
                            experienceEntries.filter(
                              (_, entryIndex) => entryIndex !== index,
                            ),
                          )
                        }
                      >
                        <Trash2 size={15} /> Remove
                      </button>
                    </div>
                    <label className="form-label">
                      Experience type
                      <select
                        value={entry.type || "Job"}
                        onChange={(event) =>
                          updateExperience(index, "type", event.target.value)
                        }
                      >
                        <option>Job</option>
                        <option>Internship</option>
                      </select>
                    </label>
                    {[
                      ["position", "Job or internship title"],
                      ["company", "Place / company"],
                    ].map(([key, label]) => (
                      <label className="form-label" key={key}>
                        {label}
                        <input
                          value={entry[key] || ""}
                          onChange={(event) =>
                            updateExperience(index, key, event.target.value)
                          }
                        />
                      </label>
                    ))}
                    <div className="experience-year-fields">
                      {["startYear", "endYear"].map((key) => (
                        <label className="form-label" key={key}>
                          {key === "startYear" ? "Start year" : "End year"}
                          <select
                            value={entry[key] || ""}
                            onChange={(event) =>
                              updateExperience(index, key, event.target.value)
                            }
                          >
                            <option value="">Select year</option>
                            {key === "endYear" && (
                              <option value="Present">Present</option>
                            )}
                            {graduationYears.map((year) => (
                              <option key={year} value={year}>
                                {year}
                              </option>
                            ))}
                          </select>
                        </label>
                      ))}
                    </div>
                    <label className="form-label">
                      What did you work on?
                      <textarea
                        rows="3"
                        value={entry.description || ""}
                        onChange={(event) =>
                          updateExperience(
                            index,
                            "description",
                            event.target.value,
                          )
                        }
                      />
                    </label>
                  </section>
                ))}
                <div className="experience-add-actions">
                  <button
                    className="subtle-action"
                    type="button"
                    onClick={() => addExperience("Job")}
                  >
                    <Plus size={15} /> Add another experience
                  </button>
                </div>
                <label className="form-label">
                  Skills (separate with commas)
                  <textarea
                    rows="3"
                    value={resume.skills || ""}
                    onChange={(event) => change("skills", event.target.value)}
                  />
                </label>
                <p className="wizard-hint">
                  Add roles you have held. You can include school projects and
                  volunteer work in the description.
                </p>
              </>
            )}
            <div className="wizard-actions">
              {step > 0 && (
                <button
                  className="subtle-action"
                  onClick={() => setStep(step - 1)}
                >
                  <ArrowLeft size={15} /> Back
                </button>
              )}
              <button
                className="search-button"
                onClick={() => setStep(step + 1)}
              >
                Continue <ArrowRight size={15} />
              </button>
            </div>
          </div>
        ) : (
          <div className="resume-review">
            <div>
              <div className="template-row">
                <span>Choose a look</span>
                <div className="template-options">
                  {["Classic", "Modern", "Simple"].map((name) => (
                    <button
                      key={name}
                      className={`template-option ${template === name ? "selected" : ""}`}
                      onClick={() => setTemplate(name)}
                    >
                      <span
                        className={`template-preview preview-${name.toLowerCase()}`}
                      >
                        <i />
                        <i />
                        <i />
                      </span>
                      <b>{name}</b>
                    </button>
                  ))}
                </div>
              </div>
              <p className="wizard-hint">
                Save your resume to your account before applying.{" "}
                {resumeSaved
                  ? "Your saved resume is ready to share."
                  : "Complete your name, email, education, and skills to save."}
              </p>
              <button className="subtle-action" onClick={() => setStep(0)}>
                <FileText size={15} /> Edit saved resume
              </button>
            </div>
            <div className="resume-preview-wrap">
              <div className="preview-top">
                <b>
                  <PanelTop size={16} /> Live preview
                </b>
                <span>{template.toUpperCase()} TEMPLATE</span>
              </div>
              <div className={`resume-paper resume-${template.toLowerCase()}`}>
                <div className="paper-top">
                  <h2>{resume.name || "Your Name"}</h2>
                  <small>
                    {resume.email}　·　{resume.phone}
                  </small>
                  <small>{resume.location}</small>
                </div>
                {[
                  ["PROFILE", resume.summary],
                  [
                    "EDUCATION",
                    [resume.education, resume.graduationYear]
                      .filter(Boolean)
                      .join(" · "),
                  ],
                  ["EXPERIENCE", formatExperienceEntries(experienceEntries)],
                  ["SKILLS", resume.skills],
                ].map(([label, value]) => (
                  <div className="paper-section" key={label}>
                    <h4>{label}</h4>
                    <p>
                      {value || "Add a little detail to fill in this section."}
                    </p>
                  </div>
                ))}
              </div>
              <div className="privacy-note">
                <ShieldCheck size={15} /> Only shared with employers when you
                apply.
              </div>
            </div>
            <div className="wizard-actions">
              <button className="subtle-action" onClick={() => setStep(2)}>
                <ArrowLeft size={15} /> Back
              </button>
              <button
                className="subtle-action"
                disabled={
                  saving || (signedIn && (!canSaveResume || resumeSaved))
                }
                onClick={() => (signedIn ? saveResume() : onSignIn())}
              >
                {saving ? (
                  "Saving…"
                ) : resumeSaved ? (
                  <>
                    <CircleCheck size={15} /> Saved to account
                  </>
                ) : (
                  <>
                    <Save size={15} />{" "}
                    {signedIn ? "Save resume" : "Sign in to save"}
                  </>
                )}
              </button>
              <button
                className="search-button"
                onClick={() => (signedIn ? pdf(template) : onSignIn())}
              >
                {signedIn ? (
                  <>
                    <Download size={16} /> Download resume PDF
                  </>
                ) : (
                  <>
                    Sign in to download <ArrowRight size={15} />
                  </>
                )}
              </button>
            </div>
            {saveError && (
              <p className="auth-error" role="alert">
                {saveError}
              </p>
            )}
          </div>
        )}
      </div>
    </>
  );
}
