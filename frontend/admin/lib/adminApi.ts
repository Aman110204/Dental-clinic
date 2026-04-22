// apps/admin/lib/adminApi.ts
import { apiFetch } from "./api";

// ── Shared types ──────────────────────────────────────────────

export interface DashboardStats {
  totalPatients:     number;
  totalAppointments: number;
  todayAppointments: number;
  totalRevenue:      number;
}

export interface RevenuePoint {
  amount:    number;
  createdAt: string;
}

export type AppointmentStatus = "PENDING" | "CONFIRMED" | "COMPLETED" | "CANCELLED";
export type PaymentMethod     = "ONLINE" | "AT_CLINIC";

export interface Appointment {
  id:            string;
  clinicId:      string;
  treatmentId:   string;
  doctorId:      string;
  patientId:     string | null;
  patientName:   string;
  patientEmail:  string;
  patientPhone:  string;
  date:          string;
  time:          string;
  status:        AppointmentStatus;
  paymentMethod: PaymentMethod;
  notes:         string | null;
  createdAt:     string;
  updatedAt:     string;
  doctor:        { name: string; specialization?: string };
  treatment:     { name: string; price?: number };
}

export interface Patient {
  id:             string;
  clinicId:       string;
  name:           string;
  email:          string | null;
  phone:          string;
  age:            number | null;
  gender:         "MALE" | "FEMALE" | "OTHER" | null;
  address:        string | null;
  medicalHistory: string | null;
  createdAt:      string;
  updatedAt:      string;
}

export interface Doctor {
  id:             string;
  clinicId:       string;
  name:           string;
  specialization: string;
  experience:     number;
  bio:            string | null;
  image:          string | null;
  phone:          string | null;
  email:          string | null;
  isActive:       boolean;
  createdAt:      string;
  updatedAt:      string;
}

export interface Treatment {
  id:          string;
  clinicId:    string;
  name:        string;
  description: string | null;
  category:    string | null;
  duration:    number;
  price:       number;
  isActive:    boolean;
  createdAt:   string;
  updatedAt:   string;
}

// ── Dashboard ─────────────────────────────────────────────────

export const getDashboardStats = () =>
  apiFetch<{ data: DashboardStats }>("/api/admin/dashboard/stats").then(r => r.data);

export const getTodaySchedule = () =>
  apiFetch<{ data: Appointment[] }>("/api/admin/dashboard/schedule").then(r => r.data);

export const getRecentAppointments = () =>
  apiFetch<{ data: Appointment[] }>("/api/admin/dashboard/recent").then(r => r.data);

export const getRevenueOverview = (period: "weekly" | "monthly" | "yearly" = "monthly") =>
  apiFetch<{ data: RevenuePoint[] }>(`/api/admin/dashboard/revenue?period=${period}`).then(r => r.data);

// ── Appointments ──────────────────────────────────────────────

export const getAppointments = (filters: { status?: string; date?: string } = {}) => {
  const p = new URLSearchParams();
  if (filters.status) p.set("status", filters.status);
  if (filters.date)   p.set("date",   filters.date);
  const qs = p.toString();
  return apiFetch<{ data: Appointment[] }>(`/api/admin/appointments${qs ? `?${qs}` : ""}`).then(r => r.data);
};

export const updateAppointmentStatus = (id: string, status: AppointmentStatus) =>
  apiFetch<{ data: Appointment }>(`/api/admin/appointments/${id}/status`, {
    method: "PATCH", body: JSON.stringify({ status }),
  }).then(r => r.data);

export const deleteAppointment = (id: string) =>
  apiFetch<{ message: string }>(`/api/admin/appointments/${id}`, { method: "DELETE" });

// ── Patients ──────────────────────────────────────────────────

export const getPatients = (search?: string) => {
  const qs = search ? `?search=${encodeURIComponent(search)}` : "";
  return apiFetch<{ data: Patient[] }>(`/api/admin/patients${qs}`).then(r => r.data);
};

export const getPatientById = (id: string) =>
  apiFetch<{ data: Patient }>(`/api/admin/patients/${id}`).then(r => r.data);

export const getPatientHistory = (id: string) =>
  apiFetch<{ data: Appointment[] }>(`/api/admin/patients/${id}/history`).then(r => r.data);

export const updatePatient = (id: string, data: Partial<Patient>) =>
  apiFetch<{ data: Patient }>(`/api/admin/patients/${id}`, {
    method: "PATCH", body: JSON.stringify(data),
  }).then(r => r.data);

export const deletePatient = (id: string) =>
  apiFetch<{ message: string }>(`/api/admin/patients/${id}`, { method: "DELETE" });

// ── Doctors ───────────────────────────────────────────────────

export const getDoctors = () =>
  apiFetch<{ data: Doctor[] }>("/api/admin/doctors").then(r => r.data);

export const createDoctor = (data: Omit<Doctor, "id" | "clinicId" | "createdAt" | "updatedAt">) =>
  apiFetch<{ data: Doctor }>("/api/admin/doctors", {
    method: "POST", body: JSON.stringify(data),
  }).then(r => r.data);

export const updateDoctor = (id: string, data: Partial<Doctor>) =>
  apiFetch<{ data: Doctor }>(`/api/admin/doctors/${id}`, {
    method: "PATCH", body: JSON.stringify(data),
  }).then(r => r.data);

export const deleteDoctor = (id: string) =>
  apiFetch<{ message: string }>(`/api/admin/doctors/${id}`, { method: "DELETE" });

// ── Treatments ────────────────────────────────────────────────

export const getTreatments = () =>
  apiFetch<{ data: Treatment[] }>("/api/admin/treatments").then(r => r.data);

export const createTreatment = (data: Omit<Treatment, "id" | "clinicId" | "createdAt" | "updatedAt">) =>
  apiFetch<{ data: Treatment }>("/api/admin/treatments", {
    method: "POST", body: JSON.stringify(data),
  }).then(r => r.data);

export const updateTreatment = (id: string, data: Partial<Treatment>) =>
  apiFetch<{ data: Treatment }>(`/api/admin/treatments/${id}`, {
    method: "PATCH", body: JSON.stringify(data),
  }).then(r => r.data);

export const deleteTreatment = (id: string) =>
  apiFetch<{ message: string }>(`/api/admin/treatments/${id}`, { method: "DELETE" });
