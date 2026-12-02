import { useMemo } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { KeyRound, MapPin, Plus, ShieldCheck, Users } from "lucide-react";
import { adminApi } from "../../api/adminApi";
import { getApiErrorMessage } from "../../api/client";
import { useAdminAuth } from "../../features/admin/auth/useAdminAuth";

const staffSchema = z.object({
  name: z.string().trim().min(1, "Enter a staff name.").max(255),
  email: z.string().trim().email("Enter a valid email address."),
  password: z.string().min(12, "Use at least 12 characters."),
  password_confirmation: z.string().min(1, "Confirm the password."),
  role_id: z.number().int().positive("Choose a role."),
  location_ids: z.array(z.number().int().positive()).min(1, "Assign at least one location."),
}).refine((values) => values.password === values.password_confirmation, {
  message: "The passwords do not match.",
  path: ["password_confirmation"],
});
type StaffForm = z.infer<typeof staffSchema>;

const fieldClass = "input input-bordered h-11 w-full border-base-300 bg-base-100 text-sm focus:border-primary focus:outline-primary";

export default function AdminStaffPage() {
  const { user } = useAdminAuth();
  const queryClient = useQueryClient();
  const rolesQuery = useQuery({ queryKey: ["admin", "roles"], queryFn: adminApi.roles });
  const staffQuery = useQuery({ queryKey: ["admin", "staff"], queryFn: adminApi.staff });
  const locations = user?.locations ?? [];

  const {
    register,
    control,
    setValue,
    reset,
    handleSubmit,
    formState: { errors },
  } = useForm<StaffForm>({
    resolver: zodResolver(staffSchema),
    defaultValues: { name: "", email: "", password: "", password_confirmation: "", role_id: 0, location_ids: [] },
  });
  const selectedLocationIds = useWatch({ control, name: "location_ids" }) ?? [];

  const createStaff = useMutation({
    mutationFn: adminApi.createStaff,
    onSuccess: () => {
      reset();
      void queryClient.invalidateQueries({ queryKey: ["admin", "staff"] });
      void queryClient.invalidateQueries({ queryKey: ["admin", "roles"] });
    },
  });
  const toggleActive = useMutation({
    mutationFn: ({ id, is_active }: { id: number; is_active: boolean }) => adminApi.updateStaff(id, { is_active }),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ["admin", "staff"] }),
  });

  const roleOptions = useMemo(() => rolesQuery.data ?? [], [rolesQuery.data]);

  async function onSubmit(values: StaffForm) {
    await createStaff.mutateAsync(values);
  }

  function toggleLocation(locationId: number) {
    const updated = selectedLocationIds.includes(locationId)
      ? selectedLocationIds.filter((id) => id !== locationId)
      : [...selectedLocationIds, locationId];
    setValue("location_ids", updated, { shouldDirty: true, shouldValidate: true });
  }

  return (
    <div className="space-y-7">
      <section>
        <p className="text-[10px] font-semibold uppercase tracking-[0.19em] text-secondary">Roles & locations</p>
        <h1 className="mt-2 font-serif text-4xl tracking-[-0.04em] text-primary sm:text-5xl">Team access.</h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-base-content/55">Create staff accounts and scope their workspace to the resort locations they support.</p>
      </section>

      <div className="grid items-start gap-5 xl:grid-cols-[0.9fr_1.1fr]">
        <section className="card border border-base-300/70 bg-base-100 shadow-sm">
          <div className="card-body p-5 sm:p-6">
            <div className="flex items-start gap-3 border-b border-base-200 pb-5"><span className="grid size-10 place-items-center rounded-xl bg-secondary/15 text-primary"><Plus size={18} /></span><div><h2 className="font-serif text-2xl text-primary">Add a staff member</h2><p className="mt-1 text-xs text-base-content/50">Their role and location determine access.</p></div></div>
            {(createStaff.isError || rolesQuery.isError) && <div role="alert" className="alert alert-error mt-4 rounded-xl text-sm">{getApiErrorMessage(createStaff.error ?? rolesQuery.error)}</div>}
            {createStaff.isSuccess && <div role="status" className="alert alert-success mt-4 rounded-xl text-sm">Staff account created successfully.</div>}
            <form onSubmit={handleSubmit(onSubmit)} className="mt-5 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="form-control sm:col-span-2"><span className="label pb-1"><span className="label-text text-[9px] font-semibold uppercase tracking-wider text-base-content/55">Full name</span></span><input {...register("name")} className={fieldClass} placeholder="Alex Morgan" />{errors.name && <span className="mt-1 text-xs text-error">{errors.name.message}</span>}</label>
                <label className="form-control sm:col-span-2"><span className="label pb-1"><span className="label-text text-[9px] font-semibold uppercase tracking-wider text-base-content/55">Work email</span></span><input type="email" autoComplete="off" {...register("email")} className={fieldClass} placeholder="alex@resort.com" />{errors.email && <span className="mt-1 text-xs text-error">{errors.email.message}</span>}</label>
                <label className="form-control"><span className="label pb-1"><span className="label-text text-[9px] font-semibold uppercase tracking-wider text-base-content/55">Temporary password</span></span><input type="password" autoComplete="new-password" {...register("password")} className={fieldClass} placeholder="12+ characters" />{errors.password && <span className="mt-1 text-xs text-error">{errors.password.message}</span>}</label>
                <label className="form-control"><span className="label pb-1"><span className="label-text text-[9px] font-semibold uppercase tracking-wider text-base-content/55">Confirm password</span></span><input type="password" autoComplete="new-password" {...register("password_confirmation")} className={fieldClass} placeholder="Repeat password" />{errors.password_confirmation && <span className="mt-1 text-xs text-error">{errors.password_confirmation.message}</span>}</label>
                <label className="form-control sm:col-span-2"><span className="label pb-1"><span className="label-text text-[9px] font-semibold uppercase tracking-wider text-base-content/55">Role</span></span><select {...register("role_id", { valueAsNumber: true })} className="select select-bordered h-11 w-full border-base-300 bg-base-100 text-sm"><option value={0}>Choose a role</option>{roleOptions.map((role) => <option key={role.id} value={role.id}>{role.name}</option>)}</select>{errors.role_id && <span className="mt-1 text-xs text-error">{errors.role_id.message}</span>}</label>
              </div>

              <div>
                <div className="mb-2 flex items-center justify-between"><p className="text-[9px] font-semibold uppercase tracking-wider text-base-content/55">Assigned locations</p><span className="text-[10px] text-base-content/40">{selectedLocationIds.length} selected</span></div>
                <div className="grid gap-2 sm:grid-cols-2">
                  {locations.map((location) => {
                    const checked = selectedLocationIds.includes(location.id);
                    return <button type="button" key={location.id} onClick={() => toggleLocation(location.id)} className={"flex items-center gap-3 rounded-xl border p-3 text-left transition-colors " + (checked ? "border-primary/40 bg-primary/[0.04]" : "border-base-300 hover:border-primary/25")}>
                      <input type="checkbox" checked={checked} readOnly className="checkbox checkbox-sm rounded-md border-primary/30 checked:border-primary checked:bg-primary" />
                      <span className="flex min-w-0 items-center gap-2 text-xs font-medium text-base-content/75"><MapPin size={13} className="shrink-0 text-secondary" />{location.name}</span>
                    </button>;
                  })}
                </div>
                {errors.location_ids && <p className="mt-1 text-xs text-error">{errors.location_ids.message}</p>}
                {!locations.length && <p className="mt-2 text-xs text-warning">This account has no assignable location.</p>}
              </div>

              <div className="flex items-start gap-2 rounded-xl bg-base-200/75 p-3 text-[10px] leading-5 text-base-content/50"><ShieldCheck size={14} className="mt-0.5 shrink-0 text-secondary" />A staff member can only see and manage information for their assigned locations.</div>
              <button type="submit" disabled={createStaff.isPending || !locations.length || rolesQuery.isPending} className="btn btn-primary h-12 min-h-12 w-full justify-between rounded-xl px-4 text-[10px] font-semibold uppercase tracking-[0.13em]">{createStaff.isPending ? <span className="loading loading-spinner loading-sm" /> : <span>Create staff account</span>}<Plus size={16} /></button>
            </form>
          </div>
        </section>

        <section className="card overflow-hidden border border-base-300/70 bg-base-100 shadow-sm">
          <div className="flex items-center gap-3 border-b border-base-200 px-5 py-5 sm:px-6"><span className="grid size-10 place-items-center rounded-xl bg-accent/20 text-primary"><Users size={18} /></span><div><h2 className="font-serif text-2xl text-primary">Staff directory</h2><p className="mt-1 text-[10px] text-base-content/45">{staffQuery.data?.total ?? 0} accounts in your scope</p></div></div>
          {staffQuery.isPending ? <div className="space-y-3 p-6"><div className="skeleton h-16 w-full" /><div className="skeleton h-16 w-full" /></div>
            : staffQuery.isError ? <div role="alert" className="p-6 text-sm text-error">{getApiErrorMessage(staffQuery.error)}</div>
            : !staffQuery.data?.data.length ? <div className="grid min-h-44 place-items-center px-6 text-center"><div><span className="mx-auto grid size-12 place-items-center rounded-full bg-base-200 text-primary/50"><Users size={20} /></span><p className="mt-3 font-serif text-xl text-primary">No staff accounts yet</p><p className="mt-1 text-xs text-base-content/50">Create the first team account with the form.</p></div></div>
            : <div className="divide-y divide-base-200">{staffQuery.data.data.map((staff) => <article key={staff.id} className="flex flex-col gap-4 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
              <div className="flex min-w-0 items-center gap-3"><span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/5 text-sm font-semibold text-primary">{staff.name.split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase()}</span><span className="min-w-0"><span className="block truncate text-xs font-semibold text-base-content">{staff.name}</span><span className="mt-1 block truncate text-[10px] text-base-content/45">{staff.email}</span><span className="mt-1.5 flex flex-wrap gap-1.5"><span className="badge badge-sm border-0 bg-secondary/15 text-[9px] text-primary">{staff.role?.name ?? "No role"}</span>{staff.locations.map((location) => <span key={location.id} className="badge badge-sm badge-ghost text-[9px]">{location.name}</span>)}</span></span></div>
              <button type="button" disabled={toggleActive.isPending || staff.id === user?.id} onClick={() => toggleActive.mutate({ id: staff.id, is_active: !staff.is_active })} className={"btn btn-sm rounded-lg " + (staff.is_active ? "btn-outline btn-success" : "btn-ghost text-base-content/50")}>{staff.is_active ? "Active" : "Inactive"}</button>
            </article>)}</div>}
          {toggleActive.isError && <p role="alert" className="border-t border-error/15 px-5 py-3 text-xs text-error">{getApiErrorMessage(toggleActive.error)}</p>}
          <div className="flex items-center gap-2 border-t border-base-200 px-5 py-4 text-[10px] text-base-content/45 sm:px-6"><KeyRound size={13} className="text-accent" />Role and branch scope are checked by the API.</div>
        </section>
      </div>
    </div>
  );
}
