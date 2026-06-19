import { body } from "express-validator";
import { env } from "../config/env.js";

const approvedDomainMessage = `Email must belong to: ${env.approvedEmailDomains.join(", ")}`;

export const registerValidator = [
  body("fullName").trim().notEmpty().withMessage("Full name is required"),
  body("email")
    .isEmail()
    .withMessage("Valid college email is required")
    .custom((value) => {
      const domain = value.split("@")[1]?.toLowerCase();
      if (!env.approvedEmailDomains.includes(domain)) throw new Error(approvedDomainMessage);
      return true;
    }),
  body("password").isLength({ min: 8 }).withMessage("Password must be at least 8 characters"),
  body("department").trim().notEmpty().withMessage("Department is required"),
  body("academicYear").trim().notEmpty().withMessage("Academic year is required")
];

export const loginValidator = [
  body("email").isEmail().withMessage("Valid email is required"),
  body("password").notEmpty().withMessage("Password is required")
];
