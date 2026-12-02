import { Link, useSearchParams } from "react-router";
import {
  ArrowLeft,
  ArrowRight,
  BedDouble,
  CalendarDays,
  MapPin,
  RefreshCw,
  Users,
} from "lucide-react";
import { format, parseISO } from "date-fns";
import { getApiErrorMessage } from "../api/client";
import { useAvailabilityResults, useLocations } from "../hooks/usePublicData";
import type { AvailabilityPayload } from "../types/public";

function positiveInteger(value: string | null): number | null {
  if (!value || !/^\d+$/.test(value)) return null;
  const parsed = Number(value);
  return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : null;
}

function validDate(value: string | null): value is string {
  return Boolean(
    value &&
      /^\d{4}-\d{2}-\d{2}$/.test(value) &&
      !Number.isNaN(parseISO(value).getTime())
  );
}

function money(value: string | number, currency = "PHP") {
  const amount = Number(value);
  if (!Number.isFinite(amount)) return "Price unavailable";

  return new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(amount);
}

function SearchSummary({
  payload,
  locationName,
}: {
  payload: AvailabilityPayload;
  locationName: string;
}) {
  return (
    <div className="mt-8 grid gap-3 border-y border-white/15 py-5 text-white/85 sm:grid-cols-2 lg:grid-cols-4">
      <p className="flex items-center gap-3 text-xs">
        <MapPin size={16} className="text-accent" />
        {locationName}
      </p>
      <p className="flex items-center gap-3 text-xs">
        <CalendarDays size={16} className="text-accent" />
        {format(parseISO(payload.check_in), "MMM d")} –{" "}
        {format(parseISO(payload.check_out), "MMM d, yyyy")}
      </p>
      <p className="flex items-center gap-3 text-xs">
        <Users size={16} className="text-accent" />
        {payload.adults} adults
        {payload.children ? `, ${payload.children} children` : ""}
      </p>
      <p className="flex items-center gap-3 text-xs">
        <BedDouble size={16} className="text-accent" />
        {payload.rooms} {payload.rooms === 1 ? "room" : "rooms"}
      </p>
    </div>
  );
}

export default function AvailabilityPage() {
  const [searchParams] = useSearchParams();
  const locationId = positiveInteger(searchParams.get("location_id"));
  const adults = positiveInteger(searchParams.get("adults"));
  const childrenText = searchParams.get("children") ?? "0";
  const children = /^\d+$/.test(childrenText) ? Number(childrenText) : null;
  const rooms = positiveInteger(searchParams.get("rooms"));
  const checkIn = searchParams.get("check_in");
  const checkOut = searchParams.get("check_out");

  const validSearch = Boolean(
    locationId &&
      adults &&
      children !== null &&
      children >= 0 &&
      rooms &&
      validDate(checkIn) &&
      validDate(checkOut) &&
      checkOut > checkIn &&
      rooms <= adults + children
  );

  const payload: AvailabilityPayload | null = validSearch
    ? {
        location_id: locationId!,
        check_in: checkIn!,
        check_out: checkOut!,
        adults: adults!,
        children: children!,
        rooms: rooms!,
      }
    : null;

  const { data: locations = [] } = useLocations();
  const { data, isPending, isError, error, refetch } =
    useAvailabilityResults(payload);
  const locationName =
    data?.results[0]?.location.name ??
    locations.find((location) => location.id === locationId)?.name ??
    "Your selected destination";

  return (
    <>
      <section className="relative isolate overflow-hidden bg-primary px-6 pb-16 pt-32 text-white sm:px-10 sm:pb-24 lg:px-[8vw] lg:pt-40">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-36 -z-10 size-[34rem] rounded-full border border-white/[0.07] sm:-right-16 sm:-top-48"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-8 -top-20 -z-10 size-[24rem] rounded-full border border-white/[0.07] sm:right-8 sm:-top-32"
        />
        <div className="mx-auto max-w-[1320px]">
          <Link
            to="/#booking"
            className="inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-white/65 transition-colors hover:text-white"
          >
            <ArrowLeft size={14} /> Change search
          </Link>
          <p className="mb-4 mt-10 text-[10px] font-semibold uppercase tracking-[0.24em] text-[#E7DDC8]">
            A&A Garden Suites <span className="mx-2 text-white/30">/</span>{" "}
            Availability
          </p>
          <h1 className="font-serif text-[clamp(46px,7vw,82px)] font-normal leading-[0.98] tracking-[-0.04em]">
            Find your{" "}
            <em className="font-normal italic text-[#E7DDC8]">stay.</em>
          </h1>
          <p className="mt-5 max-w-xl text-sm leading-7 text-white/70">
            Thoughtful spaces, ready when you are. Explore rooms and rates for
            your selected destination.
          </p>
          {payload && (
            <SearchSummary payload={payload} locationName={locationName} />
          )}
        </div>
      </section>

      <main className="min-h-[45vh] bg-[#f8f7f3] px-6 py-12 sm:px-10 sm:py-16 lg:px-[8vw] lg:py-20">
        <div className="mx-auto max-w-[1320px]">
          {!payload ? (
            <div
              role="alert"
              className="border border-primary/10 bg-white p-8 sm:p-10"
            >
              <h2 className="font-serif text-3xl text-primary">
                Your search details are incomplete
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-7 text-base-content/65">
                Choose a destination first, then add valid dates, guests and
                rooms to search for availability.
              </p>
              <Link
                to="/#booking"
                className="mt-6 inline-flex border-b border-primary pb-2 text-[10px] font-semibold uppercase tracking-[0.12em] text-primary"
              >
                Return to search
              </Link>
            </div>
          ) : isPending ? (
            <div
              role="status"
              aria-label="Loading available rooms"
              className="space-y-4"
            >
              {[0, 1, 2].map((item) => (
                <div key={item} className="h-52 animate-pulse bg-[#eee9de]" />
              ))}
              <span className="sr-only">
                Searching room availability and rates
              </span>
            </div>
          ) : isError ? (
            <div
              role="alert"
              className="flex flex-col items-start gap-5 border border-primary/10 bg-white p-8 sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <h2 className="font-serif text-3xl text-primary">
                  We couldn’t load availability
                </h2>
                <p className="mt-2 text-sm leading-7 text-base-content/65">
                  {getApiErrorMessage(error)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => void refetch()}
                className="inline-flex shrink-0 items-center gap-2 border-b border-primary pb-2 text-[10px] font-semibold uppercase tracking-[0.12em] text-primary"
              >
                <RefreshCw size={14} />
                Try again
              </button>
            </div>
          ) : !data?.results.length ? (
            <div className="border border-primary/10 bg-white px-6 py-12 text-center sm:px-10">
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-secondary">
                No rooms found
              </p>
              <h2 className="mt-3 font-serif text-3xl text-primary">
                Try adjusting your stay
              </h2>
              <p className="mx-auto mt-3 max-w-lg text-sm leading-7 text-base-content/65">
                There are no room types available for {locationName} with these
                dates and guest requirements.
              </p>
              <Link
                to="/#booking"
                className="mt-6 inline-flex border-b border-primary pb-2 text-[10px] font-semibold uppercase tracking-[0.12em] text-primary"
              >
                Change search
              </Link>
            </div>
          ) : (
            <>
              <div className="mb-8 flex flex-col justify-between gap-4 border-b border-primary/10 pb-6 sm:flex-row sm:items-end">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-secondary">
                    Curated for your stay
                  </p>
                  <h2 className="mt-2 font-serif text-3xl text-primary sm:text-4xl">
                    {data.total_room_types}{" "}
                    {data.total_room_types === 1 ? "room type" : "room types"}{" "}
                    available
                  </h2>
                </div>
                <p className="inline-flex w-fit items-center gap-2 rounded-full border border-primary/10 bg-white px-4 py-2 text-xs text-base-content/65">
                  <CalendarDays size={14} className="text-accent" />
                  {payload.rooms} {payload.rooms === 1 ? "room" : "rooms"}
                  <span className="text-primary/25">·</span>
                  {data.search.nights}{" "}
                  {data.search.nights === 1 ? "night" : "nights"}
                </p>
              </div>
              <div className="space-y-5">
                {data.results.map((room) => {
                  const currency = room.pricing.currency ?? "PHP";
                  const stayTotal = Number(room.pricing.total) * payload.rooms;
                  const bookingParams = new URLSearchParams({
                    location_id: String(payload.location_id),
                    check_in: payload.check_in,
                    check_out: payload.check_out,
                    adults: String(payload.adults),
                    children: String(payload.children),
                    rooms: String(payload.rooms),
                    room_type_id: String(room.room_type_id),
                  });
                  return (
                    <article
                      key={`${room.property.id}-${room.room_type_id}`}
                      className="group grid gap-6 border border-primary/10 bg-white p-6 shadow-[0_8px_30px_-24px_rgba(36,54,40,0.45)] transition-shadow hover:shadow-[0_18px_40px_-24px_rgba(36,54,40,0.35)] sm:p-8 lg:grid-cols-[1fr_auto] lg:items-center"
                    >
                      <div>
                        <p className="text-[10px] font-semibold uppercase tracking-[0.17em] text-secondary">
                          {room.property.name}
                        </p>
                        <h3 className="mt-3 font-serif text-3xl leading-tight text-primary sm:text-4xl">
                          {room.name}
                        </h3>
                        <p className="mt-3 flex items-center gap-2 text-xs text-base-content/55">
                          <MapPin size={14} className="text-accent" />
                          {room.location.name}
                        </p>
                        <div className="mt-6 flex flex-wrap gap-2 text-xs text-base-content/65">
                          {room.capacity && (
                            <span className="inline-flex items-center gap-2 rounded-full bg-[#f7f5ef] px-3 py-2">
                              <Users size={14} className="text-accent" />
                              Up to {room.capacity.max_occupancy} guests
                            </span>
                          )}
                          <span className="inline-flex items-center gap-2 rounded-full bg-[#f7f5ef] px-3 py-2">
                            <BedDouble size={14} className="text-accent" />
                            {room.available_units}{" "}
                            {room.available_units === 1 ? "unit" : "units"}{" "}
                            available
                          </span>
                        </div>
                      </div>
                      <div className="border-t border-primary/10 pt-5 lg:min-w-72 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-1 lg:text-right">
                        <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-base-content/50">
                          Total for {payload.rooms}{" "}
                          {payload.rooms === 1 ? "room" : "rooms"}
                        </p>
                        <p className="mt-2 font-serif text-4xl tracking-tight text-primary">
                          {money(stayTotal, currency)}
                        </p>
                        <p className="mt-2 text-xs text-base-content/55">
                          {money(room.pricing.total, currency)} per room{" "}
                          <span className="px-1 text-primary/25">·</span>{" "}
                          {room.pricing.nights}{" "}
                          {room.pricing.nights === 1 ? "night" : "nights"}
                        </p>
                        <Link
                          to={`/booking?${bookingParams.toString()}`}
                          className="group mt-5 inline-flex min-h-12 w-full items-center justify-center gap-3 bg-primary px-5 text-[10px] font-semibold uppercase tracking-[0.13em] text-white transition-colors hover:bg-[#245746] lg:w-auto"
                        >
                          Select this room{" "}
                          <ArrowRight
                            size={15}
                            className="transition-transform group-hover:translate-x-1"
                          />
                        </Link>
                      </div>
                    </article>
                  );
                })}
              </div>
              <p className="mt-7 border-l-2 border-accent/50 pl-4 text-xs leading-6 text-base-content/50">
                Rates are based on the selected dates and room count. Final
                availability is confirmed when you continue with a booking.
              </p>
            </>
          )}
        </div>
      </main>
    </>
  );
}
