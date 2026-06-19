import { body } from "express-validator";
import { listingCategories } from "../models/Listing.js";

export const listingValidator = [
  body("title").trim().isLength({ min: 3, max: 120 }).withMessage("Title must be 3-120 characters"),
  body("description").trim().isLength({ min: 10, max: 2000 }).withMessage("Description must be 10-2000 characters"),
  body("price").isFloat({ min: 0 }).withMessage("Price must be zero or more"),
  body("category").isIn(listingCategories).withMessage("Invalid category"),
  body("condition").isIn(["New", "Like New", "Good", "Fair"]).withMessage("Invalid condition"),
  body("pickupLocation").trim().notEmpty().withMessage("Pickup location is required")
];

export const wantedValidator = [
  body("title").trim().isLength({ min: 3, max: 120 }).withMessage("Title must be 3-120 characters"),
  body("description").trim().isLength({ min: 10, max: 1500 }).withMessage("Description must be 10-1500 characters"),
  body("budget").isFloat({ min: 0 }).withMessage("Budget must be zero or more"),
  body("category").isIn(listingCategories).withMessage("Invalid category"),
  body("urgency").isIn(["Urgent", "This Week", "This Month"]).withMessage("Invalid urgency")
];

export const reportValidator = [
  body("reason").isIn(["Spam", "Fake Listing", "Inappropriate Content"]).withMessage("Invalid reason"),
  body("description").optional().trim().isLength({ max: 1000 }).withMessage("Description is too long")
];
