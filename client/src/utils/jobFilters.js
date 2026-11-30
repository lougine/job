import { meetsMinimumSalary } from "../data/jobs.js";

export const filterFields = [
  { key: "workplace", label: "Workplace" },
  { key: "country", label: "Country" },
  { key: "city", label: "City" },
  { key: "area", label: "Area" },
  { key: "level", label: "Career Level" },
  { key: "category", label: "Job Category" },
  { key: "type", label: "Job Type" },
  { key: "datePosted", label: "Date Posted" },
];

export const emptyJobFilters = Object.fromEntries(
  filterFields.map(({ key }) => [key, []]),
);

export function getJobCategory(job) {
  if (job.category) return job.category;
  const title =
    `${job.title || ""} ${job.description || job.desc || ""}`.toLowerCase();
  if (/data|analyst|analytics/.test(title)) return "Data & Analytics";
  if (/design|designer|ux|ui|creative/.test(title)) return "Design";
  if (/market|content|social media|brand/.test(title)) return "Marketing";
  if (/engineer|developer|software|technology|it /.test(title))
    return "Technology";
  if (/sales|account executive|business development/.test(title))
    return "Sales";
  if (/support|customer service|customer care/.test(title))
    return "Customer Service";
  return "Other";
}

function locationParts(job) {
  return String(job.location || "")
    .split(/[·,]/)
    .map((part) => part.trim())
    .filter(Boolean);
}

export function getJobCountry(job) {
  if (job.country) return job.country;
  const parts = locationParts(job);
  return parts.length > 1 ? parts.at(-1) : "Egypt";
}

export function getJobCity(job) {
  if (job.city) return job.city;
  const parts = locationParts(job);
  return parts[0] || "Unspecified";
}

function getJobArea(job) {
  return String(job.area || "").trim();
}

function postedWithinDays(job, days) {
  if (job.createdAt) {
    const createdAt = new Date(job.createdAt).getTime();
    if (Number.isFinite(createdAt))
      return Date.now() - createdAt <= days * 24 * 60 * 60 * 1000;
  }
  const match = String(job.time || "").match(/(\d+)\s*(m|min|h|d)/i);
  if (!match) return false;
  const amount = Number(match[1]);
  const unit = match[2].toLowerCase();
  const ageInDays =
    unit === "d" ? amount : unit === "h" ? amount / 24 : amount / 1440;
  return ageInDays <= days;
}

export function getJobFilterOptions(jobs) {
  const optionFor = (key, job) => {
    if (key === "workplace") return job.workplace || "Hybrid";
    if (key === "country") return getJobCountry(job);
    if (key === "city") return getJobCity(job);
    if (key === "area") return getJobArea(job);
    if (key === "level") return job.level || "Entry level";
    if (key === "category") return getJobCategory(job);
    if (key === "type") return job.type || "Full-time";
    return "";
  };

  return Object.fromEntries(
    filterFields.map(({ key }) => {
      if (key === "datePosted") {
        const ranges = [
          ["1", "Last 24 hours"],
          ["7", "Last 7 days"],
          ["30", "Last 30 days"],
        ];
        return [
          key,
          ranges.map(([value, label]) => ({
            value,
            label,
            count: jobs.filter((job) => postedWithinDays(job, Number(value)))
              .length,
          })),
        ];
      }
      const counts = new Map();
      for (const job of jobs) {
        const value = optionFor(key, job);
        if (value) counts.set(value, (counts.get(value) || 0) + 1);
      }
      return [
        key,
        [...counts.entries()]
          .sort(([first], [second]) => first.localeCompare(second))
          .map(([value, count]) => ({
            value,
            label:
              key === "workplace" && value === "On-site" ? "On site" : value,
            count,
          })),
      ];
    }),
  );
}

export function matchesJobFilters(job, filters, search, salaryMin) {
  const query = String(search || "")
    .trim()
    .toLowerCase();
  if (
    query &&
    !`${job.title} ${job.company} ${job.description || job.desc || ""}`
      .toLowerCase()
      .includes(query)
  ) {
    return false;
  }
  const values = {
    workplace: job.workplace || "Hybrid",
    country: getJobCountry(job),
    city: getJobCity(job),
    area: getJobArea(job),
    level: job.level || "Entry level",
    category: getJobCategory(job),
    type: job.type || "Full-time",
  };
  for (const [key, selected] of Object.entries(filters)) {
    if (!selected?.length) continue;
    if (key === "datePosted") {
      if (!selected.some((days) => postedWithinDays(job, Number(days))))
        return false;
    } else if (!selected.includes(values[key])) {
      return false;
    }
  }
  return meetsMinimumSalary(job.salary, salaryMin);
}
