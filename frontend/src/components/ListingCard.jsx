import { Bookmark, MessageCircle } from "lucide-react";
import { Link } from "react-router-dom";
import { fallbackImage } from "../lib/constants";
import { currency, dateShort } from "../lib/utils";
import { useListingStore } from "../stores/listingStore";
import { Badge } from "./ui/Badge";
import { Button } from "./ui/Button";

export function ListingCard({ listing }) {
  const toggleSave = useListingStore((state) => state.toggleSave);
  const image = listing.images?.[0]?.url || fallbackImage;

  return (
    <article className="overflow-hidden rounded-md border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-soft">
      <Link to={`/marketplace/${listing._id}`} className="block aspect-[4/3] overflow-hidden bg-slate-100">
        <img src={image} alt={listing.title} className="h-full w-full object-cover" />
      </Link>
      <div className="space-y-3 p-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <Link to={`/marketplace/${listing._id}`} className="line-clamp-1 font-bold text-ink hover:text-campus">
              {listing.title}
            </Link>
            <p className="mt-1 text-sm text-slate-500">{listing.seller?.fullName || "Student"} · {dateShort(listing.createdAt)}</p>
          </div>
          <p className="font-extrabold text-campus">{currency(listing.price)}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Badge>{listing.condition}</Badge>
          <Badge tone={listing.category === "Semester Move-Out Sale" ? "sun" : "slate"}>{listing.category}</Badge>
        </div>
        <div className="flex gap-2">
          <Button className="flex-1" onClick={() => toggleSave(listing._id)} variant="secondary" title="Save listing">
            <Bookmark className="h-4 w-4" /> Save
          </Button>
          <Link to={`/messages?listing=${listing._id}`} className="inline-flex min-h-10 flex-1 items-center justify-center gap-2 rounded-md bg-campus px-4 py-2 text-sm font-semibold text-white">
            <MessageCircle className="h-4 w-4" /> Message
          </Link>
        </div>
      </div>
    </article>
  );
}
