import express, { Router } from "express";
import Application from "../models/Application.js";
import Job from "../models/Job.js";
import User from "../models/User.js";
import { notifyEmployer } from "../services/mailer.js";
import { requireAuth } from "../services/auth.js";

const router = Router();
const statuses = [
  "submitted",
  "reviewing",
  "interview",
  "rejected",
  "accepted",
];
const cvTypes = new Set([
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
]);
const uploadCv = express.raw({ type: [...cvTypes], limit: "5mb" });

router.post(
  "/:jobId/upload-cv",
  requireAuth("candidate"),
  uploadCv,
  async (req, res) => {
    try {
      const mimeType = req.headers["content-type"]
        ?.split(";")[0]
        .trim()
        .toLowerCase();
      const filename = decodeURIComponent(
        String(req.headers["x-cv-filename"] || ""),
      )
        .replace(/[\\/\0-\x1f\x7f]/g, "")
        .trim()
        .slice(0, 160);
      const extension = filename.split(".").pop()?.toLowerCase();
      const validExtensions = {
        pdf: "application/pdf",
        doc: "application/msword",
        docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      };
      if (!Buffer.isBuffer(req.body) || !req.body.length)
        return res.status(400).json({ error: "Choose a CV file to upload." });
      if (!cvTypes.has(mimeType) || validExtensions[extension] !== mimeType)
        return res
          .status(400)
          .json({ error: "Upload a PDF, DOC, or DOCX file." });
      const job = await Job.findById(req.params.jobId);
      if (!job || job.status !== "open")
        return res
          .status(404)
          .json({ error: "This job is no longer available" });
      if (await Application.exists({ job: job._id, candidate: req.auth.sub }))
        return res
          .status(409)
          .json({ error: "You have already applied to this role" });
      const application = await Application.create({
        job: job._id,
        candidate: req.auth.sub,
        cvFile: req.body,
        cvFileName: filename,
        cvMimeType: mimeType,
        status: "submitted",
      });
      await application.populate([
        { path: "job", populate: { path: "employer" } },
        { path: "candidate" },
      ]);
      try {
        await notifyEmployer(application);
      } catch (emailError) {
        console.error("Application notification email failed:", emailError.message);
      }
      res.status(201).json({
        _id: application._id,
        job: application.job,
        candidate: application.candidate,
        cvFileName: filename,
        status: application.status,
        createdAt: application.createdAt,
      });
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  },
);

router.get(
  "/:id/cv",
  requireAuth("candidate", "employer"),
  async (req, res) => {
    try {
      const application = await Application.findById(req.params.id)
        .select("+cvFile")
        .populate("job");
      if (!application?.cvFile)
        return res
          .status(404)
          .json({ error: "No uploaded CV is attached to this application." });
      const isOwner =
        req.auth.role === "candidate" &&
        String(application.candidate?._id || application.candidate) ===
          req.auth.sub;
      const isEmployer =
        req.auth.role === "employer" &&
        String(application.job?.employer) === req.auth.sub;
      if (!isOwner && !isEmployer)
        return res.status(403).json({ error: "You cannot access this CV." });
      const safeName = String(
        application.cvFileName || "candidate-cv.pdf",
      ).replace(/["\\\r\n]/g, "_");
      res.set({
        "Content-Type": application.cvMimeType || "application/octet-stream",
        "Content-Disposition": `attachment; filename="${safeName}"`,
        "X-Content-Type-Options": "nosniff",
      });
      res.send(application.cvFile);
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  },
);

router.post("/", requireAuth("candidate"), async (req, res) => {
  try {
    const job = await Job.findById(req.body.job);
    if (!job || job.status !== "open")
      return res.status(404).json({ error: "This job is no longer available" });
    const candidate = await User.findById(req.auth.sub).select("resume");
    const savedResume = candidate?.resume;
    const requiredResumeFields = ["name", "email", "education", "skills"];
    const hasSavedResume =
      Boolean(savedResume?.savedAt) &&
      requiredResumeFields.every((field) =>
        String(savedResume[field] || "").trim(),
      ) &&
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(savedResume.email).trim());
    if (!hasSavedResume)
      return res.status(400).json({
        error: "Save a complete resume to your account before applying.",
      });
    if (await Application.exists({ job: job._id, candidate: req.auth.sub })) {
      return res
        .status(409)
        .json({ error: "You have already applied to this role" });
    }
    const application = await Application.create({
      job: job._id,
      candidate: req.auth.sub,
      resumeSnapshot: savedResume,
      coverNote: req.body.coverNote,
      status: "submitted",
    });
    await application.populate([
      { path: "job", populate: { path: "employer" } },
      { path: "candidate" },
    ]);
    try {
      await notifyEmployer(application);
    } catch (emailError) {
      console.error("Application notification email failed:", emailError.message);
    }
    res.status(201).json(application);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.get("/", requireAuth(), async (req, res) => {
  try {
    const query = {};
    if (req.auth.role === "candidate") query.candidate = req.auth.sub;
    if (req.query.job) query.job = req.query.job;
    if (req.auth.role === "employer") {
      const jobs = await Job.find({ employer: req.auth.sub }).select("_id");
      const ownedIds = jobs.map((job) => job._id);
      query.job = req.query.job
        ? { $in: ownedIds.filter((id) => String(id) === req.query.job) }
        : { $in: ownedIds };
    }
    res.json(
      await Application.find(query)
        .select("-cvFile")
        .populate("job candidate")
        .sort({ createdAt: -1 }),
    );
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.patch("/:id", requireAuth("employer"), async (req, res) => {
  try {
    if (!statuses.includes(req.body.status))
      return res.status(400).json({ error: "Invalid application status" });
    const found = await Application.findById(req.params.id).populate("job");
    if (!found || String(found.job?.employer) !== req.auth.sub)
      return res.status(404).json({ error: "Application not found" });
    const application = await Application.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      { new: true, runValidators: true },
    );
    if (!application)
      return res.status(404).json({ error: "Application not found" });
    res.json(application);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

export default router;
