"use client";
import { useState, useEffect, useCallback, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  getBookingTreatments,
  getBookingDoctors,
  getSlots,
  createAppointment,
  getBookingSummary,
  createRazorpayOrder,
  verifyRazorpayPayment,
  recordAtClinicPayment,
} from "../../lib/api";
import { BookingTreatment, BookingDoctor, BookingSummary } from "../../lib/types";

// ── Razorpay window type ──────────────────────────────────────
declare global {
  interface Window {
    Razorpay: any;
  }
}

// ── Shared style tokens ───────────────────────────────────────
const inputStyle: React.CSSProperties = {
  width: "100%", padding: "12px 16px",
  border: "1px solid #E2E8F0", background: "#fff",
  fontSize: 14, outline: "none", fontFamily: "DM Sans, sans-serif",
  color: "#0F172A",
};
const labelStyle: React.CSSProperties = {
  fontSize: 12, letterSpacing: 1, textTransform: "uppercase",
  color: "#64748B", display: "block", marginBottom: 8,
};
const btnPrimary: React.CSSProperties = {
  background: "#0EA5E9", color: "#fff",
  padding: "14px 36px", border: "none",
  cursor: "pointer", fontSize: 14, letterSpacing: 0.5,
};
const btnSecondary: React.CSSProperties = {
  background: "transparent", border: "1px solid #E2E8F0",
  padding: "14px 36px", cursor: "pointer", fontSize: 14,
};
const btnGreen: React.CSSProperties = {
  background: "#0369A1", color: "#fff",
  padding: "14px 36px", border: "none",
  cursor: "pointer", fontSize: 14, letterSpacing: 0.5,
};

// ── Helpers ───────────────────────────────────────────────────
function formatPrice(p: number) { return `₹${p.toLocaleString("en-IN")}`; }
function formatDuration(mins: number) {
  if (mins < 60) return `${mins} min`;
  const h = Math.floor(mins / 60), m = mins % 60;
  return m ? `${h}h ${m}min` : `${h}h`;
}
function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString("en-IN", {
    weekday: "long", year: "numeric", month: "long", day: "numeric",
  });
}

// Load Razorpay checkout script dynamically
function loadRazorpayScript(): Promise<boolean> {
  return new Promise(resolve => {
    if (window.Razorpay) { resolve(true); return; }
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload  = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

const STEPS = ["Treatments", "Schedule", "Details", "Payment", "Confirm"];

interface BookingState {
  treatmentId:   string;
  doctorId:      string;
  date:          string;
  time:          string;
  patientName:   string;
  patientEmail:  string;
  patientPhone:  string;
  paymentMethod: "ONLINE" | "AT_CLINIC" | "";
}

// ── Stepper ───────────────────────────────────────────────────
function Stepper({ current }: { current: number }) {
  return (
    <div style={{ display: "flex", alignItems: "center", marginBottom: 56, flexWrap: "wrap", gap: 8 }}>
      {STEPS.map((s, i) => (
        <div key={s} style={{ display: "flex", alignItems: "center" }}>
          <div style={{
            width: 32, height: 32, borderRadius: "50%",
            background: current > i + 1 ? "#0EA5E9" : current === i + 1 ? "#0EA5E9" : "transparent",
            border: `1px solid ${current > i + 1 ? "#0EA5E9" : current === i + 1 ? "#0EA5E9" : "#E2E8F0"}`,
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 12, fontWeight: current === i + 1 ? 500 : 300,
            color: current >= i + 1 ? "#fff" : "#64748B", flexShrink: 0,
          }}>
            {current > i + 1 ? "✓" : i + 1}
          </div>
          <span style={{ fontSize: 12, marginLeft: 8, color: current === i + 1 ? "#0EA5E9" : "#64748B" }}>
            {s}
          </span>
          {i < STEPS.length - 1 && (
            <div style={{ width: 32, height: 1, background: "#E2E8F0", margin: "0 10px" }} />
          )}
        </div>
      ))}
    </div>
  );
}

// ── Main booking flow ─────────────────────────────────────────
function BookingFlow() {
  const searchParams = useSearchParams();

  const [step, setStep]       = useState(1);
  const [booking, setBooking] = useState<BookingState>({
    treatmentId:   searchParams.get("treatmentId") || "",
    doctorId:      searchParams.get("doctorId")    || "",
    date: "", time: "",
    patientName: "", patientEmail: "", patientPhone: "",
    paymentMethod: "",
  });

  const [treatments, setTreatments] = useState<BookingTreatment[]>([]);
  const [doctors,    setDoctors]    = useState<BookingDoctor[]>([]);
  const [slots,      setSlots]      = useState<string[]>([]);
  const [summary,    setSummary]    = useState<BookingSummary | null>(null);

  const [loadingTreatments, setLoadingTreatments] = useState(true);
  const [loadingDoctors,    setLoadingDoctors]    = useState(false);
  const [loadingSlots,      setLoadingSlots]      = useState(false);
  const [submitting,        setSubmitting]        = useState(false);
  const [error,             setError]             = useState("");

  const selectedTreatment = treatments.find(t => t.id === booking.treatmentId);
  const selectedDoctor     = doctors.find(d => d.id === booking.doctorId);

  // If treatmentId came from URL, auto-advance past step 1 once treatments load
  const initialTreatmentId = searchParams.get("treatmentId") || "";

  useEffect(() => {
    setLoadingTreatments(true);
    getBookingTreatments()
      .then(data => {
        setTreatments(data);
        // Auto-advance to step 2 if a valid treatmentId was pre-supplied via URL
        if (initialTreatmentId && data.some(t => t.id === initialTreatmentId)) {
          setStep(2);
        }
      })
      .catch(() => setError("Unable to load treatments. Please refresh."))
      .finally(() => setLoadingTreatments(false));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // intentionally only on mount

  const initialDoctorId = searchParams.get("doctorId") || "";

  useEffect(() => {
    if (step !== 2) return;
    setLoadingDoctors(true);
    getBookingDoctors()
      .then(data => {
        setDoctors(data);
        // If doctorId pre-supplied from URL and treatment already selected, advance to step 3
        if (initialDoctorId && data.some(d => d.id === initialDoctorId) && booking.treatmentId) {
          setStep(3);
        }
      })
      .catch(() => setError("Unable to load doctors. Please refresh."))
      .finally(() => setLoadingDoctors(false));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step]);

  useEffect(() => {
    if (!booking.doctorId || !booking.date) { setSlots([]); return; }
    setLoadingSlots(true);
    setBooking(b => ({ ...b, time: "" }));
    getSlots(booking.doctorId, booking.date)
      .then(setSlots)
      .catch(() => setSlots([]))
      .finally(() => setLoadingSlots(false));
  }, [booking.doctorId, booking.date]);

  const next = () => { setError(""); setStep(s => s + 1); };
  const back = () => { setError(""); setStep(s => s - 1); };

  // ── Create the appointment record first, then handle payment ─
  const handleConfirm = useCallback(async () => {
    if (!booking.paymentMethod) return;
    setSubmitting(true);
    setError("");

    try {
      // Step 1: create appointment (status = PENDING)
      const appt = await createAppointment({
        treatmentId:   booking.treatmentId,
        doctorId:      booking.doctorId,
        date:          booking.date,
        time:          booking.time,
        patientName:   booking.patientName,
        patientEmail:  booking.patientEmail,
        patientPhone:  booking.patientPhone,
        paymentMethod: booking.paymentMethod as "ONLINE" | "AT_CLINIC",
      });

      if (booking.paymentMethod === "AT_CLINIC") {
        // Step 2a: record AT_CLINIC payment intent, go straight to confirm
        await recordAtClinicPayment(appt.id);
        const s = await getBookingSummary(appt.id);
        setSummary(s);
        setStep(5);
        setSubmitting(false);
        return;
      }

      // Step 2b: ONLINE — create Razorpay order then open popup
      const loaded = await loadRazorpayScript();
      if (!loaded) throw new Error("Razorpay failed to load. Please try again.");

      const orderData = await createRazorpayOrder(appt.id);

      // Step 3: open Razorpay checkout
      const rzp = new window.Razorpay({
        key:         orderData.keyId,
        amount:      orderData.amount,
        currency:    orderData.currency,
        order_id:    orderData.orderId,
        name:        "DentalHub",
        description: selectedTreatment?.name ?? "Dental Appointment",
        prefill: {
          name:    booking.patientName,
          email:   booking.patientEmail,
          contact: booking.patientPhone,
        },
        theme: { color: "#4A6E4E" },

        handler: async (response: {
          razorpay_order_id:   string;
          razorpay_payment_id: string;
          razorpay_signature:  string;
        }) => {
          try {
            // Step 4: verify signature on our backend
            await verifyRazorpayPayment({
              appointmentId:     appt.id,
              razorpayOrderId:   response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
            });

            // Step 5: show confirmation
            const s = await getBookingSummary(appt.id);
            setSummary(s);
            setStep(5);
          } catch {
            setError("Payment verification failed. Please contact support with your payment ID.");
          } finally {
            setSubmitting(false);
          }
        },

        modal: {
          ondismiss: () => {
            setError("Payment cancelled. Your appointment slot is still reserved — complete payment to confirm.");
            setSubmitting(false);
          },
        },
      });

      rzp.open();
      // submitting stays true until handler/ondismiss fires

    } catch (err: any) {
      setError(err.message || "Something went wrong. Please try again.");
      setSubmitting(false);
    }
  }, [booking, selectedTreatment]);

  // ── Confirmation screen ───────────────────────────────────
  if (step === 5 && summary) {
    return (
      <div style={{ minHeight: "100vh", background: "#fff" }}>
        <nav style={{
          position: "fixed", top: 0, left: 0, right: 0, zIndex: 100,
          background: "rgba(255,255,255,0.96)", backdropFilter: "blur(12px)",
          borderBottom: "1px solid #E2E8F0",
          display: "flex", alignItems: "center", justifyContent: "space-between",
          padding: "0 5vw", height: 68,
        }}>
          <Link href="/" style={{ fontFamily: "Cormorant Garamond, serif", fontSize: 22, fontWeight: 600, letterSpacing: 1, textDecoration: "none", color: "#0F172A" }}>
            Dental<span style={{ color: "#0EA5E9" }}>Hub</span>
          </Link>
        </nav>

        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "100vh", padding: "80px 24px" }}>
          <div style={{ textAlign: "center", maxWidth: 560, width: "100%" }}>
            <div style={{
              width: 80, height: 80, borderRadius: "50%",
              background: "#0369A1",
              display: "flex", alignItems: "center", justifyContent: "center",
              margin: "0 auto 32px", fontSize: 32, color: "#fff",
            }}>✓</div>

            <h1 style={{ fontSize: "clamp(32px, 4vw, 48px)", marginBottom: 12 }}>
              {summary.paymentMethod === "ONLINE" ? "Payment Confirmed!" : "Booking Confirmed!"}
            </h1>
            <p style={{ fontSize: 15, color: "#64748B", marginBottom: 40 }}>
              {summary.paymentMethod === "ONLINE"
                ? "Your payment was successful. See you at the clinic!"
                : "Your slot is reserved. Please pay at the clinic on the day of your visit."}
            </p>

            <div style={{ background: "#fff", border: "1px solid #E2E8F0", padding: "32px", marginBottom: 36, textAlign: "left" }}>
              <p style={{ fontSize: 11, letterSpacing: 2, textTransform: "uppercase", color: "#64748B", marginBottom: 20 }}>
                Appointment Details
              </p>
              {[
                { label: "Treatment", value: summary.treatment.name },
                { label: "Doctor",    value: summary.doctor.name },
                { label: "Date",      value: formatDate(summary.date) },
                { label: "Time",      value: summary.time },
                { label: "Payment",   value: summary.paymentMethod === "AT_CLINIC" ? "Pay at Clinic (Pending)" : "Paid Online" },
              ].map(row => (
                <div key={row.label} style={{ display: "flex", justifyContent: "space-between", padding: "12px 0", borderBottom: "1px solid #E2E8F0" }}>
                  <span style={{ fontSize: 13, color: "#64748B" }}>{row.label}</span>
                  <span style={{ fontSize: 14 }}>{row.value}</span>
                </div>
              ))}
              <div style={{ display: "flex", justifyContent: "space-between", padding: "16px 0", alignItems: "center" }}>
                <span style={{ fontSize: 14, fontWeight: 500 }}>Total</span>
                <span style={{ fontFamily: "Cormorant Garamond, serif", fontSize: 22 }}>
                  {formatPrice(summary.treatment.price)}
                </span>
              </div>
            </div>

            <p style={{ fontSize: 12, color: "#64748B", marginBottom: 24 }}>
              Reference ID: <code style={{ fontSize: 12 }}>{summary.id}</code>
            </p>

            <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
              <Link href="/" style={{ ...btnGreen, display: "inline-block", textDecoration: "none" }}>
                Back to Home
              </Link>
              <Link href="/book" style={{ ...btnSecondary, display: "inline-block", textDecoration: "none", color: "#0F172A" }}>
                Book Another
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ── Steps 1–4 ────────────────────────────────────────────
  return (
    <div style={{ background: "#fff", minHeight: "100vh" }}>
      <nav style={{
        position: "fixed", top: 0, left: 0, right: 0, zIndex: 100,
        background: "rgba(255,255,255,0.96)", backdropFilter: "blur(12px)",
        borderBottom: "1px solid #E2E8F0",
        display: "flex", alignItems: "center", justifyContent: "space-between",
        padding: "0 5vw", height: 68,
      }}>
        <Link href="/" style={{ fontFamily: "Cormorant Garamond, serif", fontSize: 22, fontWeight: 600, letterSpacing: 1, textDecoration: "none", color: "#0F172A" }}>
          Dental<span style={{ color: "#0EA5E9" }}>Hub</span>
        </Link>
        <Link href="/treatments" style={{ fontSize: 13, color: "#64748B", textDecoration: "none" }}>← Browse Treatments</Link>
      </nav>

      <div style={{ maxWidth: 760, margin: "0 auto", padding: "100px 24px 80px" }}>
        <h1 style={{ fontSize: "clamp(32px, 4vw, 48px)", marginBottom: 12 }}>Book Appointment</h1>
        <p style={{ fontSize: 14, color: "#64748B", marginBottom: 48 }}>Complete the steps below to confirm your visit.</p>

        <Stepper current={step} />

        {error && (
          <div style={{ background: "#9E3A3A14", border: "1px solid #9E3A3A44", color: "#9E3A3A", padding: "14px 18px", fontSize: 14, marginBottom: 32 }}>
            {error}
          </div>
        )}

        {/* STEP 1 — Treatment */}
        {step === 1 && (
          <div>
            <h2 style={{ fontSize: 28, marginBottom: 32, fontWeight: 300 }}>Select Treatment</h2>
            {loadingTreatments ? (
              <div style={{ display: "grid", gap: 2 }}>
                {[1,2,3].map(i => <div key={i} style={{ height: 80, background: "#E8E2D944" }} />)}
              </div>
            ) : (
              <div style={{ display: "grid", gap: 2 }}>
                {treatments.map(t => {
                  const selected = booking.treatmentId === t.id;
                  return (
                    <div key={t.id}
                      onClick={() => setBooking(b => ({ ...b, treatmentId: t.id }))}
                      style={{
                        padding: "24px 28px", cursor: "pointer",
                        background: selected ? "#0EA5E9" : "#F8FAFC",
                        color:      selected ? "#fff"             : "#0F172A",
                        display: "flex", justifyContent: "space-between", alignItems: "center",
                        borderLeft: `4px solid ${selected ? "#38BDF8" : "transparent"}`,
                        transition: "all 0.15s",
                      }}
                    >
                      <div>
                        <div style={{ fontFamily: "Cormorant Garamond, serif", fontSize: 20, marginBottom: 4 }}>{t.name}</div>
                        <div style={{ fontSize: 12, opacity: 0.7 }}>
                          {t.category && `${t.category} · `}{formatDuration(t.duration)}
                        </div>
                      </div>
                      <div style={{ fontFamily: "Cormorant Garamond, serif", fontSize: 22, flexShrink: 0, marginLeft: 16 }}>
                        {formatPrice(t.price)}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
            <div style={{ marginTop: 40, display: "flex", justifyContent: "flex-end" }}>
              <button onClick={next} disabled={!booking.treatmentId}
                style={{ ...btnPrimary, opacity: booking.treatmentId ? 1 : 0.4, cursor: booking.treatmentId ? "pointer" : "not-allowed" }}>
                Next →
              </button>
            </div>
          </div>
        )}

        {/* STEP 2 — Schedule */}
        {step === 2 && (
          <div>
            <h2 style={{ fontSize: 28, marginBottom: 8, fontWeight: 300 }}>Choose Doctor & Schedule</h2>
            {selectedTreatment && (
              <p style={{ fontSize: 13, color: "#64748B", marginBottom: 32 }}>
                For: {selectedTreatment.name} · {formatPrice(selectedTreatment.price)}
              </p>
            )}

            <div style={{ marginBottom: 32 }}>
              <p style={labelStyle}>Choose Doctor</p>
              {loadingDoctors ? (
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 2 }}>
                  {[1,2].map(i => <div key={i} style={{ height: 72, background: "#E8E2D944" }} />)}
                </div>
              ) : (
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 2 }}>
                  {doctors.map(d => {
                    const selected = booking.doctorId === d.id;
                    return (
                      <div key={d.id}
                        onClick={() => setBooking(b => ({ ...b, doctorId: d.id, time: "" }))}
                        style={{
                          padding: "20px 24px", cursor: "pointer",
                          background: selected ? "#0EA5E9" : "#F8FAFC",
                          color:      selected ? "#fff"             : "#0F172A",
                          transition: "all 0.15s",
                        }}
                      >
                        <div style={{ fontFamily: "Cormorant Garamond, serif", fontSize: 18 }}>{d.name}</div>
                        <div style={{ fontSize: 12, opacity: 0.7, marginTop: 4 }}>{d.specialization}</div>
                        <div style={{ fontSize: 11, opacity: 0.5, marginTop: 2 }}>{d.experience} yrs exp.</div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div style={{ marginBottom: 32 }}>
              <label style={labelStyle}>Select Date</label>
              <input type="date" value={booking.date}
                min={new Date().toISOString().split("T")[0]}
                onChange={e => setBooking(b => ({ ...b, date: e.target.value, time: "" }))}
                style={inputStyle}
              />
            </div>

            {booking.doctorId && booking.date && (
              <div>
                <p style={labelStyle}>
                  Available Slots
                  {loadingSlots && <span style={{ marginLeft: 8, opacity: 0.5 }}>Loading…</span>}
                </p>
                {!loadingSlots && slots.length === 0 && (
                  <p style={{ fontSize: 13, color: "#64748B", padding: "16px 0" }}>
                    No slots available for this date. Please choose another day.
                  </p>
                )}
                <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                  {slots.map(slot => {
                    const selected = booking.time === slot;
                    return (
                      <div key={slot}
                        onClick={() => setBooking(b => ({ ...b, time: slot }))}
                        style={{
                          padding: "10px 20px", cursor: "pointer", fontSize: 13,
                          background: selected ? "#0EA5E9" : "#F8FAFC",
                          color:      selected ? "#fff"             : "#0F172A",
                          border:    `1px solid ${selected ? "#0F172A" : "#E2E8F0"}`,
                          transition: "all 0.15s",
                        }}
                      >
                        {slot}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            <div style={{ marginTop: 40, display: "flex", justifyContent: "space-between" }}>
              <button onClick={back} style={btnSecondary}>← Back</button>
              <button onClick={next}
                disabled={!booking.doctorId || !booking.date || !booking.time}
                style={{
                  ...btnPrimary,
                  opacity: (booking.doctorId && booking.date && booking.time) ? 1 : 0.4,
                  cursor:  (booking.doctorId && booking.date && booking.time) ? "pointer" : "not-allowed",
                }}>
                Next →
              </button>
            </div>
          </div>
        )}

        {/* STEP 3 — Details */}
        {step === 3 && (
          <div>
            <h2 style={{ fontSize: 28, marginBottom: 8, fontWeight: 300 }}>Your Details</h2>
            <p style={{ fontSize: 13, color: "#64748B", marginBottom: 32 }}>
              {selectedTreatment?.name} with {selectedDoctor?.name} · {booking.date} at {booking.time}
            </p>
            <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
              <div>
                <label style={labelStyle}>Full Name</label>
                <input value={booking.patientName}
                  onChange={e => setBooking(b => ({ ...b, patientName: e.target.value }))}
                  placeholder="Akash Sharma" style={inputStyle} />
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
                <div>
                  <label style={labelStyle}>Email</label>
                  <input type="email" value={booking.patientEmail}
                    onChange={e => setBooking(b => ({ ...b, patientEmail: e.target.value }))}
                    placeholder="akash@example.com" style={inputStyle} />
                </div>
                <div>
                  <label style={labelStyle}>Phone</label>
                  <input value={booking.patientPhone}
                    onChange={e => setBooking(b => ({ ...b, patientPhone: e.target.value }))}
                    placeholder="+91 9999999999" style={inputStyle} />
                </div>
              </div>
            </div>
            <p style={{ fontSize: 12, color: "#64748B", marginTop: 16 }}>
              We'll use your phone number to look up your records on future visits.
            </p>
            <div style={{ marginTop: 40, display: "flex", justifyContent: "space-between" }}>
              <button onClick={back} style={btnSecondary}>← Back</button>
              <button onClick={next}
                disabled={!booking.patientName || !booking.patientEmail || !booking.patientPhone}
                style={{
                  ...btnPrimary,
                  opacity: (booking.patientName && booking.patientEmail && booking.patientPhone) ? 1 : 0.4,
                  cursor:  (booking.patientName && booking.patientEmail && booking.patientPhone) ? "pointer" : "not-allowed",
                }}>
                Next →
              </button>
            </div>
          </div>
        )}

        {/* STEP 4 — Payment */}
        {step === 4 && (
          <div>
            <h2 style={{ fontSize: 28, marginBottom: 32, fontWeight: 300 }}>Payment & Confirmation</h2>

            {/* Booking summary */}
            <div style={{ background: "#F8FAFC", padding: "32px", marginBottom: 36, border: "1px solid #E2E8F0" }}>
              <p style={{ fontSize: 11, letterSpacing: 2, textTransform: "uppercase", color: "#64748B", marginBottom: 20 }}>
                Booking Summary
              </p>
              {[
                { label: "Treatment", value: selectedTreatment?.name },
                { label: "Doctor",    value: selectedDoctor?.name },
                { label: "Date",      value: booking.date ? formatDate(booking.date) : "" },
                { label: "Time",      value: booking.time },
              ].map(row => (
                <div key={row.label} style={{ display: "flex", justifyContent: "space-between", padding: "12px 0", borderBottom: "1px solid #E2E8F0" }}>
                  <span style={{ fontSize: 14, color: "#64748B" }}>{row.label}</span>
                  <span style={{ fontSize: 14 }}>{row.value}</span>
                </div>
              ))}
              <div style={{ display: "flex", justifyContent: "space-between", padding: "16px 0", alignItems: "center" }}>
                <span style={{ fontSize: 16, fontWeight: 500 }}>Total</span>
                <span style={{ fontFamily: "Cormorant Garamond, serif", fontSize: 28 }}>
                  {selectedTreatment ? formatPrice(selectedTreatment.price) : ""}
                </span>
              </div>
            </div>

            {/* Payment method selector */}
            <p style={labelStyle}>Payment Method</p>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 2, marginBottom: 40 }}>
              {([
                {
                  id:    "ONLINE",
                  title: "Pay Online",
                  sub:   "UPI, Card, Net Banking",
                  note:  "Secure payment via Razorpay",
                  icon:  "💳",
                },
                {
                  id:    "AT_CLINIC",
                  title: "Pay at Clinic",
                  sub:   "Cash or Card at Visit",
                  note:  "Slot reserved, pay when you arrive",
                  icon:  "🏥",
                },
              ] as const).map(m => {
                const selected = booking.paymentMethod === m.id;
                return (
                  <div key={m.id}
                    onClick={() => setBooking(b => ({ ...b, paymentMethod: m.id }))}
                    style={{
                      padding: "28px 24px", cursor: "pointer", textAlign: "center",
                      background: selected ? "#BAE6FD" : "#F8FAFC",
                      border: `2px solid ${selected ? "#0EA5E9" : "transparent"}`,
                      transition: "all 0.15s",
                    }}
                  >
                    <div style={{ fontSize: 28, marginBottom: 10 }}>{m.icon}</div>
                    <div style={{ fontSize: 16, fontWeight: 500, marginBottom: 6 }}>{m.title}</div>
                    <div style={{ fontSize: 13, color: "#64748B", marginBottom: 8 }}>{m.sub}</div>
                    <div style={{ fontSize: 11, color: "#0EA5E9", letterSpacing: 0.3 }}>{m.note}</div>
                  </div>
                );
              })}
            </div>

            {/* Razorpay info banner */}
            {booking.paymentMethod === "ONLINE" && (
              <div style={{
                background: "#E8EDF0", padding: "14px 18px",
                fontSize: 13, color: "#30507A", marginBottom: 24,
                display: "flex", alignItems: "center", gap: 10,
              }}>
                <span style={{ fontSize: 16 }}>🔒</span>
                Payments are processed securely by Razorpay. Your card details never reach our servers.
              </div>
            )}

            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <button onClick={back} style={btnSecondary}>← Back</button>
              <button
                onClick={handleConfirm}
                disabled={!booking.paymentMethod || submitting}
                style={{
                  ...btnGreen,
                  opacity:  (booking.paymentMethod && !submitting) ? 1 : 0.5,
                  cursor:   (booking.paymentMethod && !submitting) ? "pointer" : "not-allowed",
                  minWidth: 200,
                }}
              >
                {submitting
                  ? "Processing…"
                  : booking.paymentMethod === "ONLINE"
                    ? "Pay Now →"
                    : "Confirm Booking"}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function BookPage() {
  return (
    <Suspense fallback={
      <div style={{ minHeight: "100vh", background: "#fff", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <p style={{ fontSize: 14, color: "#64748B" }}>Loading…</p>
      </div>
    }>
      <BookingFlow />
    </Suspense>
  );
}
