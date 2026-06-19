import { Plus } from "lucide-react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { WantedCard } from "../components/WantedCard";
import { Button } from "../components/ui/Button";
import { EmptyState } from "../components/ui/EmptyState";
import { Input } from "../components/ui/Input";
import { Select } from "../components/ui/Select";
import { categories, urgencies } from "../lib/constants";
import { useWantedStore } from "../stores/wantedStore";

export function WantedPage() {
  const { wantedPosts, matches, fetchWantedPosts, createWantedPost } = useWantedStore();
  const [open, setOpen] = useState(false);
  const { register, handleSubmit, reset, formState: { isSubmitting } } = useForm();

  useEffect(() => {
    fetchWantedPosts();
  }, []);

  const onSubmit = async (values) => {
    await createWantedPost(values);
    reset();
    setOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-black text-ink">Wanted Marketplace</h1>
          <p className="mt-1 text-sm text-slate-500">Post what you need and let other students reach out.</p>
        </div>
        <Button onClick={() => setOpen((value) => !value)}><Plus className="h-4 w-4" /> Create Wanted Post</Button>
      </div>

      {open && (
        <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4 rounded-md border border-slate-200 bg-white p-5 shadow-sm sm:grid-cols-2">
          <Input label="Title" {...register("title", { required: true })} />
          <Input label="Budget" type="number" min="0" {...register("budget", { required: true })} />
          <Select label="Category" {...register("category", { required: true })}>{categories.map((item) => <option key={item}>{item}</option>)}</Select>
          <Select label="Urgency" {...register("urgency", { required: true })}>{urgencies.map((item) => <option key={item}>{item}</option>)}</Select>
          <Input label="Description" as="textarea" rows="5" className="sm:col-span-2" {...register("description", { required: true })} />
          <Button className="sm:col-span-2" loading={isSubmitting}>Post Request</Button>
        </form>
      )}

      {matches.length > 0 && (
        <div className="rounded-md border border-mint/30 bg-mint/10 p-4 text-sm font-semibold text-emerald-800">
          Smart matching found {matches.length} relevant listing{matches.length === 1 ? "" : "s"} for your latest request.
        </div>
      )}

      {wantedPosts.length ? (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {wantedPosts.map((post) => <WantedCard key={post._id} post={post} />)}
        </div>
      ) : <EmptyState title="No wanted posts yet" body="Create a request for the item you are trying to find." />}
    </div>
  );
}
