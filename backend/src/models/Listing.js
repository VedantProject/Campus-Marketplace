import mongoose from "mongoose";

export const listingCategories = [
  "Books",
  "Electronics",
  "Furniture",
  "Hostel Essentials",
  "Cycles",
  "Sports",
  "Fashion",
  "Other",
  "Semester Move-Out Sale"
];

const listingSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 120 },
    description: { type: String, required: true, trim: true, maxlength: 2000 },
    price: { type: Number, required: true, min: 0 },
    category: { type: String, enum: listingCategories, required: true },
    condition: { type: String, enum: ["New", "Like New", "Good", "Fair"], required: true },
    images: [{ url: String, publicId: String }],
    pickupLocation: { type: String, required: true, trim: true },
    seller: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    status: { type: String, enum: ["active", "sold"], default: "active" },
    savedBy: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    views: { type: Number, default: 0 }
  },
  { timestamps: true }
);

listingSchema.index({ title: "text", description: "text", category: "text" });
listingSchema.index({ category: 1, condition: 1, price: 1, createdAt: -1 });
listingSchema.index({ seller: 1, status: 1 });

export default mongoose.model("Listing", listingSchema);
