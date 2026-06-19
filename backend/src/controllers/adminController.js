import Listing from "../models/Listing.js";
import Report from "../models/Report.js";
import User from "../models/User.js";
import WantedPost from "../models/WantedPost.js";
import { AppError } from "../utils/appError.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const getAdminOverview = asyncHandler(async (_req, res) => {
  const [users, listings, soldItems, wantedRequests, reports] = await Promise.all([
    User.countDocuments(),
    Listing.countDocuments(),
    Listing.countDocuments({ status: "sold" }),
    WantedPost.countDocuments(),
    Report.countDocuments({ status: "open" })
  ]);
  res.json({ success: true, stats: { users, listings, soldItems, wantedRequests, reports } });
});

export const manageUsers = asyncHandler(async (_req, res) => {
  const users = await User.find().select("-password").sort({ createdAt: -1 }).limit(100);
  res.json({ success: true, users });
});

export const suspendUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) throw new AppError("User not found", 404);
  user.status = user.status === "suspended" ? "active" : "suspended";
  await user.save();
  res.json({ success: true, user });
});

export const manageListings = asyncHandler(async (_req, res) => {
  const listings = await Listing.find().populate("seller", "fullName email").sort({ createdAt: -1 }).limit(100);
  res.json({ success: true, listings });
});

export const manageWantedPosts = asyncHandler(async (_req, res) => {
  const posts = await WantedPost.find().populate("postedBy", "fullName email").sort({ createdAt: -1 }).limit(100);
  res.json({ success: true, posts });
});

export const manageReports = asyncHandler(async (_req, res) => {
  const reports = await Report.find().populate("reporter", "fullName email").sort({ createdAt: -1 }).limit(100);
  res.json({ success: true, reports });
});

export const updateReportStatus = asyncHandler(async (req, res) => {
  const report = await Report.findById(req.params.id);
  if (!report) throw new AppError("Report not found", 404);
  report.status = req.body.status;
  await report.save();
  res.json({ success: true, report });
});
