import express from "express";
import { createReport } from "../controllers/reportController.js";
import { protect } from "../middleware/auth.js";
import { validate } from "../middleware/errorHandler.js";
import { reportValidator } from "../validators/listingValidators.js";

const router = express.Router();

router.post("/:targetType/:targetId", protect, reportValidator, validate, createReport);

export default router;
