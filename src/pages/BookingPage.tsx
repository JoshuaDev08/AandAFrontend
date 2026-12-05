import { useCallback, useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { zodResolver } from "@hookform/resolvers/zod";
import { differenceInCalendarDays, format, parseISO } from "date-fns";
import { motion, useReducedMotion } from "motion/react";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronRight,
  CreditCard,
  MapPin,
  CalendarDays,
  Users,
  BedDouble,
  ShieldCheck,
  Sparkles,
  LoaderCircle,
  RotateCcw,
} from "lucide-react";

import { getApiErrorMessage } from "../api/client";
import { publicApi } from "../api/publicApi";
import { paymentApi } from "../api/paymentApi";
import { useAvailabilityResults, useLocations } from "../hooks/usePublicData";
import BookingHeader from "../components/booking/BookingHeader";
import BookingPaymentPanel from "../components/booking/BookingPaymentPanel";
import type { AvailabilityPayload, BookingConfirmation } from "../types/public";

const bookingSchema = z
  .object({
    location_id: z.number().int().positive("Choose a destination."),
    check_in: z.string().min(1, "Choose your arrival date."),
    check_out: z.string().min(1, "Choose your departure date."),
    adults: z.number().int().min(1, "At least one adult is required."),
    children: z.number().int().min(0),
    rooms: z.number().int().min(1).max(10),
    room_type_id: z.number().nullable(),
    add_ons: z.array(z.string()),
    first_name: z
      .string()
      .trim()
      .min(1, "Enter the guest’s first name.")
      .max(100),
    last_name: z
      .string()
      .trim()
      .min(1, "Enter the guest’s last name.")
      .max(100),
    email: z.string().trim().email("Enter a valid email address.").max(255),
    phone: z.string().max(30),
    special_requests: z.string().max(2000),
  })
  .superRefine((values, context) => {
    if (
      values.check_in &&
      values.check_out &&
      values.check_out <= values.check_in
    ) {
      context.addIssue({
        code: "custom",
        message: "Departure must be after arrival.",
        path: ["check_out"],
      });
    }
    if (values.rooms > values.adults) {
      context.addIssue({
        code: "custom",
        message: "Each room needs at least one adult.",
        path: ["rooms"],
      });
    }
  });

type BookingForm = z.infer<typeof bookingSchema>;

const steps = [
  "Location",
  "Dates",
  "Room",
  "Add-ons",
  "Guest info",
  "Payment",
  "Confirmation",
];
const extras = [
  {
    id: "breakfast",
    title: "Breakfast",
    description: "Ask the team about breakfast options during your stay.",
  },
  {
    id: "transfer",
    title: "Airport transfer",
    description: "Request details for a transfer to the resort.",
  },
  {
    id: "early-checkin",
    title: "Early check-in",
    description: "Let us know if you would like an earlier arrival.",
  },
];

const inputClass =
  "mt-2 h-12 w-full border border-primary/15 bg-white px-4 text-sm text-base-content outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/10";
const labelClass =
  "block text-[10px] font-semibold uppercase tracking-[0.14em] text-primary/65";

function numberParam(params: URLSearchParams, key: string, fallback: number) {
  const value = Number(params.get(key));
  return Number.isSafeInteger(value) && value > 0 ? value : fallback;
}

function money(amount: string | number, currency = "PHP") {
  const value = Number(amount);
  if (!Number.isFinite(value)) return "Price pending";
  return new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(value);
}

function distribute(total: number, roomCount: number) {
  return Array.from(
    { length: roomCount },
    (_, index) =>
      Math.floor(total / roomCount) + (index < total % roomCount ? 1 : 0)
  );
}

export default function BookingPage() {
  const [searchParams] = useSearchParams();
  const reduceMotion = useReducedMotion();
  const {
    data: locations = [],
    isPending: locationsLoading,
    isError: locationsError,
  } = useLocations();
  const [step, setStep] = useState(searchParams.has("room_type_id") ? 2 : 0);
  const paymentReference = searchParams.get("reference");
  const [confirmation, setConfirmation] = useState<BookingConfirmation | null>(
    () => {
      if (!paymentReference) return null;
      const saved = sessionStorage.getItem(
        "booking-confirmation:" + paymentReference
      );
      if (!saved) return null;
      try {
        return JSON.parse(saved) as BookingConfirmation;
      } catch {
        return null;
      }
    }
  );
  const [restoringPayment, setRestoringPayment] = useState(() =>
    Boolean(
      paymentReference &&
        sessionStorage.getItem("booking-payment-token:" + paymentReference)
    )
  );
  const [submitError, setSubmitError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const updateConfirmation = useCallback((booking: BookingConfirmation) => {
    setConfirmation(booking);
    sessionStorage.setItem(
      "booking-confirmation:" + booking.reference,
      JSON.stringify(booking),
    );
  }, []);

  const {
    register,
    control,
    setValue,
    trigger,
    handleSubmit,
    formState: { errors },
  } = useForm<BookingForm>({
    resolver: zodResolver(bookingSchema),
    shouldUnregister: false,
    defaultValues: {
      location_id: numberParam(searchParams, "location_id", 0),
      check_in: searchParams.get("check_in") ?? "",
      check_out: searchParams.get("check_out") ?? "",
      adults: numberParam(searchParams, "adults", 2),
      children: Number(searchParams.get("children") ?? 0) || 0,
      rooms: numberParam(searchParams, "rooms", 1),
      room_type_id: searchParams.has("room_type_id")
        ? numberParam(searchParams, "room_type_id", 0)
        : null,
      add_ons: [],
      first_name: "",
      last_name: "",
      email: "",
      phone: "",
      special_requests: "",
    },
  });

  useEffect(() => {
    const reference = searchParams.get("reference");
    if (!reference) return;

    const token = sessionStorage.getItem("booking-payment-token:" + reference);
    if (!token) return;
    void paymentApi
      .overview(reference, token)
      .then((overview) => updateConfirmation(overview.booking))
      .catch(() => undefined)
      .finally(() => setRestoringPayment(false));
  }, [searchParams, updateConfirmation]);

  const values = useWatch({ control }) as BookingForm;
  const availabilityPayload: AvailabilityPayload | null =
    step >= 2 &&
    values.location_id &&
    values.check_in &&
    values.check_out &&
    values.adults >= 1
      ? {
          location_id: values.location_id,
          check_in: values.check_in,
          check_out: values.check_out,
          adults: values.adults,
          children: values.children,
          rooms: values.rooms,
        }
      : null;
  const {
    data: availability,
    isPending: searching,
    isError: searchError,
    error: availabilityError,
    refetch,
  } = useAvailabilityResults(availabilityPayload);

  const selectedRoom = availability?.results.find(
    (room) => room.room_type_id === values.room_type_id
  );
  const location = locations.find((item) => item.id === values.location_id);
  const nights =
    values.check_in && values.check_out && values.check_out > values.check_in
      ? differenceInCalendarDays(
          parseISO(values.check_out),
          parseISO(values.check_in)
        )
      : 0;
  const estimatedTotal = selectedRoom
    ? Number(selectedRoom.pricing.total) * values.rooms
    : null;
  const selectedExtras = extras.filter((extra) =>
    values.add_ons.includes(extra.id)
  );

  const stepFields: Array<Array<keyof BookingForm>> = [
    ["location_id"],
    ["check_in", "check_out", "adults", "children", "rooms"],
    ["room_type_id"],
    [],
    ["first_name", "last_name", "email", "phone", "special_requests"],
    [],
    [],
  ];

  async function goNext() {
    if (step === 5) {
      await handleSubmit(submitBooking)();
      return;
    }
    const valid = await trigger(stepFields[step] as (keyof BookingForm)[]);
    if (valid) setStep((current) => Math.min(6, current + 1));
  }

  async function submitBooking(form: BookingForm) {
    if (!selectedRoom) {
      setStep(2);
      setSubmitError("Please choose an available room type before continuing.");
      return;
    }

    setSubmitting(true);
    setSubmitError("");
    try {
      const addonNote = selectedExtras.length
        ? `Requests to discuss (not confirmed or charged): ${selectedExtras
            .map((item) => item.title)
            .join(", ")}.`
        : "";
      const requestNote = form.special_requests.trim();
      const specialRequests = [addonNote, requestNote]
        .filter(Boolean)
        .join("\n\n");
      const adultsByRoom = distribute(form.adults, form.rooms);
      const childrenByRoom = distribute(form.children, form.rooms);

      const result = await publicApi.createBooking({
        location_id: form.location_id,
        check_in: form.check_in,
        check_out: form.check_out,
        room_type_id: form.room_type_id!,
        room_count: form.rooms,
        room_guests: adultsByRoom.map((adults, index) => ({
          adults,
          children: childrenByRoom[index],
        })),
        primary_guest: {
          first_name: form.first_name.trim(),
          last_name: form.last_name.trim(),
          email: form.email.trim(),
          phone: form.phone.trim() || undefined,
        },
        ...(specialRequests ? { special_requests: specialRequests } : {}),
      });
      sessionStorage.setItem(
        "booking-confirmation:" + result.reference,
        JSON.stringify(result)
      );
      setConfirmation(result);
      setStep(6);
      window.scrollTo({
        top: 0,
        behavior: reduceMotion ? "instant" : "smooth",
      });
    } catch (error) {
      setSubmitError(getApiErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  }

  const fieldError = (name: keyof BookingForm) =>
    errors[name]?.message?.toString();

  const stepMotion = reduceMotion
    ? { initial: false as const, animate: { opacity: 1 }, exit: { opacity: 1 } }
    : {
        initial: { opacity: 0, y: 12 },
        animate: { opacity: 1, y: 0 },
        exit: { opacity: 0, y: -8 },
      };

  if (confirmation) {
    return (
      <main className="min-h-screen bg-[#f8f7f3] px-5 pb-20 pt-32 sm:px-8 lg:pt-40">
        <motion.section
          {...stepMotion}
          className="mx-auto max-w-3xl border border-primary/10 bg-white px-6 py-12 text-center shadow-sm sm:px-14 sm:py-16"
        >
          <span className="mx-auto flex size-16 items-center justify-center rounded-full bg-secondary/15 text-primary">
            <CheckCircle2 size={32} strokeWidth={1.5} />
          </span>
          <p className="mt-7 text-[10px] font-semibold uppercase tracking-[0.22em] text-secondary">
            Reservation request received
          </p>
          <h1 className="mt-3 font-serif text-4xl leading-tight text-primary sm:text-5xl">
            Your stay is taking shape.
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-base-content/65">
            We’ve received your reservation request. Verify your email below to
            manage payment, submit a transfer receipt, or review your balance.
          </p>
          <div className="mx-auto mt-9 max-w-md border-y border-primary/10 py-6 text-left">
            <div className="flex items-center justify-between gap-4">
              <span className="text-xs text-base-content/55">
                Booking reference
              </span>
              <span className="font-mono text-sm font-semibold tracking-wide text-primary">
                {confirmation.reference}
              </span>
            </div>
            <div className="mt-4 flex items-center justify-between gap-4">
              <span className="text-xs text-base-content/55">Status</span>
              <span className="rounded-full bg-accent/15 px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-primary">
                {confirmation.status.replaceAll("_", " ")}
              </span>
            </div>
            <div className="mt-3 flex items-center justify-between gap-4">
              <span className="text-xs text-base-content/55">Payment</span>
              <span className="rounded-full bg-secondary/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-primary">
                {confirmation.payment_status.replaceAll("_", " ")}
              </span>
            </div>
            <div className="mt-4 flex items-center justify-between gap-4">
              <span className="text-xs text-base-content/55">Stay total</span>
              <span className="font-serif text-2xl text-primary">
                {money(confirmation.total, confirmation.currency)}
              </span>
            </div>
          </div>
          <p className="mt-5 text-xs text-base-content/55">
            A confirmation summary is ready for{" "}
            {confirmation.primary_guest.email}.
          </p>
          <BookingPaymentPanel
            booking={confirmation}
            onBookingUpdate={updateConfirmation}
            paymentReturned={searchParams.get("payment") === "return"}
          />
          <Link
            to="/"
            className="mt-8 inline-flex min-h-12 items-center justify-center gap-3 bg-primary px-7 text-[10px] font-semibold uppercase tracking-[0.15em] text-white transition-colors hover:bg-primary/90"
          >
            Return home <ArrowRight size={15} />
          </Link>
        </motion.section>
      </main>
    );
  }

  if (restoringPayment) {
    return (
      <main className="grid min-h-screen place-items-center bg-[#f8f7f3] px-5">
        <div className="text-center">
          <span className="loading loading-spinner loading-md text-primary" />
          <p className="mt-4 text-sm text-base-content/60">
            Restoring your booking payment details…
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#f8f7f3] pb-20">
      <BookingHeader canEditStay={step > 0} onEditStay={() => setStep(0)} />

      <section
        className="mx-auto max-w-[1320px] px-5 pt-8 sm:px-8 lg:px-[8vw] lg:pt-12"
        aria-label="Booking progress"
      >
        <ol className="grid grid-cols-4 gap-2 md:grid-cols-7">
          {steps.map((label, index) => (
            <li
              key={label}
              className={`border-t-2 pt-3 ${
                index <= step ? "border-accent" : "border-primary/10"
              }`}
            >
              <span
                className={`text-[9px] font-semibold uppercase tracking-[0.11em] sm:text-[10px] ${
                  index === step
                    ? "text-primary"
                    : index < step
                    ? "text-secondary"
                    : "text-base-content/35"
                }`}
              >
                <span className="mr-1.5">
                  {index < step ? "✓" : `0${index + 1}`}
                </span>
                {label}
              </span>
            </li>
          ))}
        </ol>
      </section>

      <div className="mx-auto grid max-w-[1320px] gap-8 px-5 pt-8 sm:px-8 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-12 lg:px-[8vw] lg:pt-10">
        <section className="min-w-0 border border-primary/10 bg-white p-5 sm:p-8 lg:p-10">
          <div className="mb-8 flex items-start justify-between gap-5 border-b border-primary/10 pb-6">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-secondary">
                Step {step + 1} of 6
              </p>
              <h2 className="mt-2 font-serif text-3xl text-primary sm:text-4xl">
                {steps[step]}
              </h2>
            </div>
            {step > 0 && (
              <button
                type="button"
                onClick={() => setStep((current) => Math.max(0, current - 1))}
                className="inline-flex shrink-0 items-center gap-2 py-2 text-[10px] font-semibold uppercase tracking-[0.12em] text-primary/65 transition-colors hover:text-primary"
              >
                <ArrowLeft size={14} />
                Back
              </button>
            )}
          </div>

          <motion.div
            key={step}
            {...stepMotion}
            transition={{
              duration: reduceMotion ? 0 : 0.28,
              ease: [0.22, 1, 0.36, 1],
            }}
          >
            {step === 0 && (
              <div>
                <p className="mb-6 max-w-xl text-sm leading-7 text-base-content/65">
                  Choose the destination for your getaway. You can review dates
                  and room options on the next steps.
                </p>
                {locationsLoading ? (
                  <div className="h-14 animate-pulse bg-base-200" />
                ) : locationsError ? (
                  <div
                    role="alert"
                    className="border border-error/20 bg-error/5 p-4 text-sm text-error"
                  >
                    We couldn’t load destinations. Please refresh and try again.
                  </div>
                ) : !locations.length ? (
                  <div className="border border-primary/10 p-5 text-sm text-base-content/60">
                    No destinations are available at the moment.
                  </div>
                ) : (
                  <div className="grid gap-3 sm:grid-cols-2">
                    {locations.map((item) => {
                      const selected = values.location_id === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() =>
                            setValue("location_id", item.id, {
                              shouldValidate: true,
                            })
                          }
                          className={`group flex min-h-28 items-center justify-between border p-5 text-left transition-all ${
                            selected
                              ? "border-primary bg-primary/[0.04] ring-1 ring-primary"
                              : "border-primary/10 hover:border-primary/40"
                          }`}
                        >
                          <span>
                            <span className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-secondary">
                              <MapPin size={13} /> Destination
                            </span>
                            <span className="mt-2 block font-serif text-2xl text-primary">
                              {item.name}
                            </span>
                            {item.short_description && (
                              <span className="mt-1 line-clamp-1 block text-xs text-base-content/50">
                                {item.short_description}
                              </span>
                            )}
                          </span>
                          <span
                            className={`ml-3 flex size-6 shrink-0 items-center justify-center rounded-full border ${
                              selected
                                ? "border-primary bg-primary text-white"
                                : "border-primary/20 text-transparent"
                            }`}
                          >
                            <Check size={13} />
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
                {fieldError("location_id") && (
                  <p role="alert" className="mt-3 text-xs text-error">
                    {fieldError("location_id")}
                  </p>
                )}
              </div>
            )}

            {step === 1 && (
              <div>
                <p className="mb-6 text-sm leading-7 text-base-content/65">
                  When should we expect you, and how many guests are travelling?
                </p>
                <div className="grid gap-5 sm:grid-cols-2">
                  <label className={labelClass}>
                    Check-in
                    <input
                      type="date"
                      min={format(new Date(), "yyyy-MM-dd")}
                      {...register("check_in")}
                      className={inputClass}
                    />
                    {fieldError("check_in") && (
                      <span
                        role="alert"
                        className="mt-1 block text-xs normal-case tracking-normal text-error"
                      >
                        {fieldError("check_in")}
                      </span>
                    )}
                  </label>
                  <label className={labelClass}>
                    Check-out
                    <input
                      type="date"
                      min={values.check_in || format(new Date(), "yyyy-MM-dd")}
                      {...register("check_out")}
                      className={inputClass}
                    />
                    {fieldError("check_out") && (
                      <span
                        role="alert"
                        className="mt-1 block text-xs normal-case tracking-normal text-error"
                      >
                        {fieldError("check_out")}
                      </span>
                    )}
                  </label>
                  <label className={labelClass}>
                    Adults
                    <select
                      {...register("adults", { valueAsNumber: true })}
                      className={inputClass}
                    >
                      {Array.from({ length: 10 }, (_, index) => index + 1).map(
                        (n) => (
                          <option key={n} value={n}>
                            {n} {n === 1 ? "adult" : "adults"}
                          </option>
                        )
                      )}
                    </select>
                  </label>
                  <label className={labelClass}>
                    Children
                    <select
                      {...register("children", { valueAsNumber: true })}
                      className={inputClass}
                    >
                      {Array.from({ length: 11 }, (_, n) => (
                        <option key={n} value={n}>
                          {n} {n === 1 ? "child" : "children"}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className={labelClass}>
                    Rooms
                    <select
                      {...register("rooms", { valueAsNumber: true })}
                      className={inputClass}
                    >
                      {Array.from(
                        { length: Math.min(10, values.adults) },
                        (_, index) => index + 1
                      ).map((n) => (
                        <option key={n} value={n}>
                          {n} {n === 1 ? "room" : "rooms"}
                        </option>
                      ))}
                    </select>
                    {fieldError("rooms") && (
                      <span
                        role="alert"
                        className="mt-1 block text-xs normal-case tracking-normal text-error"
                      >
                        {fieldError("rooms")}
                      </span>
                    )}
                  </label>
                </div>
                <p className="mt-5 flex items-start gap-2 text-xs leading-5 text-base-content/50">
                  <CalendarDays
                    size={14}
                    className="mt-0.5 shrink-0 text-accent"
                  />
                  Choose dates within the next 30 nights. You can change them
                  before submitting your booking.
                </p>
              </div>
            )}

            {step === 2 && (
              <div>
                <p className="mb-6 text-sm leading-7 text-base-content/65">
                  Choose a room type for {values.rooms}{" "}
                  {values.rooms === 1 ? "room" : "rooms"}. Your exact room
                  assignment is confirmed by the resort.
                </p>
                {!availabilityPayload ? (
                  <div
                    role="alert"
                    className="border border-primary/10 bg-base-100 p-5 text-sm text-base-content/60"
                  >
                    Select your destination and dates first.{" "}
                    <button
                      type="button"
                      className="ml-1 border-b border-primary text-primary"
                      onClick={() => setStep(0)}
                    >
                      Return to the first step
                    </button>
                    .
                  </div>
                ) : searching ? (
                  <div className="space-y-3" role="status">
                    <div className="h-40 animate-pulse bg-base-200" />
                    <div className="h-40 animate-pulse bg-base-200" />
                    <span className="sr-only">
                      Searching available room types
                    </span>
                  </div>
                ) : searchError ? (
                  <div
                    role="alert"
                    className="border border-error/20 bg-error/5 p-5"
                  >
                    <p className="text-sm text-error">
                      {getApiErrorMessage(availabilityError)}
                    </p>
                    <button
                      type="button"
                      onClick={() => void refetch()}
                      className="mt-3 inline-flex items-center gap-2 text-xs font-semibold text-primary"
                    >
                      <RotateCcw size={13} />
                      Try again
                    </button>
                  </div>
                ) : !availability?.results.length ? (
                  <div className="border border-primary/10 bg-base-100 p-6">
                    <p className="font-serif text-2xl text-primary">
                      No rooms match those details
                    </p>
                    <p className="mt-2 text-sm leading-6 text-base-content/60">
                      Try another date range or reduce the number of rooms.
                    </p>
                    <button
                      type="button"
                      onClick={() => setStep(1)}
                      className="mt-4 border-b border-primary pb-1 text-[10px] font-semibold uppercase tracking-wider text-primary"
                    >
                      Change dates
                    </button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {availability.results.map((room) => {
                      const selected =
                        values.room_type_id === room.room_type_id;
                      const roomTotal =
                        Number(room.pricing.total) * values.rooms;
                      const fitsUnitCount =
                        room.available_units >= values.rooms;
                      return (
                        <button
                          key={room.room_type_id}
                          type="button"
                          disabled={!fitsUnitCount}
                          onClick={() =>
                            setValue("room_type_id", room.room_type_id, {
                              shouldValidate: true,
                            })
                          }
                          className={`grid w-full gap-5 border p-5 text-left transition-all sm:grid-cols-[1fr_auto] sm:items-center sm:p-6 ${
                            selected
                              ? "border-primary bg-primary/[0.035] ring-1 ring-primary"
                              : "border-primary/10 hover:border-primary/35"
                          } disabled:cursor-not-allowed disabled:opacity-50`}
                        >
                          <span>
                            <span className="text-[10px] font-semibold uppercase tracking-[0.15em] text-secondary">
                              {room.property.name}
                            </span>
                            <span className="mt-2 block font-serif text-2xl text-primary">
                              {room.name}
                            </span>
                            <span className="mt-2 flex flex-wrap gap-x-4 gap-y-2 text-xs text-base-content/55">
                              <span className="inline-flex items-center gap-1.5">
                                <Users size={13} />
                                Up to {room.capacity?.max_occupancy ?? "—"}{" "}
                                guests per room
                              </span>
                              <span className="inline-flex items-center gap-1.5">
                                <BedDouble size={13} />
                                {room.available_units} available
                              </span>
                            </span>
                          </span>
                          <span className="flex items-center justify-between gap-5 border-t border-primary/10 pt-4 sm:block sm:border-0 sm:pt-0 sm:text-right">
                            <span className="block">
                              <span className="block text-[9px] font-semibold uppercase tracking-wider text-base-content/45">
                                Stay total
                              </span>
                              <span className="mt-1 block font-serif text-2xl text-primary">
                                {money(roomTotal, room.pricing.currency)}
                              </span>
                              <span className="mt-1 block text-[10px] text-base-content/50">
                                {money(
                                  room.pricing.total,
                                  room.pricing.currency
                                )}{" "}
                                / room / night
                              </span>
                            </span>
                            <span
                              className={`flex size-6 shrink-0 items-center justify-center rounded-full border ${
                                selected
                                  ? "border-primary bg-primary text-white"
                                  : "border-primary/20 text-transparent"
                              }`}
                            >
                              <Check size={13} />
                            </span>
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
                {fieldError("room_type_id") && (
                  <p role="alert" className="mt-3 text-xs text-error">
                    Choose an available room type to continue.
                  </p>
                )}
                {availability && (
                  <p className="mt-5 text-xs text-base-content/50">
                    Prices are estimates until the booking request is accepted.{" "}
                    {nights} {nights === 1 ? "night" : "nights"} ·{" "}
                    {values.adults} adults · {values.children} children
                  </p>
                )}
              </div>
            )}

            {step === 3 && (
              <div>
                <p className="mb-6 max-w-2xl text-sm leading-7 text-base-content/65">
                  Would you like us to follow up about any extras? These are
                  requests only, are not guaranteed, and won’t add a charge to
                  this booking request.
                </p>
                <div className="space-y-3">
                  {extras.map((extra) => {
                    const checked = values.add_ons.includes(extra.id);
                    return (
                      <label
                        key={extra.id}
                        className={`flex cursor-pointer items-start gap-4 border p-5 transition-colors ${
                          checked
                            ? "border-primary bg-primary/[0.035]"
                            : "border-primary/10 hover:border-primary/30"
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={(event) =>
                            setValue(
                              "add_ons",
                              event.target.checked
                                ? [...values.add_ons, extra.id]
                                : values.add_ons.filter((id) => id !== extra.id)
                            )
                          }
                          className="checkbox checkbox-sm mt-1 rounded-none border-primary/30 checked:border-primary checked:bg-primary"
                        />
                        <span>
                          <span className="flex items-center gap-2 font-serif text-xl text-primary">
                            <Sparkles size={15} className="text-accent" />
                            {extra.title}
                          </span>
                          <span className="mt-1 block text-xs leading-5 text-base-content/55">
                            {extra.description}
                          </span>
                        </span>
                      </label>
                    );
                  })}
                </div>
                <p className="mt-5 border-l-2 border-accent/60 pl-4 text-xs leading-5 text-base-content/55">
                  The resort team will confirm availability and any applicable
                  price before adding an extra.
                </p>
              </div>
            )}

            {step === 4 && (
              <div>
                <p className="mb-6 text-sm leading-7 text-base-content/65">
                  Who should we contact about this reservation?
                </p>
                <div className="grid gap-5 sm:grid-cols-2">
                  <label className={labelClass}>
                    First name
                    <input
                      autoComplete="given-name"
                      {...register("first_name")}
                      className={inputClass}
                    />
                    {fieldError("first_name") && (
                      <span
                        role="alert"
                        className="mt-1 block text-xs normal-case tracking-normal text-error"
                      >
                        {fieldError("first_name")}
                      </span>
                    )}
                  </label>
                  <label className={labelClass}>
                    Last name
                    <input
                      autoComplete="family-name"
                      {...register("last_name")}
                      className={inputClass}
                    />
                    {fieldError("last_name") && (
                      <span
                        role="alert"
                        className="mt-1 block text-xs normal-case tracking-normal text-error"
                      >
                        {fieldError("last_name")}
                      </span>
                    )}
                  </label>
                  <label className={labelClass}>
                    Email address
                    <input
                      type="email"
                      autoComplete="email"
                      {...register("email")}
                      className={inputClass}
                    />
                    {fieldError("email") && (
                      <span
                        role="alert"
                        className="mt-1 block text-xs normal-case tracking-normal text-error"
                      >
                        {fieldError("email")}
                      </span>
                    )}
                  </label>
                  <label className={labelClass}>
                    Phone{" "}
                    <span className="font-normal normal-case tracking-normal text-base-content/40">
                      (optional)
                    </span>
                    <input
                      type="tel"
                      autoComplete="tel"
                      {...register("phone")}
                      className={inputClass}
                    />
                    {fieldError("phone") && (
                      <span
                        role="alert"
                        className="mt-1 block text-xs normal-case tracking-normal text-error"
                      >
                        {fieldError("phone")}
                      </span>
                    )}
                  </label>
                  <label className={`${labelClass} sm:col-span-2`}>
                    Anything else we should know?{" "}
                    <span className="font-normal normal-case tracking-normal text-base-content/40">
                      (optional)
                    </span>
                    <textarea
                      rows={4}
                      {...register("special_requests")}
                      className="mt-2 w-full resize-y border border-primary/15 bg-white px-4 py-3 text-sm text-base-content outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/10"
                      placeholder="Share arrival notes or other requests."
                    />
                    {fieldError("special_requests") && (
                      <span
                        role="alert"
                        className="mt-1 block text-xs normal-case tracking-normal text-error"
                      >
                        {fieldError("special_requests")}
                      </span>
                    )}
                  </label>
                </div>
              </div>
            )}

            {step === 5 && (
              <div>
                <p className="mb-6 max-w-2xl text-sm leading-7 text-base-content/65">
                  We’ll save your reservation first. Then verify your email to
                  submit a manual payment, upload a transfer receipt, or use
                  PayMongo test checkout when its test key is configured.
                </p>
                <div className="border border-primary/10 bg-base-100 p-6 sm:p-8">
                  <div className="flex items-start gap-4">
                    <span className="flex size-11 shrink-0 items-center justify-center bg-primary text-white">
                      <CreditCard size={19} />
                    </span>
                    <div>
                      <h3 className="font-serif text-2xl text-primary">
                        Pay later with the resort
                      </h3>
                      <p className="mt-2 text-sm leading-6 text-base-content/60">
                        No card details are needed. Your request will be saved
                        with an unpaid status, and staff will contact you about
                        payment.
                      </p>
                    </div>
                  </div>
                  <div className="mt-6 border-t border-primary/10 pt-5">
                    <p className="flex items-center gap-2 text-xs font-medium text-primary">
                      <ShieldCheck size={15} className="text-secondary" />
                      Your reservation details are sent securely.
                    </p>
                  </div>
                </div>
                {submitError && (
                  <div
                    role="alert"
                    className="mt-5 border border-error/20 bg-error/5 p-4 text-sm leading-6 text-error"
                  >
                    {submitError}
                  </div>
                )}
              </div>
            )}
          </motion.div>

          <div className="mt-9 flex flex-col-reverse justify-between gap-3 border-t border-primary/10 pt-6 sm:flex-row sm:items-center">
            {step > 0 ? (
              <button
                type="button"
                disabled={submitting}
                onClick={() => setStep((current) => Math.max(0, current - 1))}
                className="inline-flex min-h-12 items-center justify-center gap-2 border border-primary/15 px-5 text-[10px] font-semibold uppercase tracking-[0.13em] text-primary transition-colors hover:bg-base-100 disabled:opacity-50"
              >
                <ArrowLeft size={14} />
                Previous
              </button>
            ) : (
              <span className="hidden sm:block" />
            )}
            <button
              type="button"
              disabled={
                submitting ||
                (step === 0 &&
                  (locationsLoading || locationsError || !locations.length)) ||
                (step === 2 && (searching || !selectedRoom))
              }
              onClick={() => void goNext()}
              className="inline-flex min-h-12 items-center justify-center gap-3 bg-primary px-6 text-[10px] font-semibold uppercase tracking-[0.13em] text-white transition-colors hover:bg-[#245746] disabled:cursor-not-allowed disabled:opacity-45"
            >
              {submitting ? (
                <>
                  <LoaderCircle size={15} className="animate-spin" />
                  Sending request
                </>
              ) : step === 5 ? (
                <>
                  Submit reservation <Check size={15} />
                </>
              ) : (
                <>
                  Continue <ArrowRight size={15} />
                </>
              )}
            </button>
          </div>
        </section>

        <aside className="h-fit border border-primary/10 bg-white p-6 lg:sticky lg:top-28">
          <div className="flex items-center justify-between border-b border-primary/10 pb-4">
            <p className="text-[10px] font-semibold uppercase tracking-[0.17em] text-primary">
              Your stay
            </p>
            <ChevronRight size={15} className="text-accent" />
          </div>
          {location ? (
            <p className="mt-5 flex items-center gap-2 text-sm font-medium text-primary">
              <MapPin size={15} className="text-accent" />
              {location.name}
            </p>
          ) : (
            <p className="mt-5 text-sm text-base-content/40">
              Destination not selected
            </p>
          )}
          {nights > 0 && (
            <p className="mt-3 flex items-center gap-2 text-xs text-base-content/65">
              <CalendarDays size={14} className="text-secondary" />
              {format(parseISO(values.check_in), "MMM d")} –{" "}
              {format(parseISO(values.check_out), "MMM d, yyyy")}{" "}
              <span className="text-base-content/35">·</span>
              {nights} {nights === 1 ? "night" : "nights"}
            </p>
          )}
          {(values.adults || values.children) && (
            <p className="mt-3 flex items-center gap-2 text-xs text-base-content/65">
              <Users size={14} className="text-secondary" />
              {values.adults} adults
              {values.children ? `, ${values.children} children` : ""}
              <span className="text-base-content/35">·</span>
              {values.rooms} {values.rooms === 1 ? "room" : "rooms"}
            </p>
          )}
          {selectedRoom && (
            <div className="mt-5 border-t border-primary/10 pt-5">
              <p className="flex items-center gap-2 text-xs font-medium text-primary">
                <BedDouble size={14} className="text-secondary" />
                {selectedRoom.name}
              </p>
              <div className="mt-5 flex items-end justify-between gap-3">
                <span className="text-[10px] uppercase tracking-wider text-base-content/50">
                  Estimated total
                </span>
                <span className="font-serif text-2xl text-primary">
                  {money(estimatedTotal ?? 0, selectedRoom.pricing.currency)}
                </span>
              </div>
              <p className="mt-1 text-right text-[10px] text-base-content/45">
                Final amount confirmed by the resort
              </p>
            </div>
          )}
          {selectedExtras.length > 0 && (
            <div className="mt-5 border-t border-primary/10 pt-4">
              <p className="text-[9px] font-semibold uppercase tracking-wider text-base-content/45">
                Requests to discuss
              </p>
              <ul className="mt-2 space-y-1 text-xs text-base-content/65">
                {selectedExtras.map((extra) => (
                  <li key={extra.id}>· {extra.title}</li>
                ))}
              </ul>
            </div>
          )}
          <div className="mt-5 border-t border-primary/10 pt-4">
            <p className="flex items-start gap-2 text-[11px] leading-5 text-base-content/50">
              <ShieldCheck
                size={14}
                className="mt-0.5 shrink-0 text-secondary"
              />
              After saving the reservation, you can choose a payment method and
              pay a deposit or the remaining balance.
            </p>
          </div>
          {step > 0 && step < 6 && (
            <button
              type="button"
              onClick={() => setStep(0)}
              className="mt-5 text-[9px] font-semibold uppercase tracking-[0.13em] text-primary/55 underline underline-offset-4 hover:text-primary"
            >
              Edit stay details
            </button>
          )}
        </aside>
      </div>
    </main>
  );
}
