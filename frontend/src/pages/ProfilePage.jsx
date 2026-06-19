import { Calendar, GraduationCap, Mail } from "lucide-react";
import { useEffect } from "react";
import { Badge } from "../components/ui/Badge";
import { dateShort } from "../lib/utils";
import { useAuthStore } from "../stores/authStore";

export function ProfilePage() {
  const { user, stats, fetchProfile } = useAuthStore();

  useEffect(() => {
    fetchProfile();
  }, []);

  if (!user) return null;

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <section className="rounded-md border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center gap-5">
          <img src={user.profilePicture?.url || `https://api.dicebear.com/8.x/initials/svg?seed=${user.fullName}`} alt={user.fullName} className="h-24 w-24 rounded-md object-cover" />
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-3xl font-black text-ink">{user.fullName}</h1>
              <Badge tone={user.role === "admin" ? "sun" : "mint"}>{user.role}</Badge>
            </div>
            <div className="mt-3 grid gap-2 text-sm text-slate-600 sm:grid-cols-3">
              <p className="flex items-center gap-2"><Mail className="h-4 w-4 text-campus" /> {user.email}</p>
              <p className="flex items-center gap-2"><GraduationCap className="h-4 w-4 text-campus" /> {user.department} · {user.academicYear}</p>
              <p className="flex items-center gap-2"><Calendar className="h-4 w-4 text-campus" /> Joined {dateShort(user.createdAt)}</p>
            </div>
          </div>
        </div>
      </section>
      <section className="grid gap-4 sm:grid-cols-3">
        {[
          ["Active Listings", stats?.activeListings || 0],
          ["Sold Listings", stats?.soldListings || 0],
          ["Wanted Posts", stats?.wantedPosts || 0]
        ].map(([label, value]) => (
          <div key={label} className="rounded-md border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm font-semibold text-slate-500">{label}</p>
            <p className="mt-2 text-3xl font-black text-campus">{value}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
