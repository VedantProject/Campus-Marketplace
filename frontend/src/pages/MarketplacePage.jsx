import { Plus, Search } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ListingCard } from "../components/ListingCard";
import { EmptyState } from "../components/ui/EmptyState";
import { Input } from "../components/ui/Input";
import { Select } from "../components/ui/Select";
import { categories, conditions } from "../lib/constants";
import { useListingStore } from "../stores/listingStore";

export function MarketplacePage() {
  const { listings, loading, fetchListings } = useListingStore();
  const [filters, setFilters] = useState({ search: "", category: "", condition: "", sort: "newest" });

  useEffect(() => {
    fetchListings(filters);
  }, []);

  const submit = (event) => {
    event.preventDefault();
    fetchListings(filters);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-black text-ink">Marketplace</h1>
          <p className="mt-1 text-sm text-slate-500">Find books, essentials, electronics, cycles, and move-out deals.</p>
        </div>
        <Link to="/marketplace/new" className="inline-flex min-h-10 items-center gap-2 rounded-md bg-campus px-4 py-2 text-sm font-bold text-white">
          <Plus className="h-4 w-4" /> Create Listing
        </Link>
      </div>
      <form onSubmit={submit} className="grid gap-3 rounded-md border border-slate-200 bg-white p-4 shadow-sm md:grid-cols-[1fr_180px_160px_140px]">
        <Input placeholder="Search title or description" value={filters.search} onChange={(e) => setFilters({ ...filters, search: e.target.value })} />
        <Select value={filters.category} onChange={(e) => setFilters({ ...filters, category: e.target.value })}>
          <option value="">All categories</option>
          {categories.map((item) => <option key={item}>{item}</option>)}
        </Select>
        <Select value={filters.condition} onChange={(e) => setFilters({ ...filters, condition: e.target.value })}>
          <option value="">Any condition</option>
          {conditions.map((item) => <option key={item}>{item}</option>)}
        </Select>
        <button className="inline-flex min-h-10 items-center justify-center gap-2 rounded-md bg-ink px-4 py-2 text-sm font-bold text-white"><Search className="h-4 w-4" /> Search</button>
      </form>
      {loading ? <p className="text-sm text-slate-500">Loading listings...</p> : listings.length ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {listings.map((listing) => <ListingCard key={listing._id} listing={listing} />)}
        </div>
      ) : <EmptyState title="No listings found" body="Try a different search or be the first to sell something useful." />}
    </div>
  );
}
