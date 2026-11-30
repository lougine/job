import jsPDF from "jspdf";
import { formatExperienceEntries, getExperienceEntries } from "./resume.js";

export function createResumePdf(resume, template = "Classic") {
  const doc = new jsPDF();
  const colors = {
    Classic: [25, 39, 38],
    Modern: [232, 241, 236],
    Simple: [255, 255, 255],
  };
  const foreground =
    template === "Modern"
      ? [33, 59, 48]
      : template === "Simple"
        ? [38, 59, 52]
        : [255, 255, 255];
  doc.setFillColor(...(colors[template] || colors.Classic));
  doc.rect(0, 0, 210, template === "Simple" ? 43 : 48, "F");
  doc.setTextColor(...foreground);
  doc.setFontSize(24);
  doc.text(resume.name, 18, 23);
  doc.setFontSize(11);
  doc.text(resume.title, 18, 34);
  doc.setFontSize(9);
  doc.text(
    `${resume.email}  ·  ${resume.phone}  ·  ${resume.location}`,
    18,
    42,
  );
  doc.setTextColor(30, 45, 44);
  let y = 64;
  for (const [label, value] of [
    ["PROFILE", resume.summary],
    [
      "EDUCATION",
      [resume.education, resume.graduationYear].filter(Boolean).join(" · "),
    ],
    ["EXPERIENCE", formatExperienceEntries(getExperienceEntries(resume))],
    ["SKILLS", resume.skills],
  ]) {
    doc.setFontSize(10);
    doc.setFont(undefined, "bold");
    doc.text(label, 18, y);
    y += 7;
    doc.setFont(undefined, "normal");
    doc.setFontSize(10);
    const lines = doc.splitTextToSize(value || "", 174);
    doc.text(lines, 18, y);
    y += lines.length * 6 + 10;
  }
  doc.save(`${(resume.name || "resume").replaceAll(" ", "_")}_resume.pdf`);
}
