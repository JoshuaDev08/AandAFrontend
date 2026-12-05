import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { CalendarDays, Search } from "lucide-react";
import { adminApi } from "../../api/adminApi";
import { getApiErrorMessage } from "../../api/client";
import BookingsTable from "../../features/admin/components/BookingsTable";
import BookingPaymentsModal from "../../features/admin/components/BookingPaymentsModal";
import { useAdminAuth } from "../../features/admin/auth/useAdminAuth";
import type { AdminBooking } from "../../types/admin";

export default function AdminBookingsPage() {
  const { user } = useAdminAuth();
  const [status, setStatus] = useState("");
  const [selectedBooking, setSelectedBooking] = useState<AdminBooking | null>(
    null
  );
  const canViewPayments = Boolean(user?.permissions.includes("payments.view"));
  const canReviewPayments = Boolean(
    user?.permissions.includes("payments.review")
  );
  const canRefundPayments = Boolean(
    user?.permissions.includes("payments.refund")
  );
  const { data, isPending, isError, error, refetch } = useQuery({
    queryKey: ["admin", "bookings", status],
    queryFn: () =>
      adminApi.bookings({ status: status || undefined, per_page: 50 }),
  });

  return (
    <div className="space-y-7">
      <section className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.19em] text-secondary">
            Guest services
          </p>
          <h1 className="mt-2 font-serif text-4xl tracking-[-0.04em] text-primary sm:text-5xl">
            Reservations.
          </h1>
          <p className="mt-3 text-sm text-base-content/55">
            Review booking requests and upcoming stays for your assigned
            locations.
          </p>
        </div>
        <label className="form-control w-full sm:w-56">
          <span className="label pb-1">
            <span className="label-text text-[9px] font-semibold uppercase tracking-[0.13em] text-base-content/50">
              Filter by status
            </span>
          </span>
          <span className="relative">
            <Search
              size={14}
              className="pointer-events-none absolute left-3 top-1/2 z-10 -translate-y-1/2 text-secondary"
            />
            <select
              value={status}
              onChange={(event) => setStatus(event.target.value)}
              className="select select-bordered h-11 w-full border-base-300 bg-base-100 pl-9 text-xs"
            >
              <option value="">All reservations</option>
              <option value="pending">Pending</option>
              <option value="confirmed">Confirmed</option>
              <option value="checked_in">Checked in</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </span>
        </label>
      </section>

      <section className="card overflow-hidden border border-base-300/70 bg-base-100 shadow-sm">
        <div className="flex items-center justify-between border-b border-base-200 px-5 py-5 sm:px-6">
          <div className="flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-xl bg-secondary/15 text-primary">
              <CalendarDays size={18} />
            </span>
            <div>
              <h2 className="font-serif text-xl text-primary">
                All reservations
              </h2>
              <p className="mt-1 text-[10px] text-base-content/45">
                {data?.total ?? 0} records
              </p>
            </div>
          </div>
        </div>
        {isPending ? (
          <div className="space-y-3 p-6">
            <div className="skeleton h-10 w-full" />
            <div className="skeleton h-10 w-full" />
            <div className="skeleton h-10 w-full" />
          </div>
        ) : isError ? (
          <div
            role="alert"
            className="flex flex-col gap-3 p-6 text-sm text-error sm:flex-row sm:items-center sm:justify-between"
          >
            <span>{getApiErrorMessage(error)}</span>
            <button
              type="button"
              onClick={() => void refetch()}
              className="btn btn-sm btn-outline w-fit"
            >
              Try again
            </button>
          </div>
        ) : (
          <BookingsTable
            bookings={data?.data ?? []}
            onViewPayments={canViewPayments ? setSelectedBooking : undefined}
          />
        )}
      </section>
      {selectedBooking && canViewPayments && (
        <BookingPaymentsModal
          booking={selectedBooking}
          canReview={canReviewPayments}
          canRefund={canRefundPayments}
          onBookingUpdated={() => void refetch()}
          onClose={() => setSelectedBooking(null)}
        />
      )}
    </div>
  );
}
