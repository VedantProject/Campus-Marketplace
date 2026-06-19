import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "../components/ui/Button";
import { Input } from "../components/ui/Input";
import { useAuthStore } from "../stores/authStore";

function AuthShell({ title, subtitle, children }) {
  return (
    <div className="mx-auto grid max-w-5xl overflow-hidden rounded-md border border-slate-200 bg-white shadow-soft lg:grid-cols-[0.95fr_1.05fr]">
      <div className="hidden bg-campus p-10 text-white lg:block">
        <h1 className="text-4xl font-black">Campus Marketplace</h1>
        <p className="mt-4 text-white/85">A safer student economy for books, cycles, electronics, hostel essentials, and semester move-out deals.</p>
      </div>
      <div className="p-6 sm:p-10">
        <h2 className="text-3xl font-black text-ink">{title}</h2>
        <p className="mt-2 text-sm text-slate-500">{subtitle}</p>
        <div className="mt-7">{children}</div>
      </div>
    </div>
  );
}

export function LoginPage() {
  const { register, handleSubmit, formState: { errors } } = useForm();
  const login = useAuthStore((state) => state.login);
  const loading = useAuthStore((state) => state.loading);
  const navigate = useNavigate();

  const onSubmit = async (values) => {
    await login(values);
    navigate("/dashboard");
  };

  return (
    <AuthShell title="Welcome back" subtitle="Login with your approved college email.">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <Input label="College Email" type="email" error={errors.email?.message} {...register("email", { required: "Email is required" })} />
        <Input label="Password" type="password" error={errors.password?.message} {...register("password", { required: "Password is required" })} />
        <Button className="w-full" loading={loading}>Login</Button>
      </form>
      <p className="mt-5 text-center text-sm text-slate-500">New here? <Link className="font-bold text-campus" to="/register">Create an account</Link></p>
    </AuthShell>
  );
}

export function RegisterPage() {
  const { register, handleSubmit, formState: { errors } } = useForm();
  const signup = useAuthStore((state) => state.register);
  const loading = useAuthStore((state) => state.loading);
  const navigate = useNavigate();

  const onSubmit = async (values) => {
    const form = new FormData();
    Object.entries(values).forEach(([key, value]) => {
      if (key === "profilePicture") {
        if (value?.[0]) form.append(key, value[0]);
      } else {
        form.append(key, value);
      }
    });
    await signup(form);
    navigate("/dashboard");
  };

  return (
    <AuthShell title="Create your student account" subtitle="Use your college email ID. Domain restrictions can be configured by the campus admin.">
      <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4 sm:grid-cols-2">
        <Input label="Full Name" error={errors.fullName?.message} {...register("fullName", { required: "Full name is required" })} />
        <Input label="College Email" type="email" error={errors.email?.message} {...register("email", { required: "Email is required" })} />
        <Input label="Department" error={errors.department?.message} {...register("department", { required: "Department is required" })} />
        <Input label="Academic Year" placeholder="Second Year" error={errors.academicYear?.message} {...register("academicYear", { required: "Academic year is required" })} />
        <Input label="Password" type="password" error={errors.password?.message} {...register("password", { required: "Password is required", minLength: { value: 8, message: "Minimum 8 characters" } })} />
        <Input label="Profile Picture" type="file" accept="image/*" {...register("profilePicture")} />
        <Button className="sm:col-span-2" loading={loading}>Register</Button>
      </form>
      <p className="mt-5 text-center text-sm text-slate-500">Already registered? <Link className="font-bold text-campus" to="/login">Login</Link></p>
    </AuthShell>
  );
}
