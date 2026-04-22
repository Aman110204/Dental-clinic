// apps/web/lib/types.ts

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

// ── Booking-specific types ────────────────────────────────────

// What the booking service returns for treatment/doctor selectors
export interface BookingTreatment {
  id:       string;
  name:     string;
  duration: number;
  price:    number;
  category: string | null;
}

export interface BookingDoctor {
  id:             string;
  name:           string;
  specialization: string;
  experience:     number;
  image:          string | null;
}

export interface BookingSummary {
  id:            string;
  date:          string;
  time:          string;
  status:        string;
  paymentMethod: string;
  patientName:   string;
  treatment:     { name: string; price: number };
  doctor:        { name: string };
}

export interface CreateAppointmentPayload {
  treatmentId:   string;
  doctorId:      string;
  date:          string;
  time:          string;
  patientName:   string;
  patientEmail:  string;
  patientPhone:  string;
  paymentMethod: "ONLINE" | "AT_CLINIC";
}

export interface ApiResponse<T> {
  data: T;
}

// ── Patient reviews ───────────────────────────────────────────

export interface PatientReview {
  id:        string;
  name:      string;
  text:      string;
  rating:    number;
  approved:  boolean;
  createdAt: string;
}
