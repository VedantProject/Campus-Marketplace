import { MessageCircle } from "lucide-react";
import { Link } from "react-router-dom";
import { currency, dateShort } from "../lib/utils";
import { useAuthStore } from "../stores/authStore";
import { useWantedStore } from "../stores/wantedStore";
import { Badge } from "./ui/Badge";
import { Button } from "./ui/Button";

export function WantedCard({ post }) {
  const { user } = useAuthStore();
  const { updateWantedPost } = useWantedStore();
  const tone = post.urgency === "Urgent" ? "rose" : post.urgency === "This Week" ? "sun" : "mint";
  const isOwner = String(post.postedBy?._id || post.postedBy) === String(user?._id);

  const handleGotIt = async () => {
    await updateWantedPost(post._id, { ...post, status: "closed" });
  };

  return (
    <article className="rounded-md border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-lg font-bold text-ink">{post.title}</h3>
          <p className="mt-1 text-sm text-slate-500">By {post.postedBy?.fullName || "Student"} · {dateShort(post.createdAt)}</p>
        </div>
        <Badge tone={tone}>{post.urgency}</Badge>
      </div>
      <p className="mt-3 line-clamp-2 text-sm text-slate-600">{post.description}</p>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase text-slate-400">Budget</p>
          <p className="text-xl font-extrabold text-campus">{currency(post.budget)}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {isOwner && (
            <Button variant="secondary" onClick={handleGotIt}>
              Got it
            </Button>
          )}
          <Link to={`/messages?wanted=${post._id}`} className="inline-flex min-h-10 items-center gap-2 rounded-md bg-campus px-4 py-2 text-sm font-semibold text-white">
            <MessageCircle className="h-4 w-4" /> Contact
          </Link>
        </div>
      </div>
    </article>
  );
}
