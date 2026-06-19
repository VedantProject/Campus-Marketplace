import Report from "../models/Report.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const modelByTarget = {
  listing: "Listing",
  wantedPost: "WantedPost",
  user: "User"
};

export const createReport = asyncHandler(async (req, res) => {
  const report = await Report.create({
    reporter: req.user._id,
    reason: req.body.reason,
    description: req.body.description,
    targetType: req.params.targetType,
    targetModel: modelByTarget[req.params.targetType],
    target: req.params.targetId
  });
  res.status(201).json({ success: true, report });
});
