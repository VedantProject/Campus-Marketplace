import express from "express";
import { body } from "express-validator";
import { getConversations, getMessages, sendMessage, startConversation } from "../controllers/messageController.js";
import { protect } from "../middleware/auth.js";
import { validate } from "../middleware/errorHandler.js";

const router = express.Router();

router.get("/conversations", protect, getConversations);
router.post(
  "/conversations",
  protect,
  [
    body("recipientId").optional().isMongoId().withMessage("Invalid recipient"),
    body("listing").optional().isMongoId().withMessage("Invalid listing"),
    body("wantedPost").optional().isMongoId().withMessage("Invalid wanted post")
  ],
  validate,
  startConversation
);
router.get("/:conversationId", protect, getMessages);
router.post("/", protect, [body("conversationId").notEmpty(), body("body").trim().notEmpty().isLength({ max: 2000 })], validate, sendMessage);

export default router;
