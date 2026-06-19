import express from "express";
import {
  createListing,
  deleteListing,
  getListing,
  getListings,
  getMyListings,
  getWishlist,
  markAsSold,
  toggleSaveListing,
  updateListing
} from "../controllers/listingController.js";
import { protect } from "../middleware/auth.js";
import { validate } from "../middleware/errorHandler.js";
import { upload } from "../middleware/upload.js";
import { listingValidator } from "../validators/listingValidators.js";

const router = express.Router();

router.get("/", getListings);
router.get("/wishlist/me", protect, getWishlist);
router.get("/dashboard/me", protect, getMyListings);
router.get("/:id", getListing);
router.post("/", protect, upload.array("images", 6), listingValidator, validate, createListing);
router.put("/:id", protect, upload.array("images", 6), listingValidator, validate, updateListing);
router.delete("/:id", protect, deleteListing);
router.patch("/:id/sold", protect, markAsSold);
router.patch("/:id/save", protect, toggleSaveListing);

export default router;
