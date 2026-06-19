import { ShieldAlert } from "lucide-react";
import { useEffect, useState } from "react";
import { api } from "../lib/api";
import { Button } from "../components/ui/Button";
import { Badge } from "../components/ui/Badge";

export function AdminPage() {
  const [data, setData] = useState({ stats: null, users: [], listings: [], posts: [], reports: [] });

  useEffect(() => {
    Promise.all([
      api.get("/admin/overview", { silent: true }),
      api.get("/admin/users", { silent: true }),
      api.get("/admin/listings", { silent: true }),
      api.get("/admin/wanted", { silent: true }),
      api.get("/admin/reports", { silent: true })
    ]).then(([overview, users, listings, posts, reports]) => {
      setData({ stats: overview.data.stats, users: users.data.users, listings: listings.data.listings, posts: posts.data.posts, reports: reports.data.reports });
    });
  }, []);

  const suspend = async (id) => {
    const { data: response } = await api.patch(`/admin/users/${id}/suspend`);
    setData((state) => ({ ...state, users: state.users.map((user) => (user._id === id ? response.user : user)) }));
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="flex items-center gap-2 text-3xl font-black text-ink"><ShieldAlert className="h-7 w-7 text-campus" /> Admin Dashboard</h1>
        <p className="mt-1 text-sm text-slate-500">Moderate users, listings, wanted posts, and reports.</p>
      </div>
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {Object.entries(data.stats || {}).map(([label, value]) => (
          <div key={label} className="rounded-md border border-slate-200 bg-white p-4 shadow-sm">
            <p className="text-xs font-bold uppercase text-slate-400">{label}</p>
            <p className="mt-1 text-2xl font-black text-ink">{value}</p>
          </div>
        ))}
      </section>
      <section className="grid gap-6 lg:grid-cols-2">
        <AdminPanel title="Users">
          {data.users.map((user) => (
            <Row key={user._id} title={user.fullName} meta={user.email}>
              <Badge tone={user.status === "suspended" ? "rose" : "mint"}>{user.status}</Badge>
              <Button variant="secondary" onClick={() => suspend(user._id)}>Toggle</Button>
            </Row>
          ))}
        </AdminPanel>
        <AdminPanel title="Reports">
          {data.reports.map((report) => <Row key={report._id} title={report.reason} meta={report.targetType}><Badge tone="rose">{report.status}</Badge></Row>)}
        </AdminPanel>
        <AdminPanel title="Listings">
          {data.listings.map((item) => <Row key={item._id} title={item.title} meta={item.seller?.fullName}><Badge>{item.status}</Badge></Row>)}
        </AdminPanel>
        <AdminPanel title="Wanted Posts">
          {data.posts.map((item) => <Row key={item._id} title={item.title} meta={item.postedBy?.fullName}><Badge tone="sun">{item.urgency}</Badge></Row>)}
        </AdminPanel>
      </section>
    </div>
  );
}

function AdminPanel({ title, children }) {
  return (
    <div className="rounded-md border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="text-xl font-black text-ink">{title}</h2>
      <div className="mt-4 max-h-96 divide-y divide-slate-100 overflow-auto">{children}</div>
    </div>
  );
}

function Row({ title, meta, children }) {
  return (
    <div className="flex items-center justify-between gap-3 py-3">
      <div>
        <p className="font-bold text-ink">{title}</p>
        <p className="text-sm text-slate-500">{meta}</p>
      </div>
      <div className="flex items-center gap-2">{children}</div>
    </div>
  );
}
