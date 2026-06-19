import { ArrowRight, BadgeCheck, MessageCircle, ShieldCheck, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../lib/api";
import { Button } from "../components/ui/Button";
import { Badge } from "../components/ui/Badge";

const heroImage = "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&w=1600&q=85";

export function HomePage() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    api.get("/stats", { silent: true }).then(({ data }) => setStats(data.stats)).catch(() => {});
  }, []);

  return (
    <div className="space-y-10">
      <section className="relative min-h-[70vh] overflow-hidden rounded-md bg-ink">
        <img src={heroImage} alt="Students on campus" className="absolute inset-0 h-full w-full object-cover opacity-70" />
        <div className="absolute inset-0 bg-gradient-to-r from-ink/85 via-ink/55 to-transparent" />
        <div className="relative flex min-h-[70vh] max-w-3xl flex-col justify-center px-6 py-12 sm:px-10">
          <Badge tone="sun" className="w-fit">Verified campus-only marketplace</Badge>
          <h1 className="mt-5 text-4xl font-black leading-tight text-white sm:text-6xl">Campus Marketplace</h1>
          <p className="mt-5 max-w-2xl text-lg leading-8 text-white/90">
            Buy, sell, request, and chat with verified students from your college community. No payment gateway, no platform cuts, just simple student-to-student exchange.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link to="/marketplace" className="inline-flex min-h-11 items-center gap-2 rounded-md bg-white px-5 py-3 text-sm font-bold text-ink">
              Browse marketplace <ArrowRight className="h-4 w-4" />
            </Link>
            <Link to="/wanted" className="inline-flex min-h-11 items-center gap-2 rounded-md bg-campus px-5 py-3 text-sm font-bold text-white">
              View wanted posts
            </Link>
          </div>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          ["Total Users", stats?.totalUsers ?? 0],
          ["Active Listings", stats?.totalListings ?? 0],
          ["Sold Items", stats?.totalSoldItems ?? 0],
          ["Wanted Requests", stats?.totalWantedRequests ?? 0]
        ].map(([label, value]) => (
          <div key={label} className="rounded-md border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm font-semibold text-slate-500">{label}</p>
            <p className="mt-2 text-3xl font-black text-ink">{value}</p>
          </div>
        ))}
      </section>

      <section className="grid gap-5 lg:grid-cols-3">
        {[
          [ShieldCheck, "Campus verified", "Only approved college email domains can join the marketplace."],
          [MessageCircle, "Real-time chat", "Coordinate pickup and payment independently with one-to-one messaging."],
          [Sparkles, "Smart wanted matching", "Wanted posts suggest nearby matching listings by budget and category."]
        ].map(([Icon, title, body]) => (
          <div key={title} className="rounded-md border border-slate-200 bg-white p-6 shadow-sm">
            <Icon className="h-7 w-7 text-campus" />
            <h3 className="mt-4 text-xl font-black text-ink">{title}</h3>
            <p className="mt-2 text-sm leading-6 text-slate-600">{body}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
