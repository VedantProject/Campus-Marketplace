import User from "../models/User.js";
import Listing from "../models/Listing.js";
import WantedPost from "../models/WantedPost.js";
import { AppError } from "../utils/appError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { signToken } from "../utils/jwt.js";
import { uploadBufferToCloudinary } from "../utils/uploadToCloudinary.js";

const authResponse = (res, user, statusCode = 200) => {
  const token = signToken(user._id);
  res.status(statusCode).json({ success: true, token, user: user.toSafeObject ? user.toSafeObject() : user });
};

export const register = asyncHandler(async (req, res) => {
  const exists = await User.findOne({ email: req.body.email.toLowerCase() });
  if (exists) throw new AppError("Email is already registered", 409);

  let profilePicture;
  if (req.file) {
    profilePicture = await uploadBufferToCloudinary(req.file.buffer, "campus-marketplace/profiles");
  }

  const user = await User.create({ ...req.body, email: req.body.email.toLowerCase(), profilePicture });
  authResponse(res, user, 201);
});

export const login = asyncHandler(async (req, res) => {
  const user = await User.findOne({ email: req.body.email.toLowerCase() }).select("+password");
  if (!user || !(await user.comparePassword(req.body.password))) {
    throw new AppError("Invalid email or password", 401);
  }
  if (user.status === "suspended") throw new AppError("Your account is suspended", 403);
  user.lastSeenAt = new Date();
  await user.save();
  authResponse(res, user);
});

export const getProfile = asyncHandler(async (req, res) => {
  const [activeListings, soldListings, wantedPosts] = await Promise.all([
    Listing.countDocuments({ seller: req.user._id, status: "active" }),
    Listing.countDocuments({ seller: req.user._id, status: "sold" }),
    WantedPost.countDocuments({ postedBy: req.user._id, status: "open" })
  ]);

  res.json({
    success: true,
    user: req.user,
    stats: { activeListings, soldListings, wantedPosts }
  });
});

export const updateProfile = asyncHandler(async (req, res) => {
  const allowed = ["fullName", "department", "academicYear"];
  allowed.forEach((field) => {
    if (req.body[field] !== undefined) req.user[field] = req.body[field];
  });

  if (req.file) {
    req.user.profilePicture = await uploadBufferToCloudinary(req.file.buffer, "campus-marketplace/profiles");
  }

  await req.user.save();
  res.json({ success: true, user: req.user });
});
