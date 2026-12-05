import { useState } from "react";
import { Link } from "react-router";
import { useQuery } from "@tanstack/react-query";
import { format, parseISO } from "date-fns";
import {
  ArrowRight,
  CalendarCheck2,
  CalendarClock,
  CalendarDays,
  MapPin,
  UsersRound,
} from "lucide-react";
import { adminApi } from "../../api/adminApi";
import { getApiErrorMessage } from "../../api/client";
import BookingsTable from "../../features/admin/components/BookingsTable";
import MetricCard from "../../features/admin/components/MetricCard";
import { useAdminAuth } from "../../features/admin/auth/useAdminAuth";

export default function AdminDashboardPage() {
  const { user } = useAdminAuth();
  const [locationId, setLocationId] = useState("");
  const canViewBookings = Boolean(user?.permissions.includes("bookings.view"));
  const dashboardQuery = useQuery({
    queryKey: ["admin", "dashboard", locationId],
    queryFn: () =>
      adminApi.dashboard(locationId ? Number(locationId) : undefined),
  });
  const bookingsQuery = useQuery({
    queryKey: ["admin", "dashboard", "recent-bookings", locationId],
    queryFn: () =>
      adminApi.bookings({
        per_page: 5,
        location_id: locationId ? Number(locationId) : undefined,
      }),
    enabled: canViewBookings,
  });

  const today = new Date();
  const greeting =
    today.getHours() < 12
      ? "Good morning"
      : today.getHours() < 18
      ? "Good afternoon"
      : "Good evening";
  const dashboard = dashboardQuery.data;

  return (
    <div className="space-y-7">
      <section className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.19em] text-secondary">
            Resort operations · {format(today, "EEEE, MMMM d, yyyy")}
          </p>
          <h1 className="mt-2 font-serif text-4xl tracking-[-0.04em] text-primary sm:text-5xl">
            {greeting}, {user?.name.split(" ")[0]}.
          </h1>
          <p className="mt-3 text-sm text-base-content/55">
            Here’s what’s happening across your resort today.
          </p>
        </div>
        {user && user.locations.length > 0 && (
          <label className="form-control w-full sm:w-64">
            <span className="label pb-1">
              <span className="label-text text-[9px] font-semibold uppercase tracking-[0.13em] text-base-content/50">
                Location view
              </span>
            </span>
            <span className="relative">
              <MapPin
                size={15}
                className="pointer-events-none absolute left-3 top-1/2 z-10 -translate-y-1/2 text-secondary"
              />
              <select
                value={locationId}
                onChange={(event) => setLocationId(event.target.value)}
                className="select select-bordered h-11 w-full border-base-300 bg-base-100 pl-9 text-xs focus:border-primary focus:outline-primary"
              >
                <option value="">All assigned locations</option>
                {user.locations.map((location) => (
                  <option key={location.id} value={location.id}>
                    {location.name}
                  </option>
                ))}
              </select>
            </span>
          </label>
        )}
      </section>

      {dashboardQuery.isError && (
        <div role="alert" className="alert alert-error rounded-2xl">
          <span>{getApiErrorMessage(dashboardQuery.error)}</span>
          <button
            type="button"
            onClick={() => void dashboardQuery.refetch()}
            className="btn btn-sm"
          >
            Retry
          </button>
        </div>
      )}

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          label="Pending reservations"
          value={dashboard?.metrics.pending_bookings}
          note="Waiting for your review"
          icon={<CalendarClock size={19} />}
          tone="gold"
          loading={dashboardQuery.isPending}
        />
        <MetricCard
          label="Arrivals today"
          value={dashboard?.metrics.arrivals_today}
          note="Guests expected to check in"
          icon={<CalendarDays size={19} />}
          tone="sage"
          loading={dashboardQuery.isPending}
        />
        <MetricCard
          label="Departures today"
          value={dashboard?.metrics.departures_today}
          note="Guests scheduled to check out"
          icon={<CalendarCheck2 size={19} />}
          tone="cream"
          loading={dashboardQuery.isPending}
        />
        <MetricCard
          label="Currently in house"
          value={dashboard?.metrics.in_house}
          note="Active checked-in stays"
          icon={<UsersRound size={19} />}
          tone="sage"
          loading={dashboardQuery.isPending}
        />
      </section>

      <section className="grid gap-5 xl:grid-cols-[1.35fr_0.65fr]">
        <article className="card overflow-hidden border border-primary/10 bg-primary text-primary-content shadow-sm">
          <div className="card-body relative p-6 sm:p-8">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-10 -top-16 size-64 rounded-full border border-white/10"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-1 -top-7 size-44 rounded-full border border-white/10"
            />
            <p className="text-[9px] font-semibold uppercase tracking-[0.2em] text-[#dfcca0]">
              Today at A&A
            </p>
            <h2 className="mt-2 max-w-lg font-serif text-3xl leading-tight sm:text-4xl">
              A little clarity for a smoother day.
            </h2>
            <p className="mt-3 max-w-lg text-xs leading-6 text-white/60">
              Review upcoming arrivals, keep an eye on pending requests, and
              help every guest feel expected.
            </p>
            <div className="mt-6 flex flex-wrap gap-2">
              {dashboard?.locations.map((location) => (
                <span
                  key={location.id}
                  className="badge badge-outline border-white/20 px-3 py-3 text-[10px] text-white/75"
                >
                  <MapPin size={12} className="mr-1" />
                  {location.name}
                </span>
              ))}
              {dashboardQuery.isPending && (
                <span className="loading loading-dots loading-sm" />
              )}
            </div>
          </div>
        </article>

        <article className="card border border-base-300/70 bg-base-100 shadow-sm">
          <div className="card-body p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[9px] font-semibold uppercase tracking-[0.16em] text-secondary">
                  Your access
                </p>
                <h2 className="mt-2 font-serif text-2xl text-primary">
                  {user?.role.name}
                </h2>
              </div>
              <span className="badge badge-outline border-primary/15 bg-base-200/60 text-[9px] text-primary">
                {user?.permissions.length ?? 0} permissions
              </span>
            </div>
            <p className="mt-2 text-xs leading-5 text-base-content/50">
              Your account is scoped to these resort locations.
            </p>
            <div className="mt-4 space-y-2">
              {user?.locations.map((location) => (
                <div
                  key={location.id}
                  className="flex items-center justify-between rounded-xl bg-base-200/70 px-3.5 py-3"
                >
                  <span className="flex items-center gap-2 text-xs font-medium text-base-content/75">
                    <MapPin size={14} className="text-secondary" />
                    {location.name}
                  </span>
                  <span className="badge badge-success badge-xs">Assigned</span>
                </div>
              ))}
              {!user?.locations.length && (
                <p className="rounded-xl bg-base-200/70 p-3 text-xs text-base-content/50">
                  No resort location is assigned to this account.
                </p>
              )}
            </div>
          </div>
        </article>
      </section>

      <section className="card overflow-hidden border border-base-300/70 bg-base-100 shadow-sm">
        <div className="flex flex-col justify-between gap-3 border-b border-base-200 px-5 py-5 sm:flex-row sm:items-end sm:px-6">
          <div>
            <p className="text-[9px] font-semibold uppercase tracking-[0.17em] text-secondary">
              The latest
            </p>
            <h2 className="mt-1 font-serif text-2xl text-primary">
              Recent reservations
            </h2>
          </div>
          {canViewBookings && (
            <Link
              to="/admin/bookings"
              className="btn btn-ghost btn-sm w-fit gap-2 text-[10px] font-semibold uppercase tracking-wider text-primary"
            >
              All reservations <ArrowRight size={14} />
            </Link>
          )}
        </div>
        {canViewBookings ? (
          bookingsQuery.isPending ? (
            <div className="space-y-3 p-6">
              <div className="skeleton h-8 w-full" />
              <div className="skeleton h-8 w-full" />
              <div className="skeleton h-8 w-full" />
            </div>
          ) : bookingsQuery.isError ? (
            <div role="alert" className="p-6 text-sm text-error">
              {getApiErrorMessage(bookingsQuery.error)}
            </div>
          ) : (
            <BookingsTable compact bookings={bookingsQuery.data?.data ?? []} />
          )
        ) : (
          <div className="grid min-h-32 place-items-center px-6 text-center text-sm text-base-content/50">
            Reservation details aren’t included in your role. You can still
            review the operations summary above.
          </div>
        )}
        {dashboard?.as_of && (
          <p className="border-t border-base-200 px-5 py-3 text-[10px] text-base-content/40 sm:px-6">
            Dashboard counts for{" "}
            {format(parseISO(dashboard.as_of), "MMMM d, yyyy")}.
          </p>
        )}
      </section>
    </div>
  );
}
