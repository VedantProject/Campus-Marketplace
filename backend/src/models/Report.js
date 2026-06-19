import mongoose from "mongoose";

const reportSchema = new mongoose.Schema(
  {
    reporter: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    reason: {
      type: String,
      enum: ["Spam", "Fake Listing", "Inappropriate Content"],
      required: true
    },
    description: { type: String, trim: true, maxlength: 1000 },
    targetType: { type: String, enum: ["listing", "wantedPost", "user"], required: true },
    target: { type: mongoose.Schema.Types.ObjectId, required: true, refPath: "targetModel" },
    targetModel: { type: String, enum: ["Listing", "WantedPost", "User"], required: true },
    status: { type: String, enum: ["open", "reviewed", "dismissed"], default: "open" }
  },
  { timestamps: true }
);

reportSchema.index({ status: 1, createdAt: -1 });
reportSchema.index({ targetType: 1, target: 1 });

export default mongoose.model("Report", reportSchema);
