export interface AdminLocation {
  id: number;
  name: string;
  slug: string;
}

export interface AdminRole {
  id: number;
  name: string;
  slug: string;
  permissions?: Array<{ id: number; name: string; key: string }>;
}

export interface AdminUser {
  id: number;
  name: string;
  email: string;
  role: { name: string; slug: string };
  permissions: string[];
  locations: AdminLocation[];
}

export interface AdminMetrics {
  pending_bookings: number;
  arrivals_today: number;
  departures_today: number;
  in_house: number;
}

export interface AdminDashboard {
  as_of: string;
  selected_location_id: number | null;
  locations: AdminLocation[];
  metrics: AdminMetrics;
}

export interface AdminBooking {
  id: number;
  reference: string;
  location: { id: number; name: string };
  guest: { name: string; email: string };
  check_in: string;
  check_out: string;
  rooms: number;
  room_types: string[];
  status: string;
  payment_status: string;
  total: string;
  currency: string;
}

export interface LaravelPage<T> {
  current_page: number;
  data: T[];
  last_page: number;
  per_page: number;
  total: number;
}

export interface StaffRecord {
  id: number;
  name: string;
  email: string;
  is_active: boolean;
  role: { id: number; name: string; slug: string } | null;
  locations: AdminLocation[];
}

export interface AdminPaymentProof {
  id: number;
  status: string;
  original_name: string;
  review_note?: string | null;
  submitted_at: string;
}

export interface AdminRefund {
  id: number;
  amount: string;
  status: string;
  reason: string;
  notes?: string | null;
}

export interface AdminPaymentRecord {
  id: number;
  provider: string;
  method: string;
  status: string;
  amount: string;
  currency: string;
  reference: string;
  external_reference?: string | null;
  created_at: string;
  proofs: AdminPaymentProof[];
  refunds: AdminRefund[];
}

export interface AdminBookingPayments {
  summary: {
    currency: string;
    total: string;
    paid: string;
    refunded: string;
    net_paid: string;
    balance_due: string;
    payment_status: string;
  };
  payments: AdminPaymentRecord[];
}
