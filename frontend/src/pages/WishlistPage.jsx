import { useEffect } from "react";
import { ListingCard } from "../components/ListingCard";
import { EmptyState } from "../components/ui/EmptyState";
import { useListingStore } from "../stores/listingStore";

export function WishlistPage() {
  const { wishlist, fetchWishlist } = useListingStore();

  useEffect(() => {
    fetchWishlist();
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-black text-ink">Wishlist</h1>
        <p className="mt-1 text-sm text-slate-500">Listings you saved for later.</p>
      </div>
      {wishlist.length ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {wishlist.map((listing) => <ListingCard key={listing._id} listing={listing} />)}
        </div>
      ) : <EmptyState title="No saved listings" body="Save interesting listings from the marketplace and they will appear here." />}
    </div>
  );
}
