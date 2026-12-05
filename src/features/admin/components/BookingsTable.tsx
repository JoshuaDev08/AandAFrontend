import { format, parseISO } from "date-fns";
import { ArrowUpRight } from "lucide-react";
import type { AdminBooking } from "../../../types/admin";
import BookingStatusBadge from "./BookingStatusBadge";

function money(value: string, currency: string) {
  const amount = Number(value);
  if (!Number.isFinite(amount)) return "—";
  return new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(amount);
}

export default function BookingsTable({
  bookings,
  compact = false,
  onViewPayments,
}: {
  bookings: AdminBooking[];
  compact?: boolean;
  onViewPayments?: (booking: AdminBooking) => void;
}) {
  if (!bookings.length) {
    return (
      <div className="grid min-h-40 place-items-center px-5 text-center text-sm text-base-content/50">
        No reservations match this view yet.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="table table-sm">
        <thead>
          <tr className="border-base-200 text-[9px] uppercase tracking-[0.14em] text-base-content/45">
            <th>Reservation</th>
            <th>Guest</th>
            <th>Stay</th>
            {!compact && <th>Location</th>}
            <th>Status</th>
            <th className="text-right">Total</th>
            {onViewPayments && <th className="text-right">Payments</th>}
            {compact && !onViewPayments && <th />}
          </tr>
        </thead>
        <tbody>
          {bookings.map((booking) => (
            <tr
              key={booking.id}
              className="border-base-200/70 hover:bg-base-200/45"
            >
              <td>
                <span className="font-mono text-[11px] font-semibold tracking-wide text-primary">
                  {booking.reference}
                </span>
                <span className="mt-1 block text-[10px] text-base-content/40">
                  {booking.rooms} {booking.rooms === 1 ? "room" : "rooms"}
                  {booking.room_types?.length
                    ? " · " + booking.room_types.join(", ")
                    : ""}
                </span>
              </td>
              <td>
                <span className="block text-xs font-medium text-base-content">
                  {booking.guest.name}
                </span>
                <span className="mt-1 block text-[10px] text-base-content/45">
                  {booking.guest.email}
                </span>
              </td>
              <td>
                <span className="block whitespace-nowrap text-xs text-base-content">
                  {format(parseISO(booking.check_in), "MMM d")} –{" "}
                  {format(parseISO(booking.check_out), "MMM d, yyyy")}
                </span>
                <span className="mt-1 block text-[10px] text-base-content/40">
                  {booking.location.name}
                </span>
              </td>
              {!compact && (
                <td className="text-xs text-base-content/65">
                  {booking.location.name}
                </td>
              )}
              <td>
                <div className="flex flex-col items-start gap-1">
                  <BookingStatusBadge value={booking.status} />
                  <span className="text-[9px] capitalize text-base-content/40">
                    {booking.payment_status.replaceAll("_", " ")}
                  </span>
                </div>
              </td>
              <td className="text-right text-xs font-semibold text-primary">
                {money(booking.total, booking.currency)}
              </td>
              {onViewPayments && (
                <td className="text-right">
                  <button
                    type="button"
                    onClick={() => onViewPayments(booking)}
                    className="btn btn-ghost btn-xs gap-1 text-primary"
                  >
                    <ArrowUpRight size={13} /> Review
                  </button>
                </td>
              )}
              {compact && !onViewPayments && (
                <td className="w-6">
                  <ArrowUpRight size={14} className="text-base-content/30" />
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
