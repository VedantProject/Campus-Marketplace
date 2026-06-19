import mongoose from "mongoose";

const conversationSchema = new mongoose.Schema(
  {
    participants: [{ type: mongoose.Schema.Types.ObjectId, ref: "User", required: true }],
    participantsKey: { type: String, required: true, index: true },
    contextType: { type: String, enum: ["listing", "wantedPost", "direct"], default: "direct" },
    contextId: { type: mongoose.Schema.Types.ObjectId },
    listing: { type: mongoose.Schema.Types.ObjectId, ref: "Listing" },
    wantedPost: { type: mongoose.Schema.Types.ObjectId, ref: "WantedPost" },
    lastMessage: { type: mongoose.Schema.Types.ObjectId, ref: "Message" },
    unreadCounts: {
      type: Map,
      of: Number,
      default: {}
    }
  },
  { timestamps: true }
);

conversationSchema.index({ participants: 1 });
conversationSchema.index({ participantsKey: 1 }, { unique: true });
conversationSchema.index({ updatedAt: -1 });

conversationSchema.pre("validate", function setConversationKeys(next) {
  if (!this.participantsKey && this.participants?.length) {
    this.participantsKey = this.participants.map(String).sort().join(":");
  }
  next();
});

export default mongoose.model("Conversation", conversationSchema);
