import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const backendRoot = path.resolve(__dirname, "../..");
const envPath = path.join(backendRoot, ".env");
const result = dotenv.config({ path: envPath });

if (result.error) {
  console.warn(`No backend .env file found at ${envPath}`);
} else {
  console.log(`Loaded environment variables from ${envPath}`);
}

const localStoreEnabled = process.env.ENABLE_LOCAL_STORE === "true";

export const env = {
  nodeEnv: process.env.NODE_ENV || "development",
  port: process.env.PORT || 5000,
  clientUrl: process.env.CLIENT_URL || "http://localhost:5173",
  mongoUri: process.env.MONGO_URI,
  localStoreEnabled,
  demoMode: localStoreEnabled,
  jwtSecret: process.env.JWT_SECRET || "dev-secret-change-me",
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "7d",
  hasConfiguredEmailDomains: Boolean(process.env.APPROVED_EMAIL_DOMAINS),
  approvedEmailDomains: (process.env.APPROVED_EMAIL_DOMAINS || "college.edu")
    .split(",")
    .map((domain) => domain.trim().toLowerCase())
    .filter(Boolean),
  cloudinary: {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME,
    apiKey: process.env.CLOUDINARY_API_KEY,
    apiSecret: process.env.CLOUDINARY_API_SECRET
  }
};

export const validateEnv = () => {
  if (!env.mongoUri && !env.localStoreEnabled) {
    throw new Error("MONGO_URI is required. Create backend/.env from backend/.env.example or set ENABLE_LOCAL_STORE=true for local-only development.");
  }
};
