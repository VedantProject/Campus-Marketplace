import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import { Button } from "../components/ui/Button";
import { Input } from "../components/ui/Input";
import { Select } from "../components/ui/Select";
import { categories, conditions } from "../lib/constants";
import { useListingStore } from "../stores/listingStore";

export function ListingFormPage() {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm();
  const createListing = useListingStore((state) => state.createListing);
  const navigate = useNavigate();

  const onSubmit = async (values) => {
    const form = new FormData();
    Object.entries(values).forEach(([key, value]) => {
      if (key === "images") Array.from(value || []).forEach((file) => form.append("images", file));
      else form.append(key, value);
    });
    const listing = await createListing(form);
    navigate(`/marketplace/${listing._id}`);
  };

  return (
    <div className="mx-auto max-w-3xl rounded-md border border-slate-200 bg-white p-6 shadow-sm">
      <h1 className="text-3xl font-black text-ink">Create Listing</h1>
      <form onSubmit={handleSubmit(onSubmit)} className="mt-6 grid gap-4 sm:grid-cols-2">
        <Input label="Title" error={errors.title?.message} {...register("title", { required: "Title is required" })} />
        <Input label="Price" type="number" min="0" error={errors.price?.message} {...register("price", { required: "Price is required" })} />
        <Select label="Category" {...register("category", { required: true })}>{categories.map((item) => <option key={item}>{item}</option>)}</Select>
        <Select label="Condition" {...register("condition", { required: true })}>{conditions.map((item) => <option key={item}>{item}</option>)}</Select>
        <Input label="Pickup Location" className="sm:col-span-2" error={errors.pickupLocation?.message} {...register("pickupLocation", { required: "Pickup location is required" })} />
        <Input label="Images" type="file" multiple accept="image/*" {...register("images")} />
        <Input label="Description" as="textarea" rows="6" className="sm:col-span-2" error={errors.description?.message} {...register("description", { required: "Description is required" })} />
        <Button className="sm:col-span-2" loading={isSubmitting}>Publish Listing</Button>
      </form>
    </div>
  );
}
