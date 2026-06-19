import { CheckCircle2, Package, Plus, ShoppingBag } from "lucide-react";
import { useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuthStore } from "../stores/authStore";

export function DashboardPage() {
  const { stats, fetchProfile } = useAuthStore();

  useEffect(() => {
    fetchProfile();
  }, []);

  const cards = [
    [Package, "Active Listings", stats?.activeListings || 0],
    [CheckCircle2, "Sold Listings", stats?.soldListings || 0],
    [ShoppingBag, "Wanted Posts", stats?.wantedPosts || 0],
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-black text-ink">Dashboard</h1>
          <p className="mt-1 text-sm text-slate-500">View your account summary and jump back into the marketplace.</p>
        </div>
        <Link to="/marketplace/new" className="inline-flex min-h-10 items-center gap-2 rounded-md bg-campus px-4 py-2 text-sm font-bold text-white"><Plus className="h-4 w-4" /> New Listing</Link>
      </div>
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map(([Icon, label, value]) => (
          <div key={label} className="rounded-md border border-slate-200 bg-white p-5 shadow-sm">
            <Icon className="h-6 w-6 text-campus" />
            <p className="mt-3 text-sm font-semibold text-slate-500">{label}</p>
            <p className="text-3xl font-black text-ink">{value}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
