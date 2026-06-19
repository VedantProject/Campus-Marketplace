import Notification from "../models/Notification.js";
import { AppError } from "../utils/appError.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const getNotifications = asyncHandler(async (req, res) => {
  const notifications = await Notification.find({ recipient: req.user._id })
    .populate("actor", "fullName profilePicture")
    .sort({ createdAt: -1 })
    .limit(50);
  res.json({ success: true, notifications });
});

export const markNotificationRead = asyncHandler(async (req, res) => {
  const notification = await Notification.findOne({ _id: req.params.id, recipient: req.user._id });
  if (!notification) throw new AppError("Notification not found", 404);
  notification.readAt = new Date();
  await notification.save();
  res.json({ success: true, notification });
});
