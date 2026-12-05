import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import {
  CheckCircle2,
  ChevronRight,
  FileCheck2,
  LoaderCircle,
  LockKeyhole,
  Mail,
  RefreshCw,
  ShieldCheck,
  Upload,
  WalletCards,
} from "lucide-react";
import { getApiErrorMessage } from "../../api/client";
import {
  paymentApi,
  type BookingPaymentOverview,
  type BookingPaymentRecord,
} from "../../api/paymentApi";
import type { BookingConfirmation } from "../../types/public";

type Provider = "manual" | "paymongo";
type PaymentMethod = "cash" | "gcash" | "bank_transfer" | "card" | "qrph";
const tokenKey = (reference: string) => "booking-payment-token:" + reference;

function money(value: string | number, currency: string) {
  return new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(Number(value) || 0);
}

const methodOptions: Record<Provider, Array<{ value: PaymentMethod; label: string }>> = {
  manual: [
    { value: "cash", label: "Cash at the resort" },
    { value: "gcash", label: "GCash transfer" },
    { value: "bank_transfer", label: "Bank transfer" },
  ],
  paymongo: [
    { value: "card", label: "Card" },
    { value: "gcash", label: "GCash" },
    { value: "qrph", label: "QR Ph" },
  ],
};

export default function BookingPaymentPanel({
  booking,
  onBookingUpdate,
  paymentReturned = false,
}: {
  booking: BookingConfirmation;
  onBookingUpdate?: (booking: BookingConfirmation) => void;
  paymentReturned?: boolean;
}) {
  const reference = booking.reference;
  const [accessToken, setAccessToken] = useState(
    () => sessionStorage.getItem(tokenKey(reference)) ?? "",
  );
  const [code, setCode] = useState("");
  const [codeSent, setCodeSent] = useState(false);
  const [overview, setOverview] = useState<BookingPaymentOverview | null>(null);
  const [provider, setProvider] = useState<Provider>("manual");
  const [method, setMethod] = useState<PaymentMethod>("cash");
  const [amountType, setAmountType] = useState<"deposit" | "balance">("deposit");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [externalReference, setExternalReference] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const methods = methodOptions[provider];
  const pendingProof = useMemo(
    () =>
      overview?.payments.filter(
        (payment) =>
          payment.provider === "manual" &&
          ["gcash", "bank_transfer"].includes(payment.method) &&
          ["pending", "failed"].includes(payment.status),
      ).at(-1),
    [overview],
  );

  const refresh = useCallback(async (token = accessToken) => {
    if (!token) return;
    const nextOverview = await paymentApi.overview(reference, token);
    setOverview(nextOverview);
    onBookingUpdate?.(nextOverview.booking);
    sessionStorage.setItem(
      "booking-confirmation:" + reference,
      JSON.stringify(nextOverview.booking),
    );
  }, [accessToken, onBookingUpdate, reference]);

  useEffect(() => {
    if (!accessToken) return;
    let active = true;
    let loading = false;
    const sync = async () => {
      if (!active || loading || document.visibilityState === "hidden") return;
      loading = true;
      try {
        await refresh(accessToken);
      } catch {
        // Keep the verified booking view available during temporary network issues.
      } finally {
        loading = false;
      }
    };
    void sync();
    // A successful gateway return can arrive just before its webhook is handled.
    // Retry once after the webhook has had a moment to update the booking.
    const returnRetry = paymentReturned
      ? window.setTimeout(() => void sync(), 2500)
      : undefined;
    window.addEventListener("focus", sync);
    document.addEventListener("visibilitychange", sync);
    return () => {
      active = false;
      if (returnRetry !== undefined) window.clearTimeout(returnRetry);
      window.removeEventListener("focus", sync);
      document.removeEventListener("visibilitychange", sync);
    };
  }, [accessToken, paymentReturned, refresh]);

  async function sendCode() {
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await paymentApi.requestEmailCode(reference);
      setCodeSent(true);
      setNotice("We sent a 6-digit code to " + booking.primary_guest.email + ".");
    } catch (requestError) {
      setError(getApiErrorMessage(requestError));
    } finally {
      setBusy(false);
    }
  }

  async function verifyCode(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const result = await paymentApi.verifyEmailCode(reference, code);
      sessionStorage.setItem(tokenKey(reference), result.access_token);
      setAccessToken(result.access_token);
      setCode("");
      await refresh(result.access_token);
      setNotice("Your booking is verified. You can manage payment options below.");
    } catch (verifyError) {
      setError(getApiErrorMessage(verifyError));
    } finally {
      setBusy(false);
    }
  }

  async function startPayment() {
    if (!accessToken) return;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const result = await paymentApi.createPayment(reference, accessToken, {
        provider,
        method,
        amount_type: amountType,
      });
      await refresh();
      if (result.checkout_url) {
        window.location.assign(result.checkout_url);
        return;
      }
      setNotice(
        method === "cash"
          ? "Cash payment recorded as awaiting resort confirmation."
          : "Payment option created. Upload your transfer receipt below for staff review.",
      );
    } catch (paymentError) {
      setError(getApiErrorMessage(paymentError));
    } finally {
      setBusy(false);
    }
  }

  async function uploadProof(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!accessToken || !pendingProof || !selectedFile) return;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await paymentApi.uploadProof(
        reference,
        pendingProof.id,
        accessToken,
        selectedFile,
        externalReference.trim() || undefined,
      );
      setSelectedFile(null);
      setExternalReference("");
      await refresh();
      setNotice("Your proof was sent securely and is awaiting staff review.");
    } catch (uploadError) {
      setError(getApiErrorMessage(uploadError));
    } finally {
      setBusy(false);
    }
  }

  if (!accessToken) {
    return (
      <section className="mt-8 border border-primary/10 bg-[#fbfaf7] p-5 text-left sm:p-7">
        <div className="flex gap-4">
          <span className="grid size-11 shrink-0 place-items-center bg-primary text-white"><LockKeyhole size={18} /></span>
          <div>
            <p className="text-[9px] font-semibold uppercase tracking-[0.18em] text-secondary">Secure payment access</p>
            <h2 className="mt-1 font-serif text-2xl text-primary">Verify your booking email</h2>
            <p className="mt-2 text-xs leading-6 text-base-content/60">
              We’ll send a one-time code to {booking.primary_guest.email}. This lets you view the balance, choose a payment method, and submit a transfer receipt.
            </p>
          </div>
        </div>
        {codeSent ? (
          <form onSubmit={verifyCode} className="mt-5 flex flex-col gap-3 sm:flex-row">
            <label className="form-control flex-1">
              <span className="label pb-1"><span className="label-text text-[9px] font-semibold uppercase tracking-wider">6-digit email code</span></span>
              <input
                autoComplete="one-time-code"
                inputMode="numeric"
                maxLength={6}
                pattern="[0-9]{6}"
                required
                value={code}
                onChange={(event) => setCode(event.target.value.replace(/\D/g, ""))}
                className="input input-bordered h-12 w-full bg-white tracking-[0.3em]"
                placeholder="000000"
              />
            </label>
            <button disabled={busy || code.length !== 6} className="btn btn-primary mt-auto h-12">
              {busy ? <LoaderCircle className="animate-spin" size={16} /> : "Verify email"}
            </button>
          </form>
        ) : (
          <button type="button" disabled={busy} onClick={() => void sendCode()} className="btn btn-primary mt-5 h-12 gap-2">
            {busy ? <LoaderCircle className="animate-spin" size={16} /> : <Mail size={16} />} Email me a verification code
          </button>
        )}
        {notice && <p role="status" className="mt-4 text-xs text-success">{notice}</p>}
        {error && <p role="alert" className="mt-4 text-xs text-error">{error}</p>}
        <p className="mt-4 flex items-center gap-2 text-[10px] text-base-content/45"><ShieldCheck size={13} /> The code expires after 10 minutes.</p>
      </section>
    );
  }

  return (
    <section className="mt-8 border border-primary/10 bg-[#fbfaf7] p-5 text-left sm:p-7">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div className="flex gap-4">
          <span className="grid size-11 shrink-0 place-items-center bg-primary text-white"><WalletCards size={19} /></span>
          <div>
            <p className="text-[9px] font-semibold uppercase tracking-[0.18em] text-secondary">Booking payments</p>
            <h2 className="mt-1 font-serif text-2xl text-primary">Choose how to pay</h2>
            <p className="mt-2 text-xs leading-6 text-base-content/60">Pay a deposit or settle the remaining balance. Manual transfers are confirmed by resort staff.</p>
          </div>
        </div>
        <button type="button" onClick={() => void refresh()} disabled={busy} className="btn btn-ghost btn-sm w-fit gap-2" aria-label="Refresh payment status">
          <RefreshCw size={14} /> Refresh
        </button>
      </div>

      {overview && (
        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          {[
            ["Stay total", overview.summary.total],
            ["Received", overview.summary.net_paid],
            ["Balance due", overview.summary.balance_due],
          ].map(([label, value]) => (
            <div key={label} className="border border-primary/10 bg-white p-4">
              <p className="text-[9px] font-semibold uppercase tracking-wider text-base-content/45">{label}</p>
              <p className="mt-2 font-serif text-xl text-primary">{money(value, overview.summary.currency)}</p>
            </div>
          ))}
        </div>
      )}

      {Number(overview?.summary.balance_due ?? 1) <= 0 ? (
        <div className="mt-5 flex items-center gap-3 border border-success/20 bg-success/5 p-4 text-sm text-success"><CheckCircle2 size={18} /> This booking has no remaining balance.</div>
      ) : (
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <label className="form-control">
            <span className="label pb-1"><span className="label-text text-[9px] font-semibold uppercase tracking-wider">Payment route</span></span>
            <select
              value={provider}
              onChange={(event) => {
                const nextProvider = event.target.value as Provider;
                setProvider(nextProvider);
                setMethod(nextProvider === "manual" ? "cash" : "card");
              }}
              className="select select-bordered bg-white"
            >
              <option value="manual">Manual payment</option>
              <option value="paymongo" disabled={!overview?.paymongo_available}>PayMongo online checkout{!overview?.paymongo_available ? " (test key not configured)" : ""}</option>
            </select>
          </label>
          <label className="form-control">
            <span className="label pb-1"><span className="label-text text-[9px] font-semibold uppercase tracking-wider">Method</span></span>
            <select value={method} onChange={(event) => setMethod(event.target.value as PaymentMethod)} className="select select-bordered bg-white">
              {methods.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
            </select>
          </label>
          <label className="form-control md:col-span-2">
            <span className="label pb-1"><span className="label-text text-[9px] font-semibold uppercase tracking-wider">Amount</span></span>
            <select value={amountType} onChange={(event) => setAmountType(event.target.value as "deposit" | "balance")} className="select select-bordered bg-white">
              <option value="deposit">Pay the {overview?.deposit_percent ?? 50}% deposit</option>
              <option value="balance">Pay the full remaining balance</option>
            </select>
          </label>
          <button
            type="button"
            onClick={() => void startPayment()}
            disabled={busy || (provider === "paymongo" && !overview?.paymongo_available)}
            className="btn btn-primary h-12 md:col-span-2"
          >
            {busy ? <LoaderCircle className="animate-spin" size={16} /> : <><span>{provider === "paymongo" ? "Continue to PayMongo" : "Record payment option"}</span><ChevronRight size={16} /></>}
          </button>
        </div>
      )}

      {pendingProof && (
        <form onSubmit={uploadProof} className="mt-6 border border-primary/10 bg-white p-4 sm:p-5">
          <div className="flex items-start gap-3">
            <span className="grid size-9 shrink-0 place-items-center bg-secondary/15 text-primary"><FileCheck2 size={17} /></span>
            <div>
              <h3 className="font-serif text-xl text-primary">Upload your transfer receipt</h3>
              <p className="mt-1 text-xs leading-5 text-base-content/55">JPG, PNG, or PDF up to 5 MB. Staff will review it before the balance changes.</p>
            </div>
          </div>
          <label className="form-control mt-4">
            <span className="label pb-1"><span className="label-text text-[9px] font-semibold uppercase tracking-wider">Proof of payment</span></span>
            <input type="file" accept=".jpg,.jpeg,.png,.pdf,image/jpeg,image/png,application/pdf" onChange={(event) => setSelectedFile(event.target.files?.[0] ?? null)} className="file-input file-input-bordered w-full bg-white" />
          </label>
          <label className="form-control mt-3">
            <span className="label pb-1"><span className="label-text text-[9px] font-semibold uppercase tracking-wider">Transfer reference (optional)</span></span>
            <input maxLength={120} value={externalReference} onChange={(event) => setExternalReference(event.target.value)} className="input input-bordered bg-white" placeholder="GCash or bank transaction reference" />
          </label>
          <button type="submit" disabled={busy || !selectedFile} className="btn btn-outline btn-primary mt-4 gap-2">
            {busy ? <LoaderCircle className="animate-spin" size={15} /> : <Upload size={15} />} Submit receipt
          </button>
        </form>
      )}

      {!!overview?.payments.length && (
        <div className="mt-6 border-t border-primary/10 pt-5">
          <h3 className="font-serif text-xl text-primary">Payment activity</h3>
          <ul className="mt-3 divide-y divide-primary/10">
            {overview.payments.map((payment: BookingPaymentRecord) => (
              <li key={payment.id} className="flex flex-wrap items-center justify-between gap-2 py-3 text-xs">
                <span className="capitalize text-base-content/70">
                  {payment.method.replaceAll("_", " ")} · {payment.status.replaceAll("_", " ")}
                  {payment.checkout_url && <a href={payment.checkout_url} className="ml-2 font-semibold text-secondary underline underline-offset-2">Continue checkout</a>}
                </span>
                <span className="font-medium text-primary">{money(payment.amount, payment.currency)}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
      {notice && <p role="status" className="mt-4 text-xs text-success">{notice}</p>}
      {error && <p role="alert" className="mt-4 text-xs text-error">{error}</p>}
      <p className="mt-5 flex items-center gap-2 text-[10px] text-base-content/45"><ShieldCheck size={13} /> PayMongo is restricted to test credentials in this build; test checkout will not use live keys.</p>
    </section>
  );
}
