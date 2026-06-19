import express from "express";
import { createWantedPost, deleteWantedPost, getWantedPosts, updateWantedPost } from "../controllers/wantedController.js";
import { protect } from "../middleware/auth.js";
import { validate } from "../middleware/errorHandler.js";
import { wantedValidator } from "../validators/listingValidators.js";

const router = express.Router();

router.get("/", getWantedPosts);
router.post("/", protect, wantedValidator, validate, createWantedPost);
router.put("/:id", protect, wantedValidator, validate, updateWantedPost);
router.delete("/:id", protect, deleteWantedPost);

export default router;
