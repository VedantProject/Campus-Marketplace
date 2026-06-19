import jwt from "jsonwebtoken";
import User from "../models/User.js";
import Conversation from "../models/Conversation.js";
import { env } from "../config/env.js";

export const configureSocket = (io) => {
  if (env.demoMode) {
    io.on("connection", (socket) => {
      const userId = socket.handshake.auth?.token || "demo-user";
      socket.join(String(userId));
      socket.on("conversation:join", (conversationId) => socket.join(conversationId));
      socket.on("typing", ({ conversationId }) => socket.to(conversationId).emit("typing", { conversationId, userId }));
    });
    return;
  }

  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      if (!token) return next(new Error("Authentication required"));
      const decoded = jwt.verify(token, env.jwtSecret);
      const user = await User.findById(decoded.id).select("-password");
      if (!user) return next(new Error("User not found"));
      socket.user = user;
      next();
    } catch (error) {
      next(error);
    }
  });

  io.on("connection", async (socket) => {
    socket.join(String(socket.user._id));
    socket.broadcast.emit("user:online", { userId: socket.user._id });

    await User.findByIdAndUpdate(socket.user._id, { lastSeenAt: new Date() });

    socket.on("typing", async ({ conversationId }) => {
      const conversation = await Conversation.findOne({ _id: conversationId, participants: socket.user._id }).select("_id");
      if (!conversation) return;
      socket.to(String(conversation._id)).emit("typing", { conversationId, userId: socket.user._id });
    });

    socket.on("conversation:join", async (conversationId) => {
      const conversation = await Conversation.findOne({ _id: conversationId, participants: socket.user._id }).select("_id");
      if (!conversation) {
        socket.emit("conversation:error", { conversationId, message: "Not authorized for this conversation" });
        return;
      }
      socket.join(String(conversation._id));
    });

    socket.on("disconnect", async () => {
      await User.findByIdAndUpdate(socket.user._id, { lastSeenAt: new Date() });
      socket.broadcast.emit("user:offline", { userId: socket.user._id });
    });
  });
};
