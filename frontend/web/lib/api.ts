// apps/web/lib/api.ts
import {
  ApiResponse, Treatment, Doctor,
  BookingTreatment, BookingDoctor,
  BookingSummary, CreateAppointmentPayload,
  PatientReview,
} from "./types";
export type { PatientReview };  // re-export so consumers can import from api.ts

const API_BASE  = process.env.NEXT_PUBLIC_API_URL  || "http://localhost:4000";
const CLINIC_ID = process.env.NEXT_PUBLIC_CLINIC_ID || "";

// ── Core helpers ──────────────────────────────────────────────
async function get<T>(path: string, cache: RequestCache = "default"): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    cache,
    next: cache === "no-store" ? undefined : { revalidate: 60 },
  });
  if (!res.ok) throw new Error(`API error ${res.status}: ${path}`);
  return res.json() as Promise<T>;
}

async function post<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    method:  "POST",
    headers: { "Content-Type": "application/json" },
    body:    JSON.stringify(body),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error((err as any).error || `Request failed: ${res.status}`);
  }
  return res.json() as Promise<T>;
}

// ── CMS ───────────────────────────────────────────────────────
// Returns the content JSON for a given CMS page for the current clinic.
// Falls back to {} if the admin hasn't saved that page yet.
export async function getCmsPage(page: "home" | "treatment" | "doctor" | "about" | "contact" | "reviews"): Promise<Record<string, any>> {
  if (!CLINIC_ID) return {};
  try {
    const res = await get<{ data: { content?: Record<string, any> } }>(
      `/api/public/clinic/${CLINIC_ID}/cms?page=${page}`,
      "no-store"   // always fresh — admin changes should reflect immediately
    );
    return (res?.data as any)?.content ?? {};
  } catch {
    return {};
  }
}

// ── Reviews ───────────────────────────────────────────────────
export async function getApprovedReviews(): Promise<PatientReview[]> {
  if (!CLINIC_ID) return [];
  try {
    const res = await get<ApiResponse<PatientReview[]>>(
      `/api/public/reviews?clinicId=${CLINIC_ID}`,
      "no-store"
    );
    return res.data;
  } catch {
    return [];
  }
}

export async function submitReview(payload: {
  name: string; text: string; rating: number;
}): Promise<{ message: string }> {
  const res = await post<ApiResponse<{ message: string }>>(
    `/api/public/reviews?clinicId=${CLINIC_ID}`,
    payload
  );
  return res.data;
}

// ── Treatments ────────────────────────────────────────────────
export async function getTreatments(): Promise<Treatment[]> {
  const res = await get<ApiResponse<Treatment[]>>(`/api/public/treatments?clinicId=${CLINIC_ID}`);
  return res.data;
}

export async function getTreatmentById(id: string): Promise<Treatment | null> {
  try {
    const res = await get<ApiResponse<Treatment>>(`/api/public/treatments/${id}`);
    return res.data;
  } catch { return null; }
}

// ── Doctors ───────────────────────────────────────────────────
export async function getDoctors(): Promise<Doctor[]> {
  const res = await get<ApiResponse<Doctor[]>>(`/api/public/doctors?clinicId=${CLINIC_ID}`);
  return res.data;
}

export async function getDoctorById(id: string): Promise<Doctor | null> {
  try {
    const res = await get<ApiResponse<Doctor>>(`/api/public/doctors/${id}`);
    return res.data;
  } catch { return null; }
}

// ── Booking ───────────────────────────────────────────────────
export async function getBookingTreatments(): Promise<BookingTreatment[]> {
  const res = await get<ApiResponse<BookingTreatment[]>>("/api/public/booking/treatments", "no-store");
  return res.data;
}

export async function getBookingDoctors(): Promise<BookingDoctor[]> {
  const res = await get<ApiResponse<BookingDoctor[]>>("/api/public/booking/doctors", "no-store");
  return res.data;
}

export async function getSlots(doctorId: string, date: string): Promise<string[]> {
  const res = await get<ApiResponse<string[]>>(
    `/api/public/booking/slots?doctorId=${doctorId}&date=${date}`, "no-store"
  );
  return res.data;
}

export async function createAppointment(
  payload: CreateAppointmentPayload
): Promise<{ id: string; status: string }> {
  const res = await post<ApiResponse<{ id: string; status: string }>>(
    "/api/public/booking/appointments", payload
  );
  return res.data;
}

export async function getBookingSummary(id: string): Promise<BookingSummary | null> {
  try {
    const res = await get<ApiResponse<BookingSummary>>(
      `/api/public/booking/appointments/${id}/confirm`, "no-store"
    );
    return res.data;
  } catch { return null; }
}

// ── Payments ──────────────────────────────────────────────────
export async function createRazorpayOrder(appointmentId: string): Promise<{
  orderId: string; amount: number; currency: string; keyId: string;
}> {
  const res = await post<ApiResponse<{ orderId: string; amount: number; currency: string; keyId: string }>>(
    "/api/public/payment/order", { appointmentId }
  );
  return res.data;
}

export async function verifyRazorpayPayment(payload: {
  appointmentId: string; razorpayOrderId: string;
  razorpayPaymentId: string; razorpaySignature: string;
}): Promise<{ appointmentId: string; paymentId: string; status: string }> {
  const res = await post<ApiResponse<{ appointmentId: string; paymentId: string; status: string }>>(
    "/api/public/payment/verify", payload
  );
  return res.data;
}

export async function recordAtClinicPayment(appointmentId: string): Promise<{ id: string }> {
  const res = await post<ApiResponse<{ id: string }>>(
    "/api/public/payment/at-clinic", { appointmentId }
  );
  return res.data;
}
