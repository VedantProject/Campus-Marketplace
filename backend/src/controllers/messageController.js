import Conversation from "../models/Conversation.js";
import Listing from "../models/Listing.js";
import Message from "../models/Message.js";
import Notification from "../models/Notification.js";
import User from "../models/User.js";
import WantedPost from "../models/WantedPost.js";
import { AppError } from "../utils/appError.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const getParticipantsKey = (ids) => ids.map(String).sort().join(":");

const buildConversationCreatePayload = (participants, participantsKey, contextType, contextId) => ({
  participants,
  participantsKey,
  contextType,
  contextId,
  ...(contextType === "listing" ? { listing: contextId } : {}),
  ...(contextType === "wantedPost" ? { wantedPost: contextId } : {})
});

const applyConversationContext = (conversation, contextType, contextId) => {
  conversation.contextType = contextType;
  conversation.contextId = contextId;

  if (contextType === "listing") {
    conversation.listing = contextId;
    conversation.wantedPost = undefined;
  } else if (contextType === "wantedPost") {
    conversation.wantedPost = contextId;
    conversation.listing = undefined;
  } else {
    conversation.listing = undefined;
    conversation.wantedPost = undefined;
  }
};

const populateConversation = (query) =>
  query
    .populate("participants", "fullName profilePicture department lastSeenAt")
    .populate("listing", "title price images seller")
    .populate("wantedPost", "title budget postedBy")
    .populate({ path: "lastMessage", populate: { path: "sender", select: "fullName profilePicture" } });

const consolidateDuplicateConversations = async (userId) => {
  const conversations = await Conversation.find({ participants: userId }).sort({ updatedAt: -1 });
  const grouped = conversations.reduce((acc, conversation) => {
    const key = conversation.participantsKey || getParticipantsKey(conversation.participants);
    acc[key] ||= [];
    acc[key].push(conversation);
    return acc;
  }, {});

  for (const group of Object.values(grouped)) {
    if (group.length < 2) continue;

    const [canonical, ...duplicates] = group;
    const duplicateIds = duplicates.map((conversation) => conversation._id);
    await Message.updateMany({ conversation: { $in: duplicateIds } }, { $set: { conversation: canonical._id } });
    const lastMessage = await Message.findOne({ conversation: canonical._id }).sort({ createdAt: -1 });
    canonical.lastMessage = lastMessage?._id;
    canonical.participantsKey = canonical.participantsKey || getParticipantsKey(canonical.participants);
    await canonical.save();
    await Conversation.deleteMany({ _id: { $in: duplicateIds } });
    console.info(`Merged ${duplicateIds.length} duplicate conversation(s) into ${canonical._id}`);
  }
};

export const getConversations = asyncHandler(async (req, res) => {
  await consolidateDuplicateConversations(req.user._id);
  const conversations = await populateConversation(Conversation.find({ participants: req.user._id }).sort({ updatedAt: -1 }));
  res.json({ success: true, conversations });
});

export const startConversation = asyncHandler(async (req, res) => {
  const { recipientId, listing, wantedPost } = req.body;
  let resolvedRecipientId = recipientId;
  let contextType = "direct";
  let contextId = null;

  if (listing) {
    const listingDoc = await Listing.findById(listing).select("seller title");
    if (!listingDoc) throw new AppError("Listing not found", 404);
    resolvedRecipientId = String(listingDoc.seller);
    contextType = "listing";
    contextId = listingDoc._id;
  }

  if (wantedPost) {
    const wantedDoc = await WantedPost.findById(wantedPost).select("postedBy title");
    if (!wantedDoc) throw new AppError("Wanted post not found", 404);
    resolvedRecipientId = String(wantedDoc.postedBy);
    contextType = "wantedPost";
    contextId = wantedDoc._id;
  }

  if (!resolvedRecipientId || resolvedRecipientId === String(req.user._id)) {
    throw new AppError("You cannot start a conversation with yourself", 422);
  }

  const participants = [req.user._id, resolvedRecipientId];
  const participantsKey = getParticipantsKey(participants);

  const recipient = await User.findById(resolvedRecipientId);
  if (!recipient) throw new AppError("Recipient not found", 404);

  await consolidateDuplicateConversations(req.user._id);

  let conversation = await Conversation.findOne({ participantsKey });
  let created = false;

  if (!conversation) {
    try {
      conversation = await Conversation.create(
        buildConversationCreatePayload(participants, participantsKey, contextType, contextId)
      );
      created = true;
    } catch (error) {
      if (error.code !== 11000) throw error;
      conversation = await Conversation.findOne({ participantsKey });
      if (!conversation) throw error;
    }
  }

  if (!created) {
    applyConversationContext(conversation, contextType, contextId);
    await conversation.save();
  }

  await conversation.populate("participants", "fullName profilePicture department lastSeenAt");
  await conversation.populate("listing", "title price images seller");
  await conversation.populate("wantedPost", "title budget postedBy");
  console.info(
    `Conversation opened: ${conversation._id} context=${contextType}:${contextId || "direct"} participants=${participantsKey}`
  );
  res.status(201).json({ success: true, conversation });
});

export const getMessages = asyncHandler(async (req, res) => {
  const conversation = await Conversation.findOne({ _id: req.params.conversationId, participants: req.user._id });
  if (!conversation) throw new AppError("Conversation not found", 404);

  const messages = await Message.find({ conversation: conversation._id }).populate("sender", "fullName profilePicture").sort({ createdAt: 1 });
  conversation.unreadCounts.set(String(req.user._id), 0);
  await conversation.save();
  res.json({ success: true, messages });
});

export const sendMessage = asyncHandler(async (req, res) => {
  const conversation = await Conversation.findOne({ _id: req.body.conversationId, participants: req.user._id });
  if (!conversation) throw new AppError("Conversation not found", 404);

  const message = await Message.create({
    conversation: conversation._id,
    sender: req.user._id,
    body: req.body.body,
    readBy: [req.user._id]
  });
  console.info(`Message saved: ${message._id} conversation=${conversation._id} sender=${req.user._id}`);

  const recipients = conversation.participants.filter((id) => !id.equals(req.user._id));
  recipients.forEach((id) => conversation.unreadCounts.set(String(id), (conversation.unreadCounts.get(String(id)) || 0) + 1));
  conversation.lastMessage = message._id;
  await conversation.save();

  await Notification.insertMany(
    recipients.map((recipient) => ({
      recipient,
      actor: req.user._id,
      type: "message",
      title: "New message",
      body: `${req.user.fullName}: ${message.body.slice(0, 90)}`,
      link: `/messages/${conversation._id}`
    }))
  );

  await message.populate("sender", "fullName profilePicture");
  req.app.get("io")?.to(recipients.map(String)).emit("message:new", { conversationId: conversation._id, message });
  res.status(201).json({ success: true, message });
});
