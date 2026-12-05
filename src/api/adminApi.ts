import axios from "axios";
import type {
  AdminBooking,
  AdminDashboard,
  AdminBookingPayments,
  AdminRole,
  AdminUser,
  LaravelPage,
  StaffRecord,
} from "../types/admin";
import type { ApiResponse } from "../types/public";

const baseURL = import.meta.env.VITE_API_BASE_URL ?? "";
const apiOrigin = new URL(
  baseURL || window.location.origin,
  window.location.origin
).origin;

const adminHttp = axios.create({
  baseURL,
  timeout: 15000,
  headers: { Accept: "application/json" },
  withCredentials: true,
  withXSRFToken: true,
});

async function unwrap<T>(
  request: Promise<{ data: ApiResponse<T> }>
): Promise<T> {
  const response = await request;
  return response.data.data;
}

export const adminApi = {
  async csrfCookie() {
    await axios.get(apiOrigin + "/sanctum/csrf-cookie", {
      withCredentials: true,
      withXSRFToken: true,
      headers: { Accept: "application/json" },
    });
  },

  login(email: string, password: string) {
    return unwrap<AdminUser>(
      adminHttp.post<ApiResponse<AdminUser>>("/admin/login", {
        email,
        password,
      })
    );
  },

  me() {
    return unwrap<AdminUser>(
      adminHttp.get<ApiResponse<AdminUser>>("/admin/me")
    );
  },

  async logout() {
    await unwrap<null>(adminHttp.post<ApiResponse<null>>("/admin/logout"));
  },

  dashboard(locationId?: number) {
    return unwrap<AdminDashboard>(
      adminHttp.get<ApiResponse<AdminDashboard>>("/admin/dashboard", {
        params: locationId ? { location_id: locationId } : undefined,
      })
    );
  },

  bookings(
    params: {
      status?: string;
      from?: string;
      to?: string;
      per_page?: number;
      location_id?: number;
    } = {}
  ) {
    return unwrap<LaravelPage<AdminBooking>>(
      adminHttp.get<ApiResponse<LaravelPage<AdminBooking>>>("/admin/bookings", {
        params,
      })
    );
  },

  roles() {
    return unwrap<AdminRole[]>(
      adminHttp.get<ApiResponse<AdminRole[]>>("/admin/roles")
    );
  },

  staff() {
    return unwrap<LaravelPage<StaffRecord>>(
      adminHttp.get<ApiResponse<LaravelPage<StaffRecord>>>("/admin/staff")
    );
  },

  createStaff(payload: {
    name: string;
    email: string;
    password: string;
    password_confirmation: string;
    role_id: number;
    location_ids: number[];
  }) {
    return unwrap<StaffRecord>(
      adminHttp.post<ApiResponse<StaffRecord>>("/admin/staff", payload)
    );
  },

  updateStaff(id: number, payload: { is_active: boolean }) {
    return unwrap<StaffRecord>(
      adminHttp.patch<ApiResponse<StaffRecord>>("/admin/staff/" + id, payload)
    );
  },

  bookingPayments(bookingId: number) {
    return unwrap<AdminBookingPayments>(
      adminHttp.get<ApiResponse<AdminBookingPayments>>(
        "/admin/bookings/" + bookingId + "/payments",
      ),
    );
  },

  reviewPayment(
    paymentId: number,
    payload: { decision: "approve" | "reject"; note?: string },
  ) {
    return unwrap<{ id: number; status: string }>(
      adminHttp.post<ApiResponse<{ id: number; status: string }>>(
        "/admin/payments/" + paymentId + "/review",
        payload,
      ),
    );
  },

  paymentProof(proofId: number) {
    return adminHttp.get("/admin/payment-proofs/" + proofId, {
      responseType: "blob",
    }).then((response) => response.data as Blob);
  },

  createRefund(
    paymentId: number,
    payload: { amount: string; reason: string },
  ) {
    return unwrap<{ id: number; amount: string; status: string; reason: string }>(
      adminHttp.post<ApiResponse<{ id: number; amount: string; status: string; reason: string }>>(
        "/admin/payments/" + paymentId + "/refunds",
        payload,
      ),
    );
  },

  processRefund(
    refundId: number,
    payload: { decision: "complete" | "reject"; notes?: string },
  ) {
    return unwrap<{ id: number; status: string }>(
      adminHttp.patch<ApiResponse<{ id: number; status: string }>>(
        "/admin/refunds/" + refundId,
        payload,
      ),
    );
  },
};
