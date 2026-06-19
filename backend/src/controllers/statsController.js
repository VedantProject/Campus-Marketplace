import Listing from "../models/Listing.js";
import User from "../models/User.js";
import WantedPost from "../models/WantedPost.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const getCampusStats = asyncHandler(async (_req, res) => {
  const [totalUsers, totalListings, totalSoldItems, totalWantedRequests, trendingCategories] = await Promise.all([
    User.countDocuments({ status: "active" }),
    Listing.countDocuments(),
    Listing.countDocuments({ status: "sold" }),
    WantedPost.countDocuments(),
    Listing.aggregate([
      { $group: { _id: "$category", views: { $sum: "$views" }, count: { $sum: 1 } } },
      { $sort: { views: -1, count: -1 } },
      { $limit: 6 }
    ])
  ]);

  res.json({ success: true, stats: { totalUsers, totalListings, totalSoldItems, totalWantedRequests, trendingCategories } });
});
