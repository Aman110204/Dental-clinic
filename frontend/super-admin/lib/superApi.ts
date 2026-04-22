// apps/super-admin/lib/superApi.ts
import { apiFetch } from "./api";

// ── Types ─────────────────────────────────────────────────────

export type ClinicStatus = "ACTIVE" | "INACTIVE" | "SUSPENDED";

export interface Clinic {
  id:        string;
  name:      string;
  email:     string;
  phone:     string;
  address?:  string;
  status:    ClinicStatus;
  createdAt: string;
}

export interface ClinicStats {
  totalPatients:       number;
  totalAppointments:   number;
  totalRevenue:        number;
  activeDoctors:       number;
  activeTreatments:    number;
  recentAppointments:  {
    id:          string;
    patientName: string;
    date:        string;
    time:        string;
    status:      string;
    treatment:   { name: string };
  }[];
}

export interface PlatformAnalytics {
  totalClinics:      number;
  totalAppointments: number;
  totalPatients:     number;
  totalRevenue:      number;
  clinicsThisMonth:  number;
  revenueByMonth:    { month: string; amount: number }[];
  topClinics:        { clinicId: string; name: string; count: number }[];
}

export interface SuperPayment {
  id:            string;
  amount:        number;
  status:        string;
  method:        string;
  createdAt:     string;
  clinic:        { name: string };
  appointment:   { patientName: string; treatment: { name: string } };
}

// ── Clinics ───────────────────────────────────────────────────

export const getAllClinics = () =>
  apiFetch<{ data: Clinic[] }>("/api/super/clinics").then(r => r.data);

export const getClinicById = (id: string) =>
  apiFetch<{ data: Clinic }>(`/api/super/clinics/${id}`).then(r => r.data);

export const getClinicStats = (id: string) =>
  apiFetch<{ data: ClinicStats }>(`/api/super/clinics/${id}/stats`).then(r => r.data);

export const updateClinicStatus = (id: string, status: ClinicStatus) =>
  apiFetch<{ data: Clinic }>(`/api/super/clinics/${id}/status`, {
    method: "PATCH",
    body:   JSON.stringify({ status }),
  }).then(r => r.data);

// ── Analytics ─────────────────────────────────────────────────

export const getPlatformAnalytics = () =>
  apiFetch<{ data: PlatformAnalytics }>("/api/super/analytics").then(r => r.data);

// ── Payments ──────────────────────────────────────────────────

export const getAllPayments = (filters: { status?: string; from?: string; to?: string } = {}) => {
  const p = new URLSearchParams();
  if (filters.status) p.set("status", filters.status);
  if (filters.from)   p.set("from",   filters.from);
  if (filters.to)     p.set("to",     filters.to);
  const qs = p.toString();
  return apiFetch<{ data: SuperPayment[] }>(`/api/super/payments${qs ? `?${qs}` : ""}`).then(r => r.data);
};
