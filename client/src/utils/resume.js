export const emptyResume = {
  name: "",
  title: "",
  email: "",
  phone: "",
  location: "",
  summary: "",
  education: "",
  graduationYear: "",
  experience: "",
  experiences: [],
  skills: "",
};

export function getExperienceEntries(resume) {
  if (Array.isArray(resume?.experiences) && resume.experiences.length) {
    return resume.experiences;
  }
  if (String(resume?.experience || "").trim()) {
    return [
      {
        type: "Job",
        position: "",
        company: "",
        description: resume.experience,
        startYear: "",
        endYear: "",
      },
    ];
  }
  return [];
}

export function formatExperienceEntries(entries = []) {
  return entries
    .map((entry) => {
      const role = [entry.type, entry.position].filter(Boolean).join(": ");
      const company = entry.company ? ` — ${entry.company}` : "";
      const years = [entry.startYear, entry.endYear].filter(Boolean).join("–");
      const period = years ? ` (${years})` : "";
      return [
        `${role}${company}${period}`.trim(),
        String(entry.description || "").trim(),
      ]
        .filter(Boolean)
        .join("\n");
    })
    .filter(Boolean)
    .join("\n\n");
}

export function isResumeReady(resume) {
  if (!resume) return false;
  const required = ["name", "email", "education", "skills"];
  return (
    required.every((key) => String(resume[key] || "").trim()) &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(resume.email).trim())
  );
}

export function hasSavedResume(resume) {
  return isResumeReady(resume) && Boolean(resume.savedAt);
}
