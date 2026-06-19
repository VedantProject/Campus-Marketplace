import { Send } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import { useSearchParams } from "react-router-dom";
import { Button } from "../components/ui/Button";
import { Input } from "../components/ui/Input";
import { dateShort } from "../lib/utils";
import { useAuthStore } from "../stores/authStore";
import { useChatStore } from "../stores/chatStore";

export function MessagesPage() {
  const [params] = useSearchParams();
  const contextKey = params.get("listing") ? `listing:${params.get("listing")}` : params.get("wanted") ? `wanted:${params.get("wanted")}` : "";
  const openedContextRef = useRef("");
  const messagesEndRef = useRef(null);
  const [body, setBody] = useState("");
  const { token, user } = useAuthStore();
  const { conversations, selectedConversation, messages, sending, connectSocket, fetchConversations, fetchMessages, sendMessage, startConversation } = useChatStore();
  const selectedPeer = selectedConversation?.participants?.find((participant) => participant._id !== user?._id);
  const selectedPeerAvatar = selectedPeer?.profilePicture?.url || `https://api.dicebear.com/8.x/initials/svg?seed=${encodeURIComponent(selectedPeer?.fullName || "Student")}`;

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
    });

    return () => cancelAnimationFrame(frame);
  }, [selectedConversation?._id, messages.length]);

  useEffect(() => {
    if (!token) return;
    connectSocket(token);
    fetchConversations();
  }, [token]);

  useEffect(() => {
    if (!contextKey && conversations[0] && !selectedConversation) {
      useChatStore.setState({ selectedConversation: conversations[0] });
      fetchMessages(conversations[0]._id);
    }
  }, [conversations, contextKey, selectedConversation, fetchMessages]);

  useEffect(() => {
    const openConversation = async () => {
      if (!contextKey || openedContextRef.current === contextKey) return;
      openedContextRef.current = contextKey;

      try {
        const listing = params.get("listing");
        const wantedPost = params.get("wanted");
        const conversation = await startConversation(listing ? { listing } : { wantedPost });
        await fetchMessages(conversation._id);
        await fetchConversations();
      } catch (error) {
        openedContextRef.current = "";
        const message = error.response?.data?.message || "Could not start this conversation";
        toast.error(message);
      }
    };

    openConversation();
  }, [contextKey, params, startConversation, fetchMessages, fetchConversations]);

  const submit = async (event) => {
    event.preventDefault();
    if (!body.trim() || !selectedConversation) return;
    await sendMessage(selectedConversation._id, body.trim());
    setBody("");
  };

  return (
    <div className="grid min-h-[70vh] overflow-hidden rounded-md border border-slate-200 bg-white shadow-sm lg:grid-cols-[330px_1fr]">
      <aside className="border-b border-slate-200 lg:border-b-0 lg:border-r">
        <div className="p-4">
          <h1 className="text-2xl font-black text-ink">Messages</h1>
          {(params.get("listing") || params.get("wanted")) && <p className="mt-1 text-xs text-slate-500">Opening the conversation for this marketplace post.</p>}
        </div>
        <div className="divide-y divide-slate-100">
          {conversations.map((conversation) => {
            const peer = conversation.participants?.find((item) => item._id !== user?._id);
            const avatar = peer?.profilePicture?.url || `https://api.dicebear.com/8.x/initials/svg?seed=${encodeURIComponent(peer?.fullName || "Student")}`;
            const lastMessage = conversation.lastMessage?.body || "No messages yet";
            return (
              <button
                key={conversation._id}
                className={`flex w-full items-center gap-3 p-4 text-left transition hover:bg-slate-50 ${selectedConversation?._id === conversation._id ? "bg-campus/10" : ""}`}
                onClick={() => {
                  useChatStore.setState({ selectedConversation: conversation });
                  fetchMessages(conversation._id);
                }}
              >
                <img src={avatar} alt={peer?.fullName || "Student"} className="h-11 w-11 shrink-0 rounded-full border border-slate-200 object-cover" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-bold text-ink">{peer?.fullName || "Student"}</span>
                  <span className="mt-1 block truncate text-sm text-slate-500">{lastMessage}</span>
                </span>
              </button>
            );
          })}
        </div>
      </aside>
      <section className="flex h-[70vh] min-h-0 flex-col overflow-hidden">
        <div className="flex items-center gap-3 border-b border-slate-200 p-4">
          {selectedConversation ? (
            <>
              <img src={selectedPeerAvatar} alt={selectedPeer?.fullName || "Student"} className="h-10 w-10 shrink-0 rounded-full border border-slate-200 object-cover" />
              <div className="min-w-0">
                <h2 className="truncate font-black text-ink">{selectedPeer?.fullName || "Student"}</h2>
              </div>
            </>
          ) : (
            <h2 className="font-black text-ink">Select a conversation</h2>
          )}
        </div>
        <div className="flex-1 min-h-0 space-y-3 overflow-y-auto bg-slate-50 p-4">
          {messages.map((message) => {
            const mine = message.sender?._id === user?._id || message.sender === user?._id;
            return (
              <div key={message._id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
                <div className={`max-w-[78%] rounded-md px-4 py-2 ${mine ? "bg-campus text-white" : "bg-white text-ink shadow-sm"}`}>
                  <p className="text-sm">{message.body}</p>
                  <p className={`mt-1 text-[11px] ${mine ? "text-white/70" : "text-slate-400"}`}>{dateShort(message.createdAt)}</p>
                </div>
              </div>
            );
          })}
          <div ref={messagesEndRef} />
        </div>
        <form onSubmit={submit} className="shrink-0 border-t border-slate-200 p-4">
          <div className="flex gap-2">
            <Input value={body} onChange={(e) => setBody(e.target.value)} placeholder="Write a message" disabled={!selectedConversation || sending} />
            <Button disabled={!selectedConversation || !body.trim()} loading={sending}><Send className="h-4 w-4" /> Send</Button>
          </div>
        </form>
      </section>
    </div>
  );
}
