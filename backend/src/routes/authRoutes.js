import express from "express";
import { getProfile, login, register, updateProfile } from "../controllers/authController.js";
import { protect } from "../middleware/auth.js";
import { validate } from "../middleware/errorHandler.js";
import { upload } from "../middleware/upload.js";
import { loginValidator, registerValidator } from "../validators/authValidators.js";

const router = express.Router();

router.post("/register", upload.single("profilePicture"), registerValidator, validate, register);
router.post("/login", loginValidator, validate, login);
router.get("/profile", protect, getProfile);
router.put("/profile", protect, upload.single("profilePicture"), updateProfile);

export default router;
