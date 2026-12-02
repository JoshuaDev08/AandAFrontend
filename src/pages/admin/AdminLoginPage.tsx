import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion, useReducedMotion } from "motion/react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { ArrowRight, Eye, EyeOff, Leaf, ShieldCheck } from "lucide-react";
import { getApiErrorMessage } from "../../api/client";
import { useAdminAuth } from "../../features/admin/auth/useAdminAuth";

const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address."),
  password: z.string().min(1, "Enter your password."),
});
type LoginForm = z.infer<typeof loginSchema>;

export default function AdminLoginPage() {
  const { user, isLoading, login } = useAdminAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const reduceMotion = useReducedMotion();
  const [requestError, setRequestError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  if (isLoading) {
    return <main className="grid min-h-screen place-items-center bg-base-200"><span className="loading loading-spinner loading-lg text-primary" aria-label="Checking admin session" /></main>;
  }
  if (user) return <Navigate to="/admin" replace />;

  async function onSubmit(values: LoginForm) {
    setRequestError("");
    try {
      await login(values.email, values.password);
      const state = location.state as { from?: { pathname?: string } } | null;
      const returnPath = state?.from?.pathname?.startsWith("/admin")
        ? state.from.pathname
        : "/admin";
      navigate(returnPath, { replace: true });
    } catch (error) {
      setRequestError(getApiErrorMessage(error));
    }
  }

  return (
    <main className="min-h-screen bg-base-100 lg:grid lg:grid-cols-[1fr_0.9fr]">
      <section className="relative isolate hidden min-h-screen overflow-hidden bg-primary text-white lg:flex lg:flex-col lg:justify-between lg:px-[8vw] lg:py-10">
        <div aria-hidden="true" className="pointer-events-none absolute -right-36 top-1/4 -z-10 size-[34rem] rounded-full border border-white/[0.08]" />
        <div aria-hidden="true" className="pointer-events-none absolute -right-12 top-[34%] -z-10 size-[25rem] rounded-full border border-white/[0.08]" />
        <Link to="/" className="flex w-fit items-center gap-3">
          <span className="grid size-12 place-items-center rounded-xl border border-white/20 bg-white/10 font-serif text-xl">A&A</span>
          <span><span className="block font-serif text-xl">Garden Suites</span><span className="mt-1 block text-[9px] font-semibold uppercase tracking-[0.2em] text-white/50">Admin portal</span></span>
        </Link>
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65 }}
          className="relative max-w-xl pb-16"
        >
          <p className="mb-5 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#d9c69a]"><Leaf size={14} /> A quieter way to manage</p>
          <h1 className="font-serif text-[clamp(46px,5.4vw,78px)] leading-[1.02] tracking-[-0.04em]">Welcome to your <em className="font-normal text-[#d9c69a]">resort.</em></h1>
          <p className="mt-6 max-w-md text-sm leading-7 text-white/65">Reservations, arrivals, and your team’s workspaces—together in one considered place.</p>
        </motion.div>
        <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.13em] text-white/40"><ShieldCheck size={15} className="text-[#d9c69a]" /> Secure staff access</div>
      </section>

      <section className="flex min-h-screen flex-col px-5 py-6 sm:px-10 lg:px-[7vw] lg:py-10">
        <div className="flex items-center justify-between lg:justify-end">
          <Link to="/" className="flex items-center gap-2 text-primary lg:hidden"><span className="grid size-9 place-items-center rounded-lg bg-primary font-serif text-xs text-white">A&A</span><span className="font-serif text-sm">Garden Suites</span></Link>
          <Link to="/" className="text-[10px] font-semibold uppercase tracking-[0.12em] text-base-content/50 transition-colors hover:text-primary">Back to website</Link>
        </div>

        <div className="mx-auto flex w-full max-w-[430px] flex-1 flex-col justify-center py-12">
          <div className="mb-8">
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-secondary">Staff sign in</p>
            <h2 className="mt-3 font-serif text-4xl tracking-[-0.035em] text-primary sm:text-5xl">Good to see you.</h2>
            <p className="mt-3 text-sm leading-6 text-base-content/55">Sign in to continue to the admin workspace.</p>
          </div>

          {requestError && <div role="alert" className="alert alert-error mb-5 rounded-xl text-sm"><span>{requestError}</span></div>}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <label className="form-control w-full">
              <span className="label pb-1"><span className="label-text text-[10px] font-semibold uppercase tracking-[0.14em] text-base-content/65">Email address</span></span>
              <input autoComplete="username" type="email" placeholder="you@resort.com" {...register("email")} className="input input-bordered h-12 w-full border-base-300 bg-base-100 text-sm focus:border-primary focus:outline-primary" />
              {errors.email && <span role="alert" className="mt-1 text-xs text-error">{errors.email.message}</span>}
            </label>
            <label className="form-control w-full">
              <span className="label pb-1"><span className="label-text text-[10px] font-semibold uppercase tracking-[0.14em] text-base-content/65">Password</span></span>
              <span className="relative block">
                <input autoComplete="current-password" type={showPassword ? "text" : "password"} placeholder="Enter your password" {...register("password")} className="input input-bordered h-12 w-full border-base-300 bg-base-100 pr-12 text-sm focus:border-primary focus:outline-primary" />
                <button type="button" onClick={() => setShowPassword((current) => !current)} className="btn btn-ghost btn-square absolute right-1 top-1 h-10 min-h-10" aria-label={showPassword ? "Hide password" : "Show password"}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button>
              </span>
              {errors.password && <span role="alert" className="mt-1 text-xs text-error">{errors.password.message}</span>}
            </label>
            <button type="submit" disabled={isSubmitting} className="btn btn-primary mt-2 h-12 min-h-12 w-full justify-between rounded-xl px-5 text-[10px] font-semibold uppercase tracking-[0.14em]">
              {isSubmitting ? <span className="loading loading-spinner loading-sm" /> : <span>Sign in to admin</span>}
              <ArrowRight size={16} />
            </button>
          </form>

          <div className="mt-7 flex items-start gap-3 rounded-xl border border-primary/10 bg-base-200/70 p-4 text-xs leading-5 text-base-content/55">
            <ShieldCheck size={16} className="mt-0.5 shrink-0 text-secondary" />
            Your account and resort locations determine which information you can access.
          </div>
        </div>
        <p className="text-center text-[10px] text-base-content/40">A&A Garden Suites · Staff portal</p>
      </section>
    </main>
  );
}
