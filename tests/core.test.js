import assert from "node:assert/strict";
import test from "node:test";
import { initialJobs, meetsMinimumSalary } from "../client/src/data/jobs.js";
import {
  emptyJobFilters,
  getJobCity,
  matchesJobFilters,
} from "../client/src/utils/jobFilters.js";
import { recommendJobs } from "../client/src/utils/recommendJobs.js";
import {
  formatExperienceEntries,
  getExperienceEntries,
  hasSavedResume,
  isResumeReady,
} from "../client/src/utils/resume.js";

test("job search matches title and company without case sensitivity", () => {
  const job = { title: "Frontend Developer", company: "Opportune" };

  assert.equal(matchesJobFilters(job, emptyJobFilters, "FRONTEND", ""), true);
  assert.equal(matchesJobFilters(job, emptyJobFilters, "designer", ""), false);
});

test("job filters match workplace and salary minimum", () => {
  const job = {
    title: "Frontend Developer",
    company: "Opportune",
    location: "Cairo, Egypt",
    workplace: "Hybrid",
    salary: "EGP 18k – 26k",
  };

  assert.equal(
    matchesJobFilters(
      job,
      { ...emptyJobFilters, workplace: ["Hybrid"] },
      "",
      "17000",
    ),
    true,
  );
  assert.equal(
    matchesJobFilters(
      job,
      { ...emptyJobFilters, workplace: ["Remote"] },
      "",
      "17000",
    ),
    false,
  );
});

test("salary filter reads EGP ranges and leaves undisclosed salaries eligible", () => {
  assert.equal(meetsMinimumSalary("EGP 18k – 26k", 17000), true);
  assert.equal(meetsMinimumSalary("EGP 18k – 26k", 20000), false);
  assert.equal(meetsMinimumSalary("Salary not disclosed", 20000), true);
});

test("job location extracts the city", () => {
  assert.equal(getJobCity({ location: "New Cairo, Egypt" }), "New Cairo");
  assert.equal(getJobCity({ location: "Remote · Egypt" }), "Remote");
});

test("job recommendations exclude unrelated roles for a technical graduate", () => {
  const jobs = [
    { id: "dev", title: "Junior Frontend Developer", desc: "Build React apps" },
    { id: "payroll", title: "Payroll Specialist", desc: "Manage payroll" },
  ];
  const recommended = recommendJobs(
    jobs,
    { education: "Computer Science", skills: "React, JavaScript" },
    {},
  );

  assert.deepEqual(recommended.map((job) => job.id), ["dev"]);
});

test("resume readiness checks required fields and email format", () => {
  const resume = {
    name: "Amina Hassan",
    email: "amina@example.com",
    education: "Computer Science",
    skills: "React",
  };

  assert.equal(isResumeReady(resume), true);
  assert.equal(isResumeReady({ ...resume, email: "not-an-email" }), false);
  assert.equal(isResumeReady({ ...resume, skills: " " }), false);
});

test("quick apply requires a complete saved resume", () => {
  const resume = {
    name: "Amina Hassan",
    email: "amina@example.com",
    education: "Computer Science",
    skills: "React",
    savedAt: "2026-11-30T00:00:00.000Z",
  };

  assert.equal(hasSavedResume(resume), true);
  assert.equal(hasSavedResume({ ...resume, savedAt: "" }), false);
});

test("resume experience entries format into readable role details", () => {
  const entries = getExperienceEntries({
    experiences: [
      {
        type: "Internship",
        position: "Frontend Developer",
        company: "Studio",
        startYear: "2024",
        endYear: "2025",
        description: "Built accessible React pages.",
      },
    ],
  });

  assert.equal(
    formatExperienceEntries(entries),
    "Internship: Frontend Developer — Studio (2024–2025)\nBuilt accessible React pages.",
  );
});

test("sample job list is available for first-time browsing", () => {
  assert.ok(initialJobs.length > 0);
});
