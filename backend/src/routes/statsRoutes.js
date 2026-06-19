import express from "express";
import { getCampusStats } from "../controllers/statsController.js";

const router = express.Router();

router.get("/", getCampusStats);

export default router;
