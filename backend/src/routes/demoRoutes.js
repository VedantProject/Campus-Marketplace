import bcrypt from "bcryptjs";
import express from "express";
import fs from "fs";
import jwt from "jsonwebtoken";
import path from "path";
import { fileURLToPath } from "url";
import { env } from "../config/env.js";
import { upload } from "../middleware/upload.js";
import { signToken } from "../utils/jwt.js";

const router = express.Router();
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dataDir = path.resolve(__dirname, "../../data");
const dbPath = path.join(dataDir, "local-db.json");

const defaultDb = {
  users: [],
  listings: [],
  wantedPosts: [],
  conversations: [],
  messages: [],
  notifications: [],
  reports: []
};

const ensureDb = () => {
  if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });
  if (!fs.existsSync(dbPath)) fs.writeFileSync(dbPath, JSON.stringify(defaultDb, null, 2));
};

const readDb = () => {
  ensureDb();
  return { ...defaultDb, ...JSON.parse(fs.readFileSync(dbPath, "utf8")) };
};

const writeDb = (db) => {
  ensureDb();
  fs.writeFileSync(dbPath, JSON.stringify(db, null, 2));
};

const id = (prefix) => `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2)}`;

const safeUser = (user) => {
  if (!user) return null;
  const { password, ...rest } = user;
  return rest;
};

const fileToImage = (file, fallbackSeed) => {
  if (!file?.buffer) {
    return { url: `https://api.dicebear.com/8.x/initials/svg?seed=${encodeURIComponent(fallbackSeed)}` };
  }

  return {
    url: `data:${file.mimetype};base64,${file.buffer.toString("base64")}`,
    name: file.originalname
  };
};

const isAllowedEmail = (email) => {
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email || "")) return false;
  if (!env.hasConfiguredEmailDomains && env.demoMode) return true;
  const domain = email.split("@")[1]?.toLowerCase();
  return env.approvedEmailDomains.includes(domain);
};

const auth = (req, res, next) => {
  const token = req.headers.authorization?.startsWith("Bearer ") ? req.headers.authorization.split(" ")[1] : null;
  if (!token) return res.status(401).json({ success: false, message: "Authentication required" });

  try {
    const decoded = jwt.verify(token, env.jwtSecret);
    const db = readDb();
    const user = db.users.find((item) => item._id === decoded.id);
    if (!user || user.status === "suspended") {
      return res.status(401).json({ success: false, message: "Account unavailable" });
    }

    req.db = db;
    req.user = user;
    next();
  } catch {
    res.status(401).json({ success: false, message: "Invalid token" });
  }
};

const admin = (req, res, next) => {
  if (req.user.role !== "admin") return res.status(403).json({ success: false, message: "Admin access required" });
  next();
};

const paginate = (items, page = 1, limit = 12) => ({
  items: items.slice((page - 1) * limit, page * limit),
  pagination: { page, limit, total: items.length, pages: Math.ceil(items.length / limit) || 1 }
});

const enrichListing = (listing, users) => ({
  ...listing,
  seller: safeUser(users.find((user) => user._id === listing.seller))
});

const enrichWantedPost = (post, users) => ({
  ...post,
  postedBy: safeUser(users.find((user) => user._id === post.postedBy))
});

router.post("/auth/register", upload.single("profilePicture"), async (req, res) => {
  const db = readDb();
  const email = req.body.email?.toLowerCase()?.trim();

  if (!isAllowedEmail(email)) {
    const message = env.hasConfiguredEmailDomains
      ? `Email must belong to: ${env.approvedEmailDomains.join(", ")}`
      : "Enter a valid college email address";
    return res.status(422).json({ success: false, message });
  }

  if (!req.body.password || req.body.password.length < 8) {
    return res.status(422).json({ success: false, message: "Password must be at least 8 characters" });
  }

  const exists = db.users.some((user) => user.email === email);
  if (exists) return res.status(409).json({ success: false, message: "Email is already registered" });

  const user = {
    _id: id("user"),
    fullName: req.body.fullName?.trim(),
    email,
    password: await bcrypt.hash(req.body.password, 10),
    department: req.body.department?.trim(),
    academicYear: req.body.academicYear?.trim(),
    role: "student",
    status: "active",
    createdAt: new Date().toISOString(),
    profilePicture: fileToImage(req.file, req.body.fullName || email)
  };

  db.users.push(user);
  writeDb(db);
  res.status(201).json({ success: true, token: signToken(user._id), user: safeUser(user) });
});

router.post("/auth/login", async (req, res) => {
  const db = readDb();
  const user = db.users.find((item) => item.email === req.body.email?.toLowerCase()?.trim());
  if (!user || !(await bcrypt.compare(req.body.password || "", user.password))) {
    return res.status(401).json({ success: false, message: "Invalid email or password" });
  }

  res.json({ success: true, token: signToken(user._id), user: safeUser(user) });
});

router.get("/auth/profile", auth, (req, res) => {
  res.json({
    success: true,
    user: safeUser(req.user),
    stats: {
      activeListings: req.db.listings.filter((item) => item.seller === req.user._id && item.status === "active").length,
      soldListings: req.db.listings.filter((item) => item.seller === req.user._id && item.status === "sold").length,
      wantedPosts: req.db.wantedPosts.filter((item) => item.postedBy === req.user._id).length
    }
  });
});

router.put("/auth/profile", auth, upload.single("profilePicture"), (req, res) => {
  ["fullName", "department", "academicYear"].forEach((field) => {
    if (req.body[field]) req.user[field] = req.body[field].trim();
  });
  if (req.file) req.user.profilePicture = fileToImage(req.file, req.user.fullName);
  writeDb(req.db);
  res.json({ success: true, user: safeUser(req.user) });
});

router.get("/listings", (req, res) => {
  const db = readDb();
  let items = db.listings.map((listing) => enrichListing(listing, db.users));

  if (req.query.search) {
    const query = req.query.search.toLowerCase();
    items = items.filter((item) => `${item.title} ${item.description} ${item.category}`.toLowerCase().includes(query));
  }
  if (req.query.category) items = items.filter((item) => item.category === req.query.category);
  if (req.query.condition) items = items.filter((item) => item.condition === req.query.condition);
  if (req.query.status) items = items.filter((item) => item.status === req.query.status);
  if (req.query.minPrice) items = items.filter((item) => item.price >= Number(req.query.minPrice));
  if (req.query.maxPrice) items = items.filter((item) => item.price <= Number(req.query.maxPrice));
  items.sort((a, b) => req.query.sort === "oldest" ? new Date(a.createdAt) - new Date(b.createdAt) : new Date(b.createdAt) - new Date(a.createdAt));

  res.json({ success: true, ...paginate(items, Number(req.query.page) || 1, Number(req.query.limit) || 12) });
});

router.get("/listings/wishlist/me", auth, (req, res) => {
  const items = req.db.listings
    .filter((item) => item.savedBy.includes(req.user._id))
    .map((listing) => enrichListing(listing, req.db.users));
  res.json({ success: true, items });
});

router.get("/listings/dashboard/me", auth, (req, res) => {
  const items = req.db.listings
    .filter((item) => item.seller === req.user._id)
    .map((listing) => enrichListing(listing, req.db.users));
  res.json({ success: true, items });
});

router.get("/listings/:id", (req, res) => {
  const db = readDb();
  const listing = db.listings.find((item) => item._id === req.params.id);
  if (!listing) return res.status(404).json({ success: false, message: "Listing not found" });
  listing.views += 1;
  writeDb(db);
  res.json({ success: true, listing: enrichListing(listing, db.users) });
});

router.post("/listings", auth, upload.array("images", 6), (req, res) => {
  const listing = {
    _id: id("listing"),
    title: req.body.title,
    description: req.body.description,
    price: Number(req.body.price),
    category: req.body.category,
    condition: req.body.condition,
    pickupLocation: req.body.pickupLocation,
    seller: req.user._id,
    status: "active",
    views: 0,
    savedBy: [],
    images: req.files?.length ? req.files.map((file) => fileToImage(file, req.body.title)) : [],
    createdAt: new Date().toISOString()
  };

  req.db.listings.unshift(listing);
  writeDb(req.db);
  res.status(201).json({ success: true, listing: enrichListing(listing, req.db.users) });
});

router.put("/listings/:id", auth, upload.array("images", 6), (req, res) => {
  const listing = req.db.listings.find((item) => item._id === req.params.id);
  if (!listing) return res.status(404).json({ success: false, message: "Listing not found" });
  if (listing.seller !== req.user._id && req.user.role !== "admin") return res.status(403).json({ success: false, message: "Forbidden" });

  ["title", "description", "category", "condition", "pickupLocation"].forEach((field) => {
    if (req.body[field] !== undefined) listing[field] = req.body[field];
  });
  if (req.body.price !== undefined) listing.price = Number(req.body.price);
  if (req.files?.length) listing.images.push(...req.files.map((file) => fileToImage(file, listing.title)));

  writeDb(req.db);
  res.json({ success: true, listing: enrichListing(listing, req.db.users) });
});

router.delete("/listings/:id", auth, (req, res) => {
  const listing = req.db.listings.find((item) => item._id === req.params.id);
  if (!listing) return res.status(404).json({ success: false, message: "Listing not found" });
  if (listing.seller !== req.user._id && req.user.role !== "admin") return res.status(403).json({ success: false, message: "Forbidden" });
  req.db.listings = req.db.listings.filter((item) => item._id !== req.params.id);
  writeDb(req.db);
  res.json({ success: true, message: "Listing deleted" });
});

router.patch("/listings/:id/sold", auth, (req, res) => {
  const listing = req.db.listings.find((item) => item._id === req.params.id);
  if (!listing) return res.status(404).json({ success: false, message: "Listing not found" });
  if (listing.seller !== req.user._id && req.user.role !== "admin") return res.status(403).json({ success: false, message: "Forbidden" });
  listing.status = "sold";
  writeDb(req.db);
  res.json({ success: true, listing: enrichListing(listing, req.db.users) });
});

router.patch("/listings/:id/save", auth, (req, res) => {
  const listing = req.db.listings.find((item) => item._id === req.params.id);
  if (!listing) return res.status(404).json({ success: false, message: "Listing not found" });
  const saved = !listing.savedBy.includes(req.user._id);
  listing.savedBy = saved ? [...listing.savedBy, req.user._id] : listing.savedBy.filter((userId) => userId !== req.user._id);
  writeDb(req.db);
  res.json({ success: true, saved });
});

router.get("/wanted", (req, res) => {
  const db = readDb();
  let items = db.wantedPosts.map((post) => enrichWantedPost(post, db.users));
  if (req.query.search) {
    const query = req.query.search.toLowerCase();
    items = items.filter((item) => `${item.title} ${item.description} ${item.category}`.toLowerCase().includes(query));
  }
  if (req.query.category) items = items.filter((item) => item.category === req.query.category);
  if (req.query.urgency) items = items.filter((item) => item.urgency === req.query.urgency);
  items.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  res.json({ success: true, ...paginate(items, Number(req.query.page) || 1, Number(req.query.limit) || 12) });
});

router.post("/wanted", auth, (req, res) => {
  const post = {
    _id: id("wanted"),
    title: req.body.title,
    description: req.body.description,
    budget: Number(req.body.budget),
    category: req.body.category,
    urgency: req.body.urgency,
    postedBy: req.user._id,
    status: "open",
    createdAt: new Date().toISOString()
  };
  req.db.wantedPosts.unshift(post);
  const matches = req.db.listings
    .filter((item) => item.category === post.category && item.price <= post.budget * 1.15 && item.status === "active")
    .slice(0, 6)
    .map((listing) => enrichListing(listing, req.db.users));
  writeDb(req.db);
  res.status(201).json({ success: true, post: enrichWantedPost(post, req.db.users), matches });
});

router.put("/wanted/:id", auth, (req, res) => {
  const post = req.db.wantedPosts.find((item) => item._id === req.params.id);
  if (!post) return res.status(404).json({ success: false, message: "Wanted post not found" });
  if (post.postedBy !== req.user._id && req.user.role !== "admin") return res.status(403).json({ success: false, message: "Forbidden" });
  Object.assign(post, req.body, { budget: req.body.budget ? Number(req.body.budget) : post.budget });
  writeDb(req.db);
  res.json({ success: true, post: enrichWantedPost(post, req.db.users) });
});

router.delete("/wanted/:id", auth, (req, res) => {
  const post = req.db.wantedPosts.find((item) => item._id === req.params.id);
  if (!post) return res.status(404).json({ success: false, message: "Wanted post not found" });
  if (post.postedBy !== req.user._id && req.user.role !== "admin") return res.status(403).json({ success: false, message: "Forbidden" });
  req.db.wantedPosts = req.db.wantedPosts.filter((item) => item._id !== req.params.id);
  writeDb(req.db);
  res.json({ success: true, message: "Wanted post deleted" });
});

router.get("/messages/conversations", auth, (req, res) => {
  const conversations = req.db.conversations.filter((item) => item.participants.includes(req.user._id)).map((conversation) => ({
    ...conversation,
    participants: conversation.participants.map((userId) => safeUser(req.db.users.find((user) => user._id === userId))),
    lastMessage: req.db.messages.find((message) => message._id === conversation.lastMessage)
  }));
  res.json({ success: true, conversations });
});

router.post("/messages/conversations", auth, (req, res) => {
  let recipientId = req.body.recipientId;
  let contextType = "direct";
  let contextId = null;

  if (req.body.listing) {
    const listing = req.db.listings.find((item) => item._id === req.body.listing);
    if (!listing) return res.status(404).json({ success: false, message: "Listing not found" });
    recipientId = listing.seller;
    contextType = "listing";
    contextId = listing._id;
  }

  if (req.body.wantedPost) {
    const wantedPost = req.db.wantedPosts.find((item) => item._id === req.body.wantedPost);
    if (!wantedPost) return res.status(404).json({ success: false, message: "Wanted post not found" });
    recipientId = wantedPost.postedBy;
    contextType = "wantedPost";
    contextId = wantedPost._id;
  }

  if (!recipientId || recipientId === req.user._id) {
    return res.status(422).json({ success: false, message: "You cannot start a conversation with yourself" });
  }

  const participantIds = [req.user._id, recipientId].sort();
  let conversation = req.db.conversations.find(
    (item) => [...item.participants].sort().join(":") === participantIds.join(":")
  );
  const recipient = req.db.users.find((item) => item._id === recipientId);
  if (!recipient) return res.status(422).json({ success: false, message: "Another registered student is required to start a conversation" });

  if (!conversation) {
    conversation = {
      _id: id("conversation"),
      participants: [req.user._id, recipient._id],
      contextType: "direct",
      createdAt: new Date().toISOString()
    };
    req.db.conversations.unshift(conversation);
  } else {
    conversation.contextType = contextType;
    conversation.contextId = contextId;
    conversation.listing = contextType === "listing" ? contextId : conversation.listing;
    conversation.wantedPost = contextType === "wantedPost" ? contextId : conversation.wantedPost;
  }

  writeDb(req.db);
  res.status(201).json({ success: true, conversation: { ...conversation, participants: [safeUser(req.user), safeUser(recipient)] } });
});

router.get("/messages/:conversationId", auth, (req, res) => {
  const conversation = req.db.conversations.find((item) => item._id === req.params.conversationId && item.participants.includes(req.user._id));
  if (!conversation) return res.status(404).json({ success: false, message: "Conversation not found" });
  const messages = req.db.messages
    .filter((item) => item.conversation === req.params.conversationId)
    .map((message) => ({ ...message, sender: safeUser(req.db.users.find((user) => user._id === message.sender)) }));
  res.json({ success: true, messages });
});

router.post("/messages", auth, (req, res) => {
  const conversation = req.db.conversations.find((item) => item._id === req.body.conversationId && item.participants.includes(req.user._id));
  if (!conversation) return res.status(404).json({ success: false, message: "Conversation not found" });
  const message = {
    _id: id("message"),
    conversation: req.body.conversationId,
    sender: req.user._id,
    body: req.body.body,
    createdAt: new Date().toISOString()
  };
  req.db.messages.push(message);
  conversation.lastMessage = message._id;
  writeDb(req.db);
  res.status(201).json({ success: true, message: { ...message, sender: safeUser(req.user) } });
});

router.get("/notifications", auth, (req, res) => {
  res.json({ success: true, notifications: req.db.notifications.filter((item) => item.recipient === req.user._id) });
});

router.patch("/notifications/:id/read", auth, (req, res) => {
  const notification = req.db.notifications.find((item) => item._id === req.params.id);
  if (notification) notification.readAt = new Date().toISOString();
  writeDb(req.db);
  res.json({ success: true, notification });
});

router.post("/reports/:targetType/:targetId", auth, (req, res) => {
  const report = {
    _id: id("report"),
    reason: req.body.reason,
    description: req.body.description,
    reporter: req.user._id,
    targetType: req.params.targetType,
    target: req.params.targetId,
    status: "open",
    createdAt: new Date().toISOString()
  };
  req.db.reports.push(report);
  writeDb(req.db);
  res.status(201).json({ success: true, report });
});

router.get("/stats", (_req, res) => {
  const db = readDb();
  const trendingCategories = Object.values(
    db.listings.reduce((acc, item) => {
      acc[item.category] ||= { _id: item.category, views: 0, count: 0 };
      acc[item.category].views += item.views;
      acc[item.category].count += 1;
      return acc;
    }, {})
  ).sort((a, b) => b.views - a.views);

  res.json({
    success: true,
    stats: {
      totalUsers: db.users.length,
      totalListings: db.listings.length,
      totalSoldItems: db.listings.filter((item) => item.status === "sold").length,
      totalWantedRequests: db.wantedPosts.length,
      trendingCategories
    }
  });
});

router.use("/admin", auth, admin);
router.get("/admin/overview", (req, res) => {
  res.json({
    success: true,
    stats: {
      users: req.db.users.length,
      listings: req.db.listings.length,
      soldItems: req.db.listings.filter((item) => item.status === "sold").length,
      wantedRequests: req.db.wantedPosts.length,
      reports: req.db.reports.length
    }
  });
});
router.get("/admin/users", (req, res) => res.json({ success: true, users: req.db.users.map(safeUser) }));
router.patch("/admin/users/:id/suspend", (req, res) => {
  const user = req.db.users.find((item) => item._id === req.params.id);
  if (!user) return res.status(404).json({ success: false, message: "User not found" });
  user.status = user.status === "suspended" ? "active" : "suspended";
  writeDb(req.db);
  res.json({ success: true, user: safeUser(user) });
});
router.get("/admin/listings", (req, res) => res.json({ success: true, listings: req.db.listings.map((listing) => enrichListing(listing, req.db.users)) }));
router.get("/admin/wanted", (req, res) => res.json({ success: true, posts: req.db.wantedPosts.map((post) => enrichWantedPost(post, req.db.users)) }));
router.get("/admin/reports", (req, res) => res.json({ success: true, reports: req.db.reports }));
router.patch("/admin/reports/:id", (req, res) => {
  const report = req.db.reports.find((item) => item._id === req.params.id);
  if (report) report.status = req.body.status || report.status;
  writeDb(req.db);
  res.json({ success: true, report });
});

export default router;
