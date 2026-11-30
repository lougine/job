import { useState, useMemo, useEffect } from "react";
import { createRoot } from "react-dom/client";
import {
  Search,
  MapPin,
  BriefcaseBusiness,
  ArrowUpRight,
  ChevronDown,
  Plus,
  LayoutDashboard,
  FileText,
  CheckCircle2,
  X,
  Menu,
  Send,
  CircleCheck,
  CircleDollarSign,
  Globe2,
  ArrowRight,
  Upload,
} from "lucide-react";
import { initialJobs, fromApiJob } from "./data/jobs.js";
import FindJobsPage from "./components/FindJobsPage.jsx";
import ApplicationsPage from "./components/ApplicationsPage.jsx";
import HiringDashboardPage from "./components/HiringDashboardPage.jsx";
import { emptyJobFilters, matchesJobFilters } from "./utils/jobFilters.js";
import { createResumePdf } from "./utils/createResumePdf.js";
import { recommendJobs } from "./utils/recommendJobs.js";
import ResumePage from "./components/ResumePage.jsx";
import AuthModal from "./components/AuthModal.jsx";
import HomePage from "./components/HomePage.jsx";
import AccountModal from "./components/AccountModal.jsx";
import { emptyResume, hasSavedResume, isResumeReady } from "./utils/resume.js";
import siteLogo from "./assets/logo.png";
import "./styles/app.css";
import "./styles/application-upload.css";

const API = import.meta.env.VITE_API_URL || "/api";
async function readApiResponse(response) {
  const contentType = response.headers.get("content-type") || "";
  if (!contentType.includes("application/json")) {
    await response.text();
    throw new Error(
      "The server returned an unexpected response. Please try again in a moment.",
    );
  }
  return response.json();
}
const egyptCities = [
  "Cairo",
  "Giza",
  "Alexandria",
  "New Cairo",
  "Mansoura",
  "Tanta",
  "Aswan",
  "Assiut",
  "Luxor",
  "Port Said",
  "Suez",
];
function App() {
  const resetToken =
    new URLSearchParams(window.location.search).get("reset") || "";
  const [tab, setTab] = useState("Home"),
    [query, setQuery] = useState(""),
    [filters, setFilters] = useState(emptyJobFilters),
    [jobSalaryMin, setJobSalaryMin] = useState(""),
    [salaryMin, setSalaryMin] = useState(""),
    [selected, setSelected] = useState(null),
    [modal, setModal] = useState(resetToken ? "auth" : ""),
    [jobs, setJobs] = useState(initialJobs),
    [employerJobs, setEmployerJobs] = useState([]),
    [applications, setApplications] = useState([]),
    [employerApps, setEmployerApps] = useState([]),
    [toast, setToast] = useState(""),
    [mobile, setMobile] = useState(false),
    [accountMenuOpen, setAccountMenuOpen] = useState(false),
    [accountModal, setAccountModal] = useState(""),
    [uploadingCv, setUploadingCv] = useState(false),
    [uploadError, setUploadError] = useState("");
  const [homeScrolled, setHomeScrolled] = useState(false);
  const [profile, setProfile] = useState(() => {
    try {
      if (!localStorage.getItem("Opportune-token"))
        return { name: "", email: "", role: "candidate", skills: "" };
      return (
        JSON.parse(localStorage.getItem("Opportune-profile")) || {
          name: "",
          email: "",
          role: "candidate",
          skills: "",
        }
      );
    } catch {
      return { name: "", email: "", role: "candidate", skills: "" };
    }
  });
  const [authMode, setAuthMode] = useState(resetToken ? "reset" : "login");
  const [draft, setDraft] = useState({
    title: "",
    company: "",
    location: "Cairo",
    area: "",
    workplace: "Hybrid",
    type: "Full-time",
    level: "Entry level",
    salary: "",
    desc: "",
    requirements: "",
  });
  const [editingJob, setEditingJob] = useState(null);
  const [resume, setResume] = useState(() => {
    try {
      return {
        ...emptyResume,
        ...(JSON.parse(localStorage.getItem("Opportune-profile") || "{}")
          .resume || {}),
      };
    } catch {
      return { ...emptyResume };
    }
  });
  const [resumeSaved, setResumeSaved] = useState(() => {
    try {
      return hasSavedResume(
        JSON.parse(localStorage.getItem("Opportune-profile") || "{}").resume,
      );
    } catch {
      return false;
    }
  });
  useEffect(() => {
    fetch(`${API}/jobs`)
      .then((r) => (r.ok ? r.json() : []))
      .then((rows) => {
        if (rows.length) setJobs(rows.map(fromApiJob));
      })
      .catch(() => {});
  }, []);
  useEffect(() => {
    if (!profile._id || profile.role !== "employer") {
      setEmployerJobs([]);
      return;
    }
    fetch(`${API}/jobs/mine`, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("Opportune-token")}`,
      },
    })
      .then((response) => (response.ok ? response.json() : []))
      .then((rows) => setEmployerJobs(rows.map(fromApiJob)))
      .catch(() => setEmployerJobs([]));
  }, [profile._id, profile.role]);
  useEffect(() => {
    const updateHomeNavigation = () => {
      setHomeScrolled(tab === "Home" && window.scrollY > 40);
    };
    updateHomeNavigation();
    window.addEventListener("scroll", updateHomeNavigation, { passive: true });
    return () => window.removeEventListener("scroll", updateHomeNavigation);
  }, [tab]);
  useEffect(() => {
    if (!profile._id) return;
    fetch(API + "/users/" + profile._id, {
      headers: {
        Authorization: "Bearer " + localStorage.getItem("Opportune-token"),
      },
    })
      .then((response) => (response.ok ? response.json() : null))
      .then((user) => {
        if (!user) return;
        const next = {
          ...profile,
          ...user,
          _id: user._id || profile._id,
          title: user.headline || profile.title || "",
          school: user.education || profile.school || "",
          skills: Array.isArray(user.skills)
            ? user.skills.join(", ")
            : user.skills || "",
        };
        localStorage.setItem("Opportune-profile", JSON.stringify(next));
        setProfile(next);
        setResume({ ...emptyResume, ...(user.resume || {}) });
        setResumeSaved(hasSavedResume(user.resume));
      })
      .catch(() => {});
  }, [profile._id]);
  useEffect(() => {
    if (profile._id && profile.role === "candidate")
      fetch(`${API}/applications`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("Opportune-token")}`,
        },
      })
        .then((r) => (r.ok ? r.json() : []))
        .then((rows) =>
          setApplications(
            rows.map((a) => ({
              _id: a._id,
              jobId: a.job?._id,
              title: a.job?.title || "Job",
              company: a.job?.company || "",
              cvFileName: a.cvFileName,
              status:
                {
                  submitted: "Application sent",
                  reviewing: "In review",
                  interview: "Interview",
                  rejected: "Declined",
                  accepted: "Accepted",
                }[a.status] || a.status,
              date: new Date(a.createdAt).toLocaleDateString(),
            })),
          ),
        )
        .catch(() => {});
  }, [profile._id, profile.role]);
  useEffect(() => {
    if (profile._id && profile.role === "employer")
      fetch(API + "/applications", {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("Opportune-token")}`,
        },
      })
        .then((r) => (r.ok ? r.json() : []))
        .then(setEmployerApps)
        .catch(() => {});
  }, [profile._id, profile.role]);

  const recommendedJobs = useMemo(
    () =>
      profile.role === "employer" ? jobs : recommendJobs(jobs, resume, profile),
    [jobs, resume, profile],
  );
  const filtered = useMemo(
    () =>
      recommendedJobs.filter((job) =>
        matchesJobFilters(job, filters, query, jobSalaryMin),
      ),
    [recommendedJobs, filters, query, jobSalaryMin],
  );
  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 2800);
  };
  const openAuth = (mode = "login") => {
    setAuthMode(mode);
    setModal("auth");
  };
  function openPostJob() {
    setEditingJob(null);
    setDraft({
      title: "",
      company: profile.company || "",
      location: "Cairo",
      area: "",
      workplace: "Hybrid",
      type: "Full-time",
      level: "Entry level",
      salary: "",
      desc: "",
      requirements: "",
    });
    setModal("post");
  }
  function openEditJob(job) {
    setEditingJob(job);
    setDraft({
      title: job.title || "",
      company: job.company || "",
      location: job.location || "Cairo",
      area: job.area || "",
      workplace: job.workplace || "Hybrid",
      type: job.type || "Full-time",
      level: job.level || "Entry level",
      salary: job.salary || "",
      desc: job.desc || job.description || "",
      requirements: job.requirements || "",
    });
    setModal("edit-job");
  }
  function toggleJobFilter(group, value) {
    setFilters((current) => ({
      ...current,
      [group]: current[group].includes(value)
        ? current[group].filter((selected) => selected !== value)
        : [...current[group], value],
    }));
  }
  function clearJobFilters() {
    setFilters(emptyJobFilters);
    setJobSalaryMin("");
    setQuery("");
  }
  function completeAuthentication(data, message) {
    const next = {
      ...data.user,
      _id: data.user.id,
      skills: Array.isArray(data.user.skills)
        ? data.user.skills.join(", ")
        : data.user.skills || "",
    };
    localStorage.setItem("Opportune-token", data.token);
    localStorage.setItem("Opportune-profile", JSON.stringify(next));
    setProfile(next);
    setResume({ ...emptyResume, ...(data.user.resume || {}) });
    setResumeSaved(hasSavedResume(data.user.resume));
    setModal("");
    notify(message);
  }
  async function authenticate(form) {
    const endpoint =
      form.mode === "signup" ? "/users/register" : "/users/login";
    const response = await fetch(API + endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await readApiResponse(response);
    if (!response.ok) throw new Error(data.error || "Could not authenticate");
    completeAuthentication(
      data,
      form.mode === "signup"
        ? "Account created. Welcome to Opportune!"
        : "You are signed in.",
    );
  }
  async function googleAuthenticate(credential, details) {
    const response = await fetch(API + "/users/google", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ credential, ...details }),
    });
    const data = await readApiResponse(response);
    if (!response.ok)
      throw new Error(data.error || "Could not sign in with Google");
    completeAuthentication(data, "You are signed in with Google.");
  }
  async function changeAccountRole(role, company) {
    const response = await fetch(`${API}/users/${profile._id}/role`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${localStorage.getItem("Opportune-token")}`,
      },
      body: JSON.stringify({ role, company }),
    });
    const data = await response.json();
    if (!response.ok)
      throw new Error(data.error || "Could not change your account type.");
    localStorage.setItem("Opportune-token", data.token);
    const user = data.user;
    const next = {
      ...profile,
      ...user,
      _id: user.id || profile._id,
      title: user.title || "",
      school: user.school || "",
      skills: Array.isArray(user.skills) ? user.skills.join(", ") : "",
    };
    localStorage.setItem("Opportune-profile", JSON.stringify(next));
    setProfile(next);
    setResume({ ...emptyResume, ...(user.resume || profile.resume || {}) });
    setResumeSaved(hasSavedResume(user.resume || profile.resume));
    setTab(role === "employer" ? "Hiring dashboard" : "Find a job");
    notify(
      role === "employer"
        ? "Account switched to employer. Your hiring dashboard is ready."
        : "Account switched to employee / job seeker.",
    );
  }
  async function requestPasswordReset(email) {
    const response = await fetch(API + "/users/forgot-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    const data = await response.json();
    if (!response.ok)
      throw new Error(data.error || "Could not send a reset link");
    return data;
  }
  async function resetPassword(token, password) {
    const response = await fetch(API + "/users/reset-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token, password }),
    });
    const data = await response.json();
    if (!response.ok)
      throw new Error(data.error || "Could not reset your password");
    window.history.replaceState({}, "", window.location.pathname);
    setModal("");
    setAuthMode("login");
    notify(data.message || "Your password has been updated.");
  }
  async function apply(job) {
    if (!localStorage.getItem("Opportune-token")) {
      openAuth("login");
      setSelected(null);
      return;
    }
    if (profile.role !== "candidate") {
      notify("Sign in with a candidate account to apply");
      setSelected(null);
      return;
    }
    if (!hasSavedResume(profile.resume) || !resumeSaved) {
      notify("Save a complete resume before applying.");
      setSelected(null);
      setTab("My resume");
      return;
    }
    if (applications.some((a) => a.jobId === job.id)) {
      notify("You already applied to this role");
      setSelected(null);
      return;
    }
    try {
      if (job._id) {
        const response = await fetch(`${API}/applications`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("Opportune-token")}`,
          },
          body: JSON.stringify({
            job: job._id,
            resumeSnapshot: profile.resume,
          }),
        });
        const result = await response.json();
        if (!response.ok)
          throw new Error(result.error || "Could not submit application");
      }
      setApplications([
        {
          jobId: job.id,
          title: job.title,
          company: job.company,
          status: "Application sent",
          date: "Just now",
        },
        ...applications,
      ]);
      notify("Application sent! Good luck 🎉");
    } catch (e) {
      notify(e.message || "Could not reach the application service");
    }
    setSelected(null);
  }
  async function applyWithCv(job, file) {
    setUploadError("");
    const reportCvError = (message) => {
      setUploadError(message);
      notify(message);
    };
    if (!localStorage.getItem("Opportune-token")) {
      openAuth("login");
      notify("Sign in to upload a CV and apply.");
      return;
    }
    if (profile.role !== "candidate") {
      reportCvError("Sign in with a candidate account to apply.");
      return;
    }
    if (!job._id) {
      reportCvError(
        "This sample listing is not connected to an employer yet. Choose a published role to upload your CV.",
      );
      return;
    }
    if (applications.some((a) => a.jobId === job.id)) {
      reportCvError("You already applied to this role.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      reportCvError("Your CV must be 5 MB or smaller.");
      return;
    }
    const mimeByExtension = {
      pdf: "application/pdf",
      doc: "application/msword",
      docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    };
    const extension = file.name.split(".").pop().toLowerCase();
    const mimeType = mimeByExtension[extension];
    if (!mimeType) {
      reportCvError("Choose a PDF, DOC, or DOCX file.");
      return;
    }
    setUploadingCv(true);
    try {
      const response = await fetch(`${API}/applications/${job._id}/upload-cv`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${localStorage.getItem("Opportune-token")}`,
          "Content-Type": mimeType,
          "X-CV-Filename": encodeURIComponent(file.name),
        },
        body: file,
      });
      const result = await response.json();
      if (!response.ok)
        throw new Error(result.error || "Could not upload your CV");
      setApplications((prev) => [
        {
          jobId: job.id,
          title: job.title,
          company: job.company,
          status: "Application sent",
          date: "Just now",
          cvFileName: result.cvFileName,
        },
        ...prev,
      ]);
      notify("CV uploaded and application sent!");
      setSelected(null);
    } catch (error) {
      reportCvError(error.message || "Could not reach the application service");
    } finally {
      setUploadingCv(false);
    }
  }
  async function downloadCv(application) {
    try {
      const response = await fetch(
        `${API}/applications/${application._id}/cv`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("Opportune-token")}`,
          },
        },
      );
      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Could not download CV");
      }
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = application.cvFileName || "candidate-cv";
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } catch (error) {
      notify(error.message || "Could not download CV");
    }
  }
  async function publish(e) {
    e.preventDefault();
    if (!localStorage.getItem("Opportune-token")) {
      openAuth("login");
      return;
    }
    if (profile.role !== "employer") {
      notify("Sign in with an employer account to post a job");
      return;
    }
    const payload = {
      title: draft.title,
      company: draft.company || profile.company,
      location: draft.location,
      area: draft.area,
      workplace: draft.workplace,
      type: draft.type,
      level: draft.level,
      salary: draft.salary,
      description: draft.desc,
      requirements: draft.requirements,
    };
    const isEditing = Boolean(editingJob);
    try {
      const response = await fetch(
        isEditing ? `${API}/jobs/${editingJob.id}` : `${API}/jobs`,
        {
          method: isEditing ? "PATCH" : "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("Opportune-token")}`,
        },
        body: JSON.stringify(payload),
        },
      );
      const result = await response.json();
      if (!response.ok)
        throw new Error(
          result.error ||
            (isEditing ? "Could not update this job" : "Could not publish this job"),
        );
      const savedJob = fromApiJob(result);
      if (isEditing) {
        setJobs((prev) =>
          prev.map((job) => (job.id === savedJob.id ? savedJob : job)),
        );
        setEmployerJobs((prev) =>
          prev.map((job) => (job.id === savedJob.id ? savedJob : job)),
        );
      } else {
        setJobs((prev) => [savedJob, ...prev]);
        setEmployerJobs((prev) => [savedJob, ...prev]);
      }
      setModal("");
      setEditingJob(null);
      notify(isEditing ? "Your job posting was updated." : "Your job is live!");
    } catch (error) {
      notify(
        error.message ||
          (isEditing ? "Could not update this job" : "Could not publish this job"),
      );
    }
  }
  async function deleteJob(job) {
    try {
      const response = await fetch(`${API}/jobs/${job.id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${localStorage.getItem("Opportune-token")}`,
        },
      });
      if (!response.ok) {
        const result = await response.json();
        throw new Error(result.error || "Could not remove this job posting");
      }
      setEmployerJobs((prev) => prev.filter((item) => item.id !== job.id));
      setJobs((prev) => prev.filter((item) => item.id !== job.id));
    } catch (error) {
      notify(error.message || "Could not remove this job posting");
    }
  }
  async function changeJobStatus(job, status) {
    try {
      const response = await fetch(`${API}/jobs/${job.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("Opportune-token")}`,
        },
        body: JSON.stringify({ status }),
      });
      const result = await response.json();
      if (!response.ok)
        throw new Error(result.error || "Could not update this posting");
      const updatedJob = fromApiJob(result);
      setEmployerJobs((prev) =>
        prev.map((item) => (item.id === job.id ? updatedJob : item)),
      );
      setJobs((prev) =>
        status === "open"
          ? [updatedJob, ...prev.filter((item) => item.id !== job.id)]
          : prev.filter((item) => item.id !== job.id),
      );
      notify(status === "open" ? "Job posting is live again." : "Job posting marked as over.");
    } catch (error) {
      notify(error.message || "Could not update this posting");
    }
  }
  async function changeAppStatus(id, status) {
    try {
      const r = await fetch(API + "/applications/" + id, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("Opportune-token")}`,
        },
        body: JSON.stringify({ status }),
      });
      if (!r.ok) throw new Error();
      setEmployerApps((prev) =>
        prev.map((a) => (a._id === id ? { ...a, status } : a)),
      );
      notify("Applicant status updated");
    } catch {
      notify("Could not update the application");
    }
  }
  function pdf(template) {
    createResumePdf(resume, template);
    notify("Resume PDF downloaded");
  }
  function logout() {
    localStorage.removeItem("Opportune-token");
    localStorage.removeItem("Opportune-profile");
    setProfile({ name: "", email: "", role: "candidate", skills: "" });
    setResume({ ...emptyResume });
    setResumeSaved(false);
    setApplications([]);
    setEmployerApps([]);
    setAccountMenuOpen(false);
    setAccountModal("");
    notify("You are signed out");
  }
  async function saveResume() {
    if (!profile._id) {
      openAuth("login");
      return;
    }
    if (!isResumeReady(resume)) {
      notify("Add your name, email, education, and skills first.");
      return;
    }
    const response = await fetch(API + "/users/" + profile._id, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer " + localStorage.getItem("Opportune-token"),
      },
      body: JSON.stringify({
        name: resume.name,
        headline: resume.title,
        location: resume.location,
        education: resume.education,
        skills: resume.skills
          .split(",")
          .map((skill) => skill.trim())
          .filter(Boolean),
        resume: { ...resume, savedAt: new Date().toISOString() },
      }),
    });
    const data = await response.json();
    if (!response.ok)
      throw new Error(data.error || "Could not save your resume");
    const next = {
      ...profile,
      ...data,
      _id: profile._id,
      title: data.headline || resume.title,
      school: data.education || resume.education,
      skills: Array.isArray(data.skills)
        ? data.skills.join(", ")
        : data.skills || "",
    };
    localStorage.setItem("Opportune-profile", JSON.stringify(next));
    setProfile(next);
    setResume({ ...emptyResume, ...(data.resume || resume) });
    setResumeSaved(hasSavedResume(data.resume || resume));
    notify("Resume saved to your account.");
  }
  async function saveAccountDetails(details) {
    const nextResume =
      profile.role === "candidate"
        ? {
            ...(profile.resume || {}),
            name: details.name || "",
            title: details.headline || "",
            location: details.location || "",
            education: details.education || "",
            skills: Array.isArray(details.skills)
              ? details.skills.join(", ")
              : details.skills || "",
            ...(hasSavedResume(profile.resume)
              ? { savedAt: new Date().toISOString() }
              : {}),
          }
        : profile.resume;
    const payload = {
      ...details,
      ...(profile.role === "candidate" ? { resume: nextResume } : {}),
    };
    const response = await fetch(API + "/users/" + profile._id, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer " + localStorage.getItem("Opportune-token"),
      },
      body: JSON.stringify(payload),
    });
    const data = await response.json();
    if (!response.ok)
      throw new Error(data.error || "Could not save your profile");
    const next = {
      ...profile,
      ...data,
      _id: profile._id,
      title: data.headline || "",
      school: data.education || "",
      skills: Array.isArray(data.skills)
        ? data.skills.join(", ")
        : data.skills || "",
      resume: data.resume || nextResume,
    };
    localStorage.setItem("Opportune-profile", JSON.stringify(next));
    setProfile(next);
    if (profile.role === "candidate") {
      setResume({ ...emptyResume, ...next.resume });
      setResumeSaved(hasSavedResume(next.resume));
    }
    notify("Profile details saved.");
  }
  async function updateAccountPassword(passwords) {
    const response = await fetch(API + "/users/" + profile._id + "/password", {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer " + localStorage.getItem("Opportune-token"),
      },
      body: JSON.stringify(passwords),
    });
    const data = await response.json();
    if (!response.ok)
      throw new Error(data.error || "Could not change your password");
    notify(data.message || "Password updated.");
  }
  const change = (key, value) => {
    setResume((current) => ({ ...current, [key]: value }));
    setResumeSaved(false);
  };
  return (
    <div
      className={`app-shell ${tab === "Home" ? "public-page" : ""} ${tab === "Home" && homeScrolled ? "scrolled" : ""} ${tab === "Find a job" ? "find-jobs-page" : ""}`}
    >
      <aside className={`sidebar ${mobile ? "show" : ""}`}>
        <a className="brand" onClick={() => setTab("Home")}>
          <img
            className="brand-logo"
            src={siteLogo}
            alt="Opportune — Rise. Achieve. Succeed."
          />
        </a>
        <button
          className={`nav-item ${tab === "Home" ? "active" : ""}`}
          onClick={() => {
            setTab("Home");
            setMobile(false);
          }}
        >
          Home
        </button>
        <button
          className={`nav-item ${tab === "Find a job" ? "active" : ""}`}
          onClick={() => {
            setTab("Find a job");
            setMobile(false);
          }}
        >
          <Search size={17} /> Find a job
        </button>
        <form
          className="nav-search"
          role="search"
          onSubmit={(event) => {
            event.preventDefault();
            setTab("Find a job");
            setMobile(false);
          }}
        >
          <Search size={16} aria-hidden="true" />
          <input
            aria-label="Search jobs and companies"
            placeholder="Search jobs, companies…"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          <button type="submit" aria-label="Search">
            <ArrowRight size={15} />
          </button>
        </form>
        {!profile._id && (
          <button
            className="nav-item company-nav"
            onClick={() => openAuth("signup")}
          >
            For companies
          </button>
        )}
        {profile._id && profile.role === "candidate" && (
          <>
            <button
              className={`nav-item ${tab === "Applications" ? "active" : ""}`}
              onClick={() => {
                setTab("Applications");
                setMobile(false);
              }}
            >
              <Send size={17} /> My applications{" "}
              <span className="nav-count">{applications.length}</span>
            </button>
            <button
              className={`nav-item ${tab === "My resume" ? "active" : ""}`}
              onClick={() => {
                setTab("My resume");
                setMobile(false);
              }}
            >
              <FileText size={17} /> My resume
            </button>
          </>
        )}
        {profile._id && profile.role === "employer" && (
          <>
            <button
              className={`nav-item ${tab === "Hiring dashboard" ? "active" : ""}`}
              onClick={() => {
                setTab("Hiring dashboard");
                setMobile(false);
              }}
            >
              <LayoutDashboard size={17} /> Hiring dashboard
            </button>
            <button
              className="nav-item"
              onClick={() => {
                openPostJob();
                setMobile(false);
              }}
            >
              <Plus size={17} /> Post a job
            </button>
          </>
        )}
        <div className="sidebar-bottom">
          <div className="help-card">
            <div className="help-icon">
              <BriefcaseBusiness size={16} />
            </div>
            <b>
              {profile.role === "employer"
                ? "Find your next great hire."
                : "Your first job is closer."}
            </b>
            <p>
              {profile.role === "employer"
                ? "Post a role and meet your next teammate."
                : "Build a resume that reflects your strengths."}
            </p>
            <button
              onClick={() =>
                profile.role === "employer"
                  ? openPostJob()
                  : setTab("My resume")
              }
            >
              {profile.role === "employer" ? "Post a job" : "Build your resume"}{" "}
              <ArrowRight size={14} />
            </button>
          </div>
        </div>
      </aside>
      <main className="main-area">
        <header className="topbar">
          <button className="mobile-menu" onClick={() => setMobile(!mobile)}>
            <Menu />
          </button>
          <div className="top-actions">
            <button
              className="top-user"
              aria-label={profile._id ? "Account menu" : "Sign in"}
              aria-expanded={profile._id ? accountMenuOpen : undefined}
              onClick={() =>
                profile._id
                  ? setAccountMenuOpen(!accountMenuOpen)
                  : openAuth("login")
              }
            >
              {profile._id ? (
                <>
                  <div className="avatar small">
                    {(profile.name || "U")
                      .split(/\s+/)
                      .map((x) => x[0])
                      .join("")
                      .slice(0, 2)
                      .toUpperCase()}
                  </div>
                  <span>{profile.name}</span>
                  <ChevronDown size={15} />
                </>
              ) : (
                "Sign in"
              )}
            </button>
            {profile._id && accountMenuOpen && (
              <>
                <button
                  type="button"
                  className="account-menu-dismiss"
                  aria-label="Close account menu"
                  onClick={() => setAccountMenuOpen(false)}
                />
                <div className="account-menu" role="menu">
                  <div className="account-menu-heading">
                    <b>{profile.name}</b>
                    <small>{profile.email}</small>
                  </div>
                  <button
                    role="menuitem"
                    onClick={() => {
                      setAccountMenuOpen(false);
                      setAccountModal("settings");
                    }}
                  >
                    Settings
                  </button>
                  <button
                    role="menuitem"
                    onClick={() => {
                      setAccountMenuOpen(false);
                      setAccountModal("details");
                    }}
                  >
                    Edit details
                  </button>
                  <button
                    role="menuitem"
                    onClick={() => {
                      setAccountMenuOpen(false);
                      setAccountModal("password");
                    }}
                  >
                    Change password
                  </button>
                  <button
                    role="menuitem"
                    className="account-signout"
                    onClick={logout}
                  >
                    Sign out
                  </button>
                </div>
              </>
            )}
            {!profile._id && (
              <button
                className="get-started-button"
                onClick={() => openAuth("signup")}
              >
                Get started
              </button>
            )}
          </div>
        </header>
        <div className="content">
          {tab === "Home" && (
            <HomePage
              latestJobs={recommendedJobs.slice(0, 4)}
              onFindJobs={(term = "") => {
                setQuery(term);
                setTab("Find a job");
                setMobile(false);
              }}
              onGetStarted={() =>
                profile._id
                  ? setTab(
                      profile.role === "employer"
                        ? "Hiring dashboard"
                        : "Applications",
                    )
                  : openAuth("signup")
              }
            />
          )}{" "}
          {tab === "Find a job" && (
            <FindJobsPage
              profile={profile}
              recommendedJobs={recommendedJobs}
              filtered={filtered}
              query={query}
              setQuery={setQuery}
              filters={filters}
              toggleJobFilter={toggleJobFilter}
              clearJobFilters={clearJobFilters}
              jobSalaryMin={jobSalaryMin}
              setJobSalaryMin={setJobSalaryMin}
              resumeSaved={resumeSaved}
              apply={apply}
              applyWithCv={applyWithCv}
              setSelected={setSelected}
              notify={notify}
              openAuth={openAuth}
            />
          )}
          {tab === "My resume" && (
            <ResumePage
              resume={resume}
              change={change}
              pdf={pdf}
              onSignIn={() => openAuth("login")}
              signedIn={!!localStorage.getItem("Opportune-token")}
              onSaveResume={saveResume}
              resumeSaved={resumeSaved}
              canSaveResume={isResumeReady(resume)}
            />
          )}
          {tab === "Applications" && (
            <ApplicationsPage
              applications={applications}
              jobs={jobs}
              setSelected={setSelected}
              onBrowseJobs={() => setTab("Find a job")}
            />
          )}
          {tab === "Hiring dashboard" && (
            <HiringDashboardPage
              jobs={employerJobs}
              employerApps={employerApps}
              salaryMin={salaryMin}
              setSalaryMin={setSalaryMin}
              onPostJob={openPostJob}
              onEditJob={openEditJob}
              onDeleteJob={deleteJob}
              onChangeJobStatus={changeJobStatus}
              onSelectJob={setSelected}
              onChangeStatus={changeAppStatus}
              onDownloadCv={downloadCv}
            />
          )}
        </div>
        <footer className="footer">
          <span className="footer-brand">
            <img
              className="footer-logo"
              src={siteLogo}
              alt="Opportune — Rise. Achieve. Succeed."
            />
            <span>
              © 2026 Opportune<span className="brand-dot">.</span> Made for the
              next generation.
            </span>
          </span>
        </footer>
      </main>
      {selected && (
        <div className="modal-backdrop" onClick={() => setSelected(null)}>
          <div
            className="job-detail modal-card"
            onClick={(e) => e.stopPropagation()}
          >
            <button className="modal-close" onClick={() => setSelected(null)}>
              <X size={19} />
            </button>
            <div className={`company-logo large ${selected.tone}`}>
              {selected.logo}
            </div>
            <div className="detail-company">
              {selected.company} <span className="verified">✓</span>
            </div>
            <h2>{selected.title}</h2>
            <div className="detail-meta">
              <span>
                <MapPin size={15} />
                {selected.location}
              </span>
              <span>
                <BriefcaseBusiness size={15} />
                {selected.type}
              </span>
              <span>
                <Globe2 size={15} />
                {selected.workplace || "Hybrid"}
              </span>
              {selected.salary && (
                <span>
                  <CircleDollarSign size={15} />
                  {selected.salary}
                </span>
              )}
            </div>
            <span className="tag match">{selected.level}</span>
            <h3>Job description</h3>
            <p>{selected.desc}</p>
            {selected.requirements && (
              <>
                <h3>Job requirements</h3>
                <p>{selected.requirements}</p>
              </>
            )}
            <div className="detail-perks">
              <span>
                <CheckCircle2 size={15} /> Verified employer
              </span>
            </div>
            {!profile._id ? (
              <button
                className="search-button full"
                onClick={() => openAuth("login")}
              >
                Sign in to apply <ArrowUpRight size={17} />
              </button>
            ) : profile.role !== "candidate" ? (
              <p className="upload-error">
                Applications are available to candidate accounts.
              </p>
            ) : (
              <div className="application-methods">
                <h3>Apply your way</h3>
                <button
                  className="search-button full"
                  disabled={uploadingCv}
                  onClick={() => apply(selected)}
                >
                  <FileText size={17} />
                  {resumeSaved
                    ? "Quick apply with saved resume"
                    : "Save a resume on your profile to use Quick Apply"}
                </button>
                <label
                  className={`upload-cv-button ${uploadingCv ? "is-uploading" : ""}`}
                >
                  <input
                    type="file"
                    accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                    disabled={uploadingCv}
                    onChange={(event) => {
                      const file = event.target.files?.[0];
                      if (file) applyWithCv(selected, file);
                      event.target.value = "";
                    }}
                  />
                  <Upload size={17} />
                  {uploadingCv ? "Uploading CV…" : "Upload a CV and apply"}
                </label>
                <small>
                  PDF, DOC, or DOCX · Up to 5 MB. Your CV will be shared with{" "}
                  {selected.company}.
                </small>
                {uploadError && (
                  <p className="upload-error" role="alert">
                    {uploadError}
                  </p>
                )}
              </div>
            )}
            <small className="detail-footnote">
              Your application will appear in your application tracker.
            </small>
          </div>
        </div>
      )}
      {(modal === "post" || modal === "edit-job") && (
        <div className="modal-backdrop" onClick={() => setModal("")}>
          <form
            className="modal-card post-modal"
            onSubmit={publish}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="modal-close"
              onClick={() => setModal("")}
            >
              <X size={19} />
            </button>
            <h2>{editingJob ? "Edit job posting" : "Post a new role"}</h2>
            <p>Be clear and honest. The right person is looking.</p>
            <label className="form-label">
              Job title
              <input
                required
                placeholder="e.g. Junior Product Designer"
                value={draft.title}
                onChange={(e) => setDraft({ ...draft, title: e.target.value })}
              />
            </label>
            <div className="form-row">
              <label className="form-label">
                Company
                <input
                  required
                  placeholder="Company name"
                  value={draft.company}
                  onChange={(e) =>
                    setDraft({ ...draft, company: e.target.value })
                  }
                />
              </label>
              <label className="form-label">
                City
                <select
                  required
                  value={draft.location}
                  onChange={(e) =>
                    setDraft({ ...draft, location: e.target.value })
                  }
                >
                  {egyptCities.map((city) => (
                    <option key={city}>{city}</option>
                  ))}
                  <option value="Remote">Remote / anywhere</option>
                </select>
              </label>
            </div>
            <label className="form-label">
              Area (optional)
              <input
                placeholder="e.g. Maadi, Nasr City, or Heliopolis"
                value={draft.area}
                onChange={(e) => setDraft({ ...draft, area: e.target.value })}
              />
            </label>
            <div className="form-row">
              <label className="form-label">
                Workplace
                <select
                  required
                  value={draft.workplace}
                  onChange={(e) =>
                    setDraft({ ...draft, workplace: e.target.value })
                  }
                >
                  <option>Remote</option>
                  <option>On-site</option>
                  <option>Hybrid</option>
                </select>
              </label>
              <label className="form-label">
                Job type
                <select
                  value={draft.type}
                  onChange={(e) => setDraft({ ...draft, type: e.target.value })}
                >
                  <option>Full-time</option>
                  <option>Part-time</option>
                  <option>Internship</option>
                  <option>Contract</option>
                </select>
              </label>
              <label className="form-label">
                Career level
                <select
                  value={draft.level}
                  onChange={(e) => setDraft({ ...draft, level: e.target.value })}
                >
                  <option>Internship</option>
                  <option>Entry level</option>
                  <option>Junior</option>
                  <option>Mid-level</option>
                  <option>Senior</option>
                  <option>Lead / Manager</option>
                </select>
              </label>
              <label className="form-label">
                Salary range
                <input
                  placeholder="e.g. EGP 18k – 26k"
                  value={draft.salary}
                  onChange={(e) =>
                    setDraft({ ...draft, salary: e.target.value })
                  }
                />
              </label>
            </div>
            <label className="form-label">
              Job description
              <textarea
                required
                rows="4"
                placeholder="Describe the role, responsibilities, and what the person will work on."
                value={draft.desc}
                onChange={(e) => setDraft({ ...draft, desc: e.target.value })}
              />
            </label>
            <label className="form-label">
              Job requirements
              <textarea
                required
                rows="4"
                placeholder="List the skills, education, and experience needed."
                value={draft.requirements}
                onChange={(e) =>
                  setDraft({ ...draft, requirements: e.target.value })
                }
              />
            </label>
            <button className="search-button full" type="submit">
              {editingJob ? "Save changes" : "Publish job"} <ArrowUpRight size={16} />
            </button>
          </form>
        </div>
      )}
      {modal === "auth" && (
        <AuthModal
          key={authMode}
          initialMode={authMode}
          resetToken={resetToken}
          onClose={() => setModal("")}
          onAuthenticate={authenticate}
          onGoogleAuthenticate={googleAuthenticate}
          onForgotPassword={requestPasswordReset}
          onResetPassword={resetPassword}
        />
      )}
      {accountModal && (
        <AccountModal
          initialMode={accountModal}
          profile={profile}
          onClose={() => setAccountModal("")}
          onSaveDetails={saveAccountDetails}
          onChangePassword={updateAccountPassword}
          onChangeRole={changeAccountRole}
        />
      )}
      {toast && (
        <div className="toast">
          <CircleCheck size={17} />
          {toast}
        </div>
      )}
    </div>
  );
}
createRoot(document.getElementById("root")).render(<App />);
