import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  AlertCircle,
  Check,
  Download,
  LoaderCircle,
  RotateCcw,
  X,
} from "lucide-react";
import { adminApi } from "../../../api/adminApi";
import { getApiErrorMessage } from "../../../api/client";
import type { AdminBooking } from "../../../types/admin";

function money(value: string, currency: string) {
  const amount = Number(value);
  if (!Number.isFinite(amount)) return "—";
  return new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(amount);
}

export default function BookingPaymentsModal({
  booking,
  canReview,
  canRefund,
  onBookingUpdated,
  onClose,
}: {
  booking: AdminBooking;
  canReview: boolean;
  canRefund: boolean;
  onBookingUpdated?: () => void;
  onClose: () => void;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [refundAmounts, setRefundAmounts] = useState<Record<number, string>>(
    {}
  );
  const [refundReasons, setRefundReasons] = useState<Record<number, string>>(
    {}
  );
  const paymentQuery = useQuery({
    queryKey: ["admin", "booking-payments", booking.id],
    queryFn: () => adminApi.bookingPayments(booking.id),
  });

  async function review(paymentId: number, decision: "approve" | "reject") {
    setBusy(true);
    setError("");
    try {
      await adminApi.reviewPayment(paymentId, { decision });
      await paymentQuery.refetch();
      onBookingUpdated?.();
    } catch (actionError) {
      setError(getApiErrorMessage(actionError));
    } finally {
      setBusy(false);
    }
  }

  async function downloadProof(paymentId: number, filename: string) {
    setBusy(true);
    setError("");
    try {
      const blob = await adminApi.paymentProof(paymentId);
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = filename;
      anchor.click();
      URL.revokeObjectURL(url);
    } catch (actionError) {
      setError(getApiErrorMessage(actionError));
    } finally {
      setBusy(false);
    }
  }

  async function createRefund(paymentId: number) {
    const amount = refundAmounts[paymentId] ?? "";
    const reason = refundReasons[paymentId]?.trim() ?? "";
    if (!amount || !reason) {
      setError("Enter a refund amount and reason.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      await adminApi.createRefund(paymentId, { amount, reason });
      setRefundAmounts((current) => ({ ...current, [paymentId]: "" }));
      setRefundReasons((current) => ({ ...current, [paymentId]: "" }));
      await paymentQuery.refetch();
    } catch (actionError) {
      setError(getApiErrorMessage(actionError));
    } finally {
      setBusy(false);
    }
  }

  async function processManualRefund(
    refundId: number,
    decision: "complete" | "reject"
  ) {
    setBusy(true);
    setError("");
    try {
      await adminApi.processRefund(refundId, { decision });
      await paymentQuery.refetch();
    } catch (actionError) {
      setError(getApiErrorMessage(actionError));
    } finally {
      setBusy(false);
    }
  }

  const data = paymentQuery.data;

  return (
    <div
      className="modal modal-open z-[100]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-payments-title"
    >
      <button
        type="button"
        aria-label="Close payments"
        className="modal-backdrop bg-black/45"
        onClick={onClose}
      />
      <div className="modal-box max-h-[90vh] max-w-3xl overflow-y-auto rounded-2xl p-0">
        <header className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-base-200 bg-base-100 px-5 py-5 sm:px-7">
          <div>
            <p className="text-[9px] font-semibold uppercase tracking-[0.17em] text-secondary">
              Reservation payments
            </p>
            <h2
              id="booking-payments-title"
              className="mt-1 font-serif text-2xl text-primary"
            >
              {booking.reference}
            </h2>
            <p className="mt-1 text-xs text-base-content/55">
              {booking.guest.name} · {booking.location.name}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="btn btn-circle btn-ghost btn-sm"
            aria-label="Close"
          >
            <X size={17} />
          </button>
        </header>

        <div className="space-y-5 p-5 sm:p-7">
          {paymentQuery.isPending ? (
            <div className="grid min-h-40 place-items-center">
              <span className="loading loading-spinner text-primary" />
            </div>
          ) : paymentQuery.isError ? (
            <div role="alert" className="alert alert-error">
              <AlertCircle size={16} />
              <span>{getApiErrorMessage(paymentQuery.error)}</span>
              <button
                type="button"
                onClick={() => void paymentQuery.refetch()}
                className="btn btn-sm"
              >
                Retry
              </button>
            </div>
          ) : data ? (
            <>
              <div className="grid gap-3 sm:grid-cols-4">
                {[
                  ["Total", data.summary.total],
                  ["Received", data.summary.net_paid],
                  ["Refunded", data.summary.refunded],
                  ["Balance due", data.summary.balance_due],
                ].map(([label, value]) => (
                  <div key={label} className="rounded-xl bg-base-200/60 p-4">
                    <p className="text-[9px] font-semibold uppercase tracking-wider text-base-content/45">
                      {label}
                    </p>
                    <p className="mt-2 font-serif text-xl text-primary">
                      {money(value, data.summary.currency)}
                    </p>
                  </div>
                ))}
              </div>

              {!data.payments.length ? (
                <div className="grid min-h-32 place-items-center rounded-xl border border-dashed border-base-300 px-5 text-center text-sm text-base-content/50">
                  No payment records have been created for this booking.
                </div>
              ) : (
                data.payments.map((payment) => (
                  <article
                    key={payment.id}
                    className="rounded-xl border border-base-300/70 p-4 sm:p-5"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className="text-xs font-semibold capitalize text-primary">
                          {payment.method.replaceAll("_", " ")}{" "}
                          <span className="font-normal text-base-content/45">
                            via {payment.provider}
                          </span>
                        </p>
                        <p className="mt-1 font-mono text-[10px] text-base-content/45">
                          {payment.reference}
                        </p>
                        {payment.external_reference && (
                          <p className="mt-1 text-[10px] text-base-content/50">
                            Transfer ref: {payment.external_reference}
                          </p>
                        )}
                        <span className="badge badge-outline mt-2 capitalize">
                          {payment.status.replaceAll("_", " ")}
                        </span>
                      </div>
                      <p className="font-serif text-xl text-primary">
                        {money(payment.amount, payment.currency)}
                      </p>
                    </div>

                    {!!payment.proofs.length && (
                      <div className="mt-4 space-y-2 border-t border-base-200 pt-4">
                        {payment.proofs.map((proof) => (
                          <div
                            key={proof.id}
                            className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-base-200/50 p-3"
                          >
                            <div>
                              <p className="text-xs font-medium">
                                {proof.original_name}
                              </p>
                              <p className="mt-1 text-[10px] capitalize text-base-content/45">
                                {proof.status.replaceAll("_", " ")}
                              </p>
                              {proof.review_note && (
                                <p className="mt-1 text-xs text-base-content/60">
                                  {proof.review_note}
                                </p>
                              )}
                            </div>
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() =>
                                void downloadProof(
                                  proof.id,
                                  proof.original_name
                                )
                              }
                              className="btn btn-ghost btn-xs gap-1"
                            >
                              <Download size={13} /> Download
                            </button>
                          </div>
                        ))}
                      </div>
                    )}

                    {canReview &&
                      payment.provider === "manual" &&
                      ["pending", "proof_submitted"].includes(
                        payment.status
                      ) && (
                        <div className="mt-4 flex flex-wrap gap-2 border-t border-base-200 pt-4">
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => void review(payment.id, "approve")}
                            className="btn btn-success btn-sm gap-1 text-white"
                          >
                            <Check size={14} /> Confirm received
                          </button>
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => void review(payment.id, "reject")}
                            className="btn btn-outline btn-error btn-sm"
                          >
                            Reject proof
                          </button>
                        </div>
                      )}

                    {canRefund && payment.status === "paid" && (
                      <div className="mt-4 grid gap-3 border-t border-base-200 pt-4 sm:grid-cols-[140px_1fr_auto]">
                        <label className="form-control">
                          <span className="label pb-1">
                            <span className="label-text text-[9px] uppercase">
                              Refund amount
                            </span>
                          </span>
                          <input
                            type="number"
                            min="0.01"
                            step="0.01"
                            max={payment.amount}
                            value={refundAmounts[payment.id] ?? ""}
                            onChange={(event) =>
                              setRefundAmounts((current) => ({
                                ...current,
                                [payment.id]: event.target.value,
                              }))
                            }
                            className="input input-bordered input-sm bg-white"
                          />
                        </label>
                        <label className="form-control">
                          <span className="label pb-1">
                            <span className="label-text text-[9px] uppercase">
                              Reason
                            </span>
                          </span>
                          <input
                            maxLength={500}
                            value={refundReasons[payment.id] ?? ""}
                            onChange={(event) =>
                              setRefundReasons((current) => ({
                                ...current,
                                [payment.id]: event.target.value,
                              }))
                            }
                            className="input input-bordered input-sm bg-white"
                            placeholder="Reason for refund"
                          />
                        </label>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => void createRefund(payment.id)}
                          className="btn btn-outline btn-primary btn-sm mt-auto gap-1"
                        >
                          <RotateCcw size={13} /> Request refund
                        </button>
                      </div>
                    )}

                    {!!payment.refunds.length && (
                      <div className="mt-4 space-y-2 border-t border-base-200 pt-4">
                        {payment.refunds.map((refund) => (
                          <div
                            key={refund.id}
                            className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-base-200/50 p-3"
                          >
                            <p className="text-xs">
                              {money(refund.amount, payment.currency)} refund ·{" "}
                              <span className="capitalize text-base-content/55">
                                {refund.status.replaceAll("_", " ")}
                              </span>
                              <span className="mt-1 block text-[10px] text-base-content/45">
                                {refund.reason}
                              </span>
                            </p>
                            {canRefund &&
                              payment.provider === "manual" &&
                              refund.status === "pending" && (
                                <div className="flex gap-2">
                                  <button
                                    type="button"
                                    disabled={busy}
                                    onClick={() =>
                                      void processManualRefund(
                                        refund.id,
                                        "complete"
                                      )
                                    }
                                    className="btn btn-success btn-xs text-white"
                                  >
                                    Mark completed
                                  </button>
                                  <button
                                    type="button"
                                    disabled={busy}
                                    onClick={() =>
                                      void processManualRefund(
                                        refund.id,
                                        "reject"
                                      )
                                    }
                                    className="btn btn-ghost btn-xs text-error"
                                  >
                                    Reject
                                  </button>
                                </div>
                              )}
                          </div>
                        ))}
                      </div>
                    )}
                  </article>
                ))
              )}
            </>
          ) : null}

          {error && (
            <p role="alert" className="text-sm text-error">
              {error}
            </p>
          )}
          {busy && (
            <p className="flex items-center gap-2 text-xs text-base-content/50">
              <LoaderCircle size={14} className="animate-spin" /> Saving payment
              changes…
            </p>
          )}
        </div>
        <footer className="flex justify-end border-t border-base-200 px-5 py-4 sm:px-7">
          <button
            type="button"
            onClick={onClose}
            className="btn btn-ghost btn-sm"
          >
            Close
          </button>
        </footer>
      </div>
    </div>
  );
}
