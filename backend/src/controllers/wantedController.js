import Listing from "../models/Listing.js";
import WantedPost from "../models/WantedPost.js";
import { AppError } from "../utils/appError.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const getSmartMatches = (post) =>
  Listing.find({
    status: "active",
    category: post.category,
    price: { $lte: post.budget * 1.15 }
  })
    .sort({ createdAt: -1, views: -1 })
    .limit(6);

export const getWantedPosts = asyncHandler(async (req, res) => {
  const page = Math.max(Number(req.query.page) || 1, 1);
  const limit = Math.min(Number(req.query.limit) || 12, 50);
  const filter = {};
  if (req.query.search) filter.$text = { $search: req.query.search };
  if (req.query.category) filter.category = req.query.category;
  if (req.query.urgency) filter.urgency = req.query.urgency;
  filter.status = req.query.status || "open";

  const [items, total] = await Promise.all([
    WantedPost.find(filter).populate("postedBy", "fullName department profilePicture").sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
    WantedPost.countDocuments(filter)
  ]);

  res.json({ success: true, items, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
});

export const createWantedPost = asyncHandler(async (req, res) => {
  const post = await WantedPost.create({ ...req.body, postedBy: req.user._id });
  const matches = await getSmartMatches(post);
  post.matches = matches.map((listing) => listing._id);
  await post.save();
  await post.populate("postedBy", "fullName department profilePicture");
  res.status(201).json({ success: true, post, matches });
});

export const updateWantedPost = asyncHandler(async (req, res) => {
  const post = await WantedPost.findById(req.params.id);
  if (!post) throw new AppError("Wanted post not found", 404);
  if (!post.postedBy.equals(req.user._id) && req.user.role !== "admin") throw new AppError("Forbidden", 403);
  ["title", "description", "budget", "category", "urgency", "status"].forEach((field) => {
    if (req.body[field] !== undefined) post[field] = req.body[field];
  });
  await post.save();
  res.json({ success: true, post });
});

export const deleteWantedPost = asyncHandler(async (req, res) => {
  const post = await WantedPost.findById(req.params.id);
  if (!post) throw new AppError("Wanted post not found", 404);
  if (!post.postedBy.equals(req.user._id) && req.user.role !== "admin") throw new AppError("Forbidden", 403);
  await post.deleteOne();
  res.json({ success: true, message: "Wanted post deleted" });
});
