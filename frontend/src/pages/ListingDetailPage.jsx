import { Bookmark, Flag, MapPin, MessageCircle } from "lucide-react";
import { useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { Badge } from "../components/ui/Badge";
import { Button } from "../components/ui/Button";
import { fallbackImage } from "../lib/constants";
import { currency, dateShort } from "../lib/utils";
import { useListingStore } from "../stores/listingStore";

export function ListingDetailPage() {
  const { id } = useParams();
  const { selectedListing, fetchListing, toggleSave } = useListingStore();

  useEffect(() => {
    fetchListing(id);
  }, [id]);

  if (!selectedListing) return <p className="text-sm text-slate-500">Loading listing...</p>;
  const image = selectedListing.images?.[0]?.url || fallbackImage;

  return (
    <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
      <div>
        <div className="aspect-[4/3] overflow-hidden rounded-md border border-slate-200 bg-white">
          <img src={image} alt={selectedListing.title} className="h-full w-full object-cover" />
        </div>
        <div className="mt-3 grid grid-cols-4 gap-3">
          {(selectedListing.images?.length ? selectedListing.images : [{ url: fallbackImage }]).slice(0, 4).map((item, index) => (
            <img key={item.url + index} src={item.url} alt="" className="aspect-square rounded-md border border-slate-200 object-cover" />
          ))}
        </div>
      </div>
      <aside className="space-y-5">
        <div className="rounded-md border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-wrap gap-2">
            <Badge>{selectedListing.condition}</Badge>
            <Badge tone="slate">{selectedListing.category}</Badge>
            {selectedListing.status === "sold" && <Badge tone="rose">Sold</Badge>}
          </div>
          <h1 className="mt-4 text-3xl font-black text-ink">{selectedListing.title}</h1>
          <p className="mt-2 text-3xl font-black text-campus">{currency(selectedListing.price)}</p>
          <p className="mt-5 whitespace-pre-line text-sm leading-7 text-slate-600">{selectedListing.description}</p>
          <p className="mt-5 flex items-center gap-2 text-sm font-semibold text-slate-600"><MapPin className="h-4 w-4 text-campus" /> {selectedListing.pickupLocation}</p>
          <div className="mt-6 grid gap-2 sm:grid-cols-3">
            <Link to={`/messages?listing=${selectedListing._id}`} className="inline-flex min-h-10 items-center justify-center gap-2 rounded-md bg-campus px-4 py-2 text-sm font-bold text-white sm:col-span-2">
              <MessageCircle className="h-4 w-4" /> Message Seller
            </Link>
            <Button variant="secondary" onClick={() => toggleSave(selectedListing._id)}><Bookmark className="h-4 w-4" /> Save</Button>
          </div>
          <button className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-rose"><Flag className="h-4 w-4" /> Report listing</button>
        </div>
        <div className="rounded-md border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm font-semibold uppercase text-slate-400">Seller</p>
          <h3 className="mt-2 text-xl font-black text-ink">{selectedListing.seller?.fullName}</h3>
          <p className="text-sm text-slate-500">{selectedListing.seller?.department} · {selectedListing.seller?.academicYear}</p>
          <p className="mt-2 text-xs text-slate-400">Joined {dateShort(selectedListing.seller?.createdAt)}</p>
        </div>
      </aside>
    </div>
  );
}
