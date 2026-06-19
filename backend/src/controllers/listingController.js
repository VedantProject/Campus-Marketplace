import Listing from "../models/Listing.js";
import Notification from "../models/Notification.js";
import { AppError } from "../utils/appError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { uploadBufferToCloudinary } from "../utils/uploadToCloudinary.js";

const buildListingQuery = (query) => {
  const filter = {};
  if (query.search) filter.$text = { $search: query.search };
  if (query.category) filter.category = query.category;
  if (query.condition) filter.condition = query.condition;
  if (query.status) filter.status = query.status;
  if (query.minPrice || query.maxPrice) {
    filter.price = {};
    if (query.minPrice) filter.price.$gte = Number(query.minPrice);
    if (query.maxPrice) filter.price.$lte = Number(query.maxPrice);
  }
  return filter;
};

export const getListings = asyncHandler(async (req, res) => {
  const page = Math.max(Number(req.query.page) || 1, 1);
  const limit = Math.min(Number(req.query.limit) || 12, 50);
  const sort = req.query.sort === "oldest" ? { createdAt: 1 } : { createdAt: -1 };
  const filter = buildListingQuery(req.query);
  if (!filter.status) filter.status = "active";

  const [items, total] = await Promise.all([
    Listing.find(filter).populate("seller", "fullName department profilePicture").sort(sort).skip((page - 1) * limit).limit(limit),
    Listing.countDocuments(filter)
  ]);

  res.json({ success: true, items, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
});

export const getListing = asyncHandler(async (req, res) => {
  const listing = await Listing.findByIdAndUpdate(req.params.id, { $inc: { views: 1 } }, { new: true })
    .populate("seller", "fullName department academicYear profilePicture createdAt");
  if (!listing) throw new AppError("Listing not found", 404);
  res.json({ success: true, listing });
});

export const getMyListings = asyncHandler(async (req, res) => {
  const items = await Listing.find({ seller: req.user._id })
    .populate("seller", "fullName department profilePicture")
    .sort({ createdAt: -1 });
  res.json({ success: true, items });
});

export const createListing = asyncHandler(async (req, res) => {
  const images = req.files?.length
    ? await Promise.all(req.files.map((file) => uploadBufferToCloudinary(file.buffer, "campus-marketplace/listings")))
    : [];

  const listing = await Listing.create({ ...req.body, images, seller: req.user._id });
  await listing.populate("seller", "fullName department profilePicture");
  res.status(201).json({ success: true, listing });
});

export const updateListing = asyncHandler(async (req, res) => {
  const listing = await Listing.findById(req.params.id);
  if (!listing) throw new AppError("Listing not found", 404);
  if (!listing.seller.equals(req.user._id) && req.user.role !== "admin") throw new AppError("Forbidden", 403);

  ["title", "description", "price", "category", "condition", "pickupLocation"].forEach((field) => {
    if (req.body[field] !== undefined) listing[field] = req.body[field];
  });

  if (req.files?.length) {
    const uploaded = await Promise.all(req.files.map((file) => uploadBufferToCloudinary(file.buffer, "campus-marketplace/listings")));
    listing.images.push(...uploaded);
  }

  await listing.save();
  await listing.populate("seller", "fullName department profilePicture");
  res.json({ success: true, listing });
});

export const deleteListing = asyncHandler(async (req, res) => {
  const listing = await Listing.findById(req.params.id);
  if (!listing) throw new AppError("Listing not found", 404);
  if (!listing.seller.equals(req.user._id) && req.user.role !== "admin") throw new AppError("Forbidden", 403);
  await listing.deleteOne();
  res.json({ success: true, message: "Listing deleted" });
});

export const markAsSold = asyncHandler(async (req, res) => {
  const listing = await Listing.findById(req.params.id);
  if (!listing) throw new AppError("Listing not found", 404);
  if (!listing.seller.equals(req.user._id) && req.user.role !== "admin") throw new AppError("Forbidden", 403);
  listing.status = "sold";
  await listing.save();

  await Notification.create({
    recipient: listing.seller,
    type: "listing_sold",
    title: "Listing marked sold",
    body: `${listing.title} has been marked as sold.`,
    link: `/listings/${listing._id}`
  });

  res.json({ success: true, listing });
});

export const toggleSaveListing = asyncHandler(async (req, res) => {
  const listing = await Listing.findById(req.params.id);
  if (!listing) throw new AppError("Listing not found", 404);

  const alreadySaved = listing.savedBy.some((id) => id.equals(req.user._id));
  listing.savedBy = alreadySaved ? listing.savedBy.filter((id) => !id.equals(req.user._id)) : [...listing.savedBy, req.user._id];
  await listing.save();

  if (!alreadySaved && !listing.seller.equals(req.user._id)) {
    await Notification.create({
      recipient: listing.seller,
      actor: req.user._id,
      type: "listing_saved",
      title: "Listing saved",
      body: `${req.user.fullName} saved your listing.`,
      link: `/listings/${listing._id}`
    });
  }

  res.json({ success: true, saved: !alreadySaved });
});

export const getWishlist = asyncHandler(async (req, res) => {
  const items = await Listing.find({ savedBy: req.user._id }).populate("seller", "fullName department profilePicture").sort({ createdAt: -1 });
  res.json({ success: true, items });
});
