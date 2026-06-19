import mongoose from "mongoose";
import { listingCategories } from "./Listing.js";

const wantedPostSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 120 },
    description: { type: String, required: true, trim: true, maxlength: 1500 },
    budget: { type: Number, required: true, min: 0 },
    category: { type: String, enum: listingCategories, required: true },
    urgency: { type: String, enum: ["Urgent", "This Week", "This Month"], required: true },
    postedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    status: { type: String, enum: ["open", "closed"], default: "open" },
    matches: [{ type: mongoose.Schema.Types.ObjectId, ref: "Listing" }]
  },
  { timestamps: true }
);

wantedPostSchema.index({ title: "text", description: "text", category: "text" });
wantedPostSchema.index({ category: 1, urgency: 1, createdAt: -1 });
wantedPostSchema.index({ postedBy: 1 });

export default mongoose.model("WantedPost", wantedPostSchema);
