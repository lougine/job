import mongoose from "mongoose";

const { Schema } = mongoose;

const jobSchema = new Schema(
  {
    title: { type: String, required: true },
    company: { type: String, required: true },
    location: { type: String, required: true },
    area: { type: String, trim: true },
    workplace: {
      type: String,
      enum: ["Remote", "On-site", "Hybrid"],
      default: "Hybrid",
    },
    type: {
      type: String,
      enum: ["Full-time", "Part-time", "Internship", "Contract"],
      default: "Full-time",
    },
    salary: { type: String, default: "" },
    description: { type: String, required: true },
    requirements: { type: String, default: "" },
    level: { type: String, default: "Entry level" },
    employer: { type: Schema.Types.ObjectId, ref: "User" },
    status: {
      type: String,
      enum: ["open", "closed", "deleted"],
      default: "open",
    },
  },
  { timestamps: true },
);

export default mongoose.models.Job || mongoose.model("Job", jobSchema);
