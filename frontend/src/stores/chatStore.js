import { io } from "socket.io-client";
import { create } from "zustand";
import { SOCKET_URL, api } from "../lib/api";

let socket;
let socketToken;
let socketConnecting = false;

const sameId = (a, b) => String(a) === String(b);

const uniqueMessages = (messages) => {
  const seen = new Set();
  return messages.filter((message) => {
    const key = String(message._id);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
};

const appendMessageOnce = (messages, message) => {
  if (!message?._id || messages.some((item) => sameId(item._id, message._id))) return messages;
  return [...messages, message];
};

const upsertConversation = (conversations, conversation) => {
  const next = conversations.some((item) => sameId(item._id, conversation._id))
    ? conversations.map((item) => (sameId(item._id, conversation._id) ? { ...item, ...conversation } : item))
    : [conversation, ...conversations];

  return next.sort((a, b) => new Date(b.updatedAt || b.createdAt || 0) - new Date(a.updatedAt || a.createdAt || 0));
};

const updateConversationLastMessage = (conversations, conversationId, message) =>
  conversations
    .map((conversation) =>
      sameId(conversation._id, conversationId)
        ? { ...conversation, lastMessage: message, updatedAt: message.createdAt || new Date().toISOString() }
        : conversation
    )
    .sort((a, b) => new Date(b.updatedAt || b.createdAt || 0) - new Date(a.updatedAt || a.createdAt || 0));

export const useChatStore = create((set, get) => ({
  conversations: [],
  selectedConversation: null,
  messages: [],
  onlineUsers: new Set(),
  sending: false,
  connectSocket: (token) => {
    if (!token) return;
    if ((socket?.connected || socketConnecting) && socketToken === token) return;
    if (socket && socketToken !== token) {
      socket.removeAllListeners();
      socket.disconnect();
      socket = null;
    }

    socketToken = token;
    socketConnecting = true;
    socket = io(SOCKET_URL, { auth: { token } });
    socket.on("connect", () => {
      socketConnecting = false;
      const selectedId = get().selectedConversation?._id;
      if (selectedId) socket.emit("conversation:join", selectedId);
    });
    socket.on("connect_error", () => {
      socketConnecting = false;
    });
    socket.on("disconnect", () => {
      socketConnecting = false;
    });
    socket.on("message:new", ({ conversationId, message }) => {
      if (sameId(get().selectedConversation?._id, conversationId)) {
        set((state) => ({ messages: appendMessageOnce(state.messages, message) }));
      }
      set((state) => ({
        conversations: updateConversationLastMessage(state.conversations, conversationId, message)
      }));
    });
    socket.on("user:online", ({ userId }) => set((state) => ({ onlineUsers: new Set([...state.onlineUsers, userId]) })));
    socket.on("user:offline", ({ userId }) =>
      set((state) => {
        const next = new Set(state.onlineUsers);
        next.delete(userId);
        return { onlineUsers: next };
      })
    );
  },
  fetchConversations: async () => {
    const { data } = await api.get("/messages/conversations", { silent: true });
    set({
      conversations: [...data.conversations].sort(
        (a, b) => new Date(b.updatedAt || b.createdAt || 0) - new Date(a.updatedAt || a.createdAt || 0)
      )
    });
  },
  startConversation: async (payload) => {
    const { data } = await api.post("/messages/conversations", payload);
    set((state) => {
      return {
        selectedConversation: data.conversation,
        conversations: upsertConversation(state.conversations, data.conversation)
      };
    });
    socket?.emit("conversation:join", data.conversation._id);
    return data.conversation;
  },
  fetchMessages: async (conversationId) => {
    const { data } = await api.get(`/messages/${conversationId}`, { silent: true });
    set({ messages: uniqueMessages(data.messages) });
    socket?.emit("conversation:join", conversationId);
  },
  sendMessage: async (conversationId, body) => {
    if (get().sending) return;
    set({ sending: true });
    try {
      const { data } = await api.post("/messages", { conversationId, body });
      set((state) => ({
        messages: appendMessageOnce(state.messages, data.message),
        conversations: updateConversationLastMessage(state.conversations, conversationId, data.message)
      }));
    } finally {
      set({ sending: false });
    }
  }
}));
