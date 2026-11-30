export const initialJobs = [
  {
    id: 1,
    title: "Junior Frontend Developer",
    company: "Figma",
    logo: "F",
    tone: "peach",
    location: "Cairo, Egypt",
    workplace: "Hybrid",
    type: "Full-time",
    salary: "EGP 18k – 26k",
    tag: "Featured",
    time: "2h ago",
    level: "Entry level",
    desc: "Help shape the next generation of tools for people who build the web. Work closely with product and design to create thoughtful, accessible experiences.",
  },
  {
    id: 2,
    title: "Product Designer",
    company: "Careem",
    logo: "C",
    tone: "mint",
    location: "Remote · MENA",
    workplace: "Remote",
    type: "Full-time",
    salary: "$1,200 – $1,800",
    tag: "Remote",
    time: "5h ago",
    level: "Entry level",
    desc: "Design simple, human experiences for millions. You’ll partner with a tight-knit team to solve meaningful problems from first sketch to final detail.",
  },
  {
    id: 3,
    title: "Data Analyst Intern",
    company: "Swvl",
    logo: "S",
    tone: "lavender",
    location: "New Cairo, Egypt",
    workplace: "On-site",
    type: "Internship",
    salary: "EGP 10k – 14k",
    tag: "New",
    time: "1d ago",
    level: "Internship",
    desc: "Turn data into decisions. Learn from an experienced team while helping us understand what drives better everyday journeys.",
  },
  {
    id: 4,
    title: "Backend Engineer",
    company: "Instabug",
    logo: "i",
    tone: "lemon",
    location: "Cairo, Egypt",
    workplace: "Hybrid",
    type: "Full-time",
    salary: "EGP 22k – 32k",
    tag: "Great match",
    time: "1d ago",
    level: "Entry level",
    desc: "Build reliable systems used by engineering teams around the world. Grow your skills in a supportive, product-minded environment.",
  },
  {
    id: 5,
    title: "Marketing Associate",
    company: "Nawy",
    logo: "n",
    tone: "sky",
    location: "Cairo, Egypt",
    workplace: "On-site",
    type: "Full-time",
    salary: "EGP 15k – 21k",
    tag: "New",
    time: "2d ago",
    level: "Entry level",
    desc: "Bring big ideas to life across our channels. Great storytelling and curiosity matter more than years of experience.",
  },
  {
    id: 6,
    title: "UX Research Assistant",
    company: "Rabbit",
    logo: "R",
    tone: "rose",
    location: "Remote · Egypt",
    workplace: "Remote",
    type: "Part-time",
    salary: "EGP 8k – 12k",
    tag: "Remote",
    time: "3d ago",
    level: "Part-time",
    desc: "Help us understand our users better. Support interviews, synthesize what you hear, and turn the findings into action.",
  },
];

export const fromApiJob = (job) => ({
  ...job,
  id: job._id,
  title: job.title,
  desc: job.description,
  logo: job.company?.[0]?.toUpperCase() || "J",
  tone: "mint",
  tag: "New",
  time: "Recently",
  level: job.level || "Entry level",
  workplace: job.workplace || "Hybrid",
});

export function meetsMinimumSalary(salary, minimum) {
  if (!minimum) return true;
  const text = String(salary || "");
  if (!/EGP|LE|جنيه/i.test(text)) return true;
  const match = text.match(/(\d[\d,.]*)\s*(k|ألف)?/i);
  if (!match) return false;
  const amount =
    Number(match[1].replaceAll(",", "")) *
    (/k|ألف/i.test(match[2] || "") ? 1000 : 1);
  return amount >= Number(minimum);
}
