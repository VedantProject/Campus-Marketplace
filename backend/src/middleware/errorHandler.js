import { validationResult } from "express-validator";
import { env } from "../config/env.js";

export const validate = (req, _res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const message = errors.array().map((error) => error.msg).join(", ");
    const err = new Error(message);
    err.statusCode = 422;
    return next(err);
  }
  next();
};

export const notFound = (req, _res, next) => {
  const err = new Error(`Route not found: ${req.originalUrl}`);
  err.statusCode = 404;
  next(err);
};

export const errorHandler = (err, _req, res, _next) => {
  const statusCode = err.statusCode || 500;
  res.status(statusCode).json({
    success: false,
    message: err.message || "Something went wrong",
    stack: env.nodeEnv === "production" ? undefined : err.stack
  });
};
