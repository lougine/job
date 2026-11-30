import mongoose from "mongoose";

const { Schema } = mongoose;

const applicationSchema = new Schema(
  {
    job: { type: Schema.Types.ObjectId, ref: "Job", required: true },
    candidate: { type: Schema.Types.ObjectId, ref: "User", required: true },
    resumeSnapshot: Schema.Types.Mixed,
    cvFile: { type: Buffer, select: false },
    cvFileName: String,
    cvMimeType: String,
    status: {
      type: String,
      enum: ["submitted", "reviewing", "interview", "rejected", "accepted"],
      default: "submitted",
    },
    coverNote: String,
  },
  { timestamps: true },
);

export default mongoose.models.Application ||
  mongoose.model("Application", applicationSchema);
