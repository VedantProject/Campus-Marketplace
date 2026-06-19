import mongoose from "mongoose";
import { env } from "./env.js";

export const connectDB = async () => {
  if (!env.mongoUri) {
    if (env.localStoreEnabled) {
      console.warn("ENABLE_LOCAL_STORE=true. MongoDB Atlas is disabled and data will be stored locally.");
      return;
    }
    throw new Error("MONGO_URI is required");
  }

  mongoose.set("strictQuery", true);
  mongoose.connection.on("connected", () => {
    console.log(`MongoDB connected: ${mongoose.connection.host}/${mongoose.connection.name}`);
  });
  mongoose.connection.on("error", (error) => {
    console.error("MongoDB connection error:", error.message);
  });
  mongoose.connection.on("disconnected", () => {
    console.warn("MongoDB disconnected");
  });
  await mongoose.connect(env.mongoUri, { serverSelectionTimeoutMS: 10000 });
};
