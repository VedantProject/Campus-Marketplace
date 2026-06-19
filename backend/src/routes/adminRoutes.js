import express from "express";
import {
  getAdminOverview,
  manageListings,
  manageReports,
  manageUsers,
  manageWantedPosts,
  suspendUser,
  updateReportStatus
} from "../controllers/adminController.js";
import { authorize, protect } from "../middleware/auth.js";

const router = express.Router();

router.use(protect, authorize("admin"));
router.get("/overview", getAdminOverview);
router.get("/users", manageUsers);
router.patch("/users/:id/suspend", suspendUser);
router.get("/listings", manageListings);
router.get("/wanted", manageWantedPosts);
router.get("/reports", manageReports);
router.patch("/reports/:id", updateReportStatus);

export default router;
