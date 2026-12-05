import { api } from "./client";
import type { ApiResponse, BookingConfirmation } from "../types/public";

export interface BookingPaymentSummary {
  currency: string;
  total: string;
  paid: string;
  refunded: string;
  net_paid: string;
  balance_due: string;
  payment_status: string;
}

export interface BookingPaymentRecord {
  id: number;
  provider: string;
  method: string;
  status: string;
  amount: string;
  currency: string;
  reference: string;
  external_reference?: string | null;
  created_at: string;
  proof_status?: string | null;
  checkout_url?: string | null;
}

export interface BookingPaymentOverview {
  booking: BookingConfirmation;
  summary: BookingPaymentSummary;
  payments: BookingPaymentRecord[];
  paymongo_available: boolean;
  deposit_percent: number;
}

function tokenHeaders(token: string) {
  return { Authorization: "Bearer " + token };
}

export const paymentApi = {
  async requestEmailCode(reference: string) {
    const response = await api.post<ApiResponse<null>>(
      "/bookings/" + encodeURIComponent(reference) + "/payment-access-code",
    );
    return response.data;
  },

  async verifyEmailCode(reference: string, code: string) {
    const response = await api.post<
      ApiResponse<{ access_token: string; expires_in: number }>
    >("/bookings/" + encodeURIComponent(reference) + "/payment-access-code/verify", {
      code,
    });
    return response.data.data;
  },

  async overview(reference: string, token: string) {
    const response = await api.get<ApiResponse<BookingPaymentOverview>>(
      "/bookings/" + encodeURIComponent(reference) + "/payments",
      { headers: tokenHeaders(token) },
    );
    return response.data.data;
  },

  async createPayment(
    reference: string,
    token: string,
    payload: {
      provider: "manual" | "paymongo";
      method: "cash" | "gcash" | "bank_transfer" | "card" | "qrph";
      amount_type: "deposit" | "balance";
    },
  ) {
    const response = await api.post<
      ApiResponse<{
        payment: BookingPaymentRecord;
        checkout_url: string | null;
        balance: BookingPaymentSummary;
      }>
    >("/bookings/" + encodeURIComponent(reference) + "/payments", payload, {
      headers: tokenHeaders(token),
    });
    return response.data.data;
  },

  async uploadProof(
    reference: string,
    paymentId: number,
    token: string,
    file: File,
    externalReference?: string,
  ) {
    const form = new FormData();
    form.append("proof", file);
    if (externalReference) form.append("external_reference", externalReference);
    const response = await api.post<
      ApiResponse<{
        payment_id: number;
        status: string;
        proof_status: string;
        submitted_at: string;
      }>
    >(
      "/bookings/" + encodeURIComponent(reference) + "/payments/" + paymentId + "/proof",
      form,
      { headers: tokenHeaders(token) },
    );
    return response.data.data;
  },
};
