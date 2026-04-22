"use client";
import { useState, useEffect, useCallback } from "react";
import { apiFetch } from "../../../lib/api";

// ── Types ─────────────────────────────────────────────────────
interface TimePoint  { date: string; amount?: number; count?: number; }
interface StatusRow  { status: string; count: number; }
interface TreatmentBooking { name: string; count: number; }
interface TreatmentRevenue { name: string; revenue: number; }
interface DoctorRow  { name: string; specialization: string; count: number; }
interface PaymentSplit { method: string; count: number; revenue: number; }

type Period = "7d" | "30d" | "90d" | "1y";

// ── API helpers ───────────────────────────────────────────────
const api = <T>(path: string, period: Period) =>
  apiFetch<{ data: T }>(`${path}?period=${period}`).then(r => r.data);

// ── Helpers ───────────────────────────────────────────────────
function formatINR(n: number) {
  if (n >= 100000) return `₹${(n / 100000).toFixed(1)}L`;
  if (n >= 1000)   return `₹${(n / 1000).toFixed(1)}K`;
  return `₹${n.toLocaleString("en-IN")}`;
}

function shortDate(iso: string) {
  const d = new Date(iso);
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
}

// ── Status colours ────────────────────────────────────────────
const STATUS_COLOR: Record<string, string> = {
  CONFIRMED: "#4A6E4E",
  PENDING:   "#B07030",
  COMPLETED: "#3A6A9E",
  CANCELLED: "#9E3A3A",
};

// ── Section wrapper ───────────────────────────────────────────
function Section({ title, subtitle, children }: {
  title: string; subtitle?: string; children: React.ReactNode;
}) {
  return (
    <div style={{ background: "#fff", padding: "24px 28px", marginBottom: 16 }}>
      <div style={{ marginBottom: 20 }}>
        <h2 style={{ fontFamily: "Cormorant Garamond, serif", fontSize: 20, fontWeight: 400 }}>
          {title}
        </h2>
        {subtitle && <p style={{ fontSize: 12, color: "#8A8278", marginTop: 4 }}>{subtitle}</p>}
      </div>
      {children}
    </div>
  );
}

// ── Empty state ───────────────────────────────────────────────
function Empty({ msg = "No data for this period." }: { msg?: string }) {
  return (
    <div style={{ padding: "32px 0", textAlign: "center", color: "#B0A89E", fontSize: 13 }}>
      {msg}
    </div>
  );
}

// ── Skeleton ──────────────────────────────────────────────────
function Skel({ h = 14, w = "100%", mb = 0 }: { h?: number; w?: string; mb?: number }) {
  return (
    <div style={{
      height: h, width: w, marginBottom: mb, borderRadius: 2,
      background: "linear-gradient(90deg,#E8E2D9 25%,#F0EBE3 50%,#E8E2D9 75%)",
      backgroundSize: "200% 100%", animation: "shimmer 1.4s infinite",
    }} />
  );
}

// ── Bar chart (horizontal) ────────────────────────────────────
function HBar({ label, value, max, formatted, color = "#4A6E4E" }: {
  label: string; value: number; max: number; formatted: string; color?: string;
}) {
  const pct = max > 0 ? Math.max((value / max) * 100, 2) : 0;
  return (
    <div style={{ marginBottom: 14 }}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5, fontSize: 13 }}>
        <span style={{ color: "#1C1C1C", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", maxWidth: "65%" }}>
          {label}
        </span>
        <span style={{ color: "#8A8278", flexShrink: 0, marginLeft: 8 }}>{formatted}</span>
      </div>
      <div style={{ height: 8, background: "#F0EBE3", borderRadius: 0, overflow: "hidden" }}>
        <div style={{
          height: "100%", width: `${pct}%`,
          background: color, transition: "width 0.6s ease",
        }} />
      </div>
    </div>
  );
}

// ── Sparkline bar chart (vertical, for time series) ───────────
function SparkBars({ data, valueKey, color = "#7A9E7E" }: {
  data: TimePoint[]; valueKey: "amount" | "count"; color?: string;
}) {
  if (!data.length) return <Empty />;
  const values = data.map(d => d[valueKey] ?? 0);
  const max    = Math.max(...values, 1);

  return (
    <div>
      {/* Y-axis max label */}
      <div style={{ fontSize: 11, color: "#8A8278", marginBottom: 6, textAlign: "right" }}>
        {valueKey === "amount" ? formatINR(max) : max}
      </div>
      {/* Bars */}
      <div style={{ display: "flex", alignItems: "flex-end", gap: 3, height: 80 }}>
        {data.map((d, i) => {
          const val = d[valueKey] ?? 0;
          const h   = max > 0 ? Math.max((val / max) * 76, 2) : 2;
          return (
            <div key={i} title={`${shortDate(d.date)}: ${valueKey === "amount" ? formatINR(val) : val}`}
              style={{ flex: 1, minWidth: 4, display: "flex", flexDirection: "column", justifyContent: "flex-end" }}>
              <div style={{
                height: h, background: color, borderRadius: "1px 1px 0 0",
                opacity: 0.85, transition: "opacity 0.15s",
              }}
                className="sparkBar"
              />
            </div>
          );
        })}
      </div>
      {/* X-axis: first and last date */}
      {data.length > 1 && (
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 6, fontSize: 11, color: "#B0A89E" }}>
          <span>{shortDate(data[0].date)}</span>
          <span>{shortDate(data[data.length - 1].date)}</span>
        </div>
      )}
    </div>
  );
}

// ── Donut segment display (CSS-only, no SVG arc math) ─────────
function DonutLegend({ items }: { items: { label: string; count: number; color: string }[] }) {
  const total = items.reduce((s, i) => s + i.count, 0);
  if (total === 0) return <Empty />;
  return (
    <div>
      {/* Simple proportional pill bar */}
      <div style={{ display: "flex", height: 12, borderRadius: 0, overflow: "hidden", marginBottom: 20 }}>
        {items.map((item, i) => (
          <div key={i} title={`${item.label}: ${item.count}`}
            style={{
              flex:       item.count,
              background: item.color,
              transition: "flex 0.6s ease",
            }} />
        ))}
      </div>
      {/* Legend */}
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {items.map((item, i) => (
          <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <div style={{ width: 10, height: 10, background: item.color, flexShrink: 0 }} />
              <span style={{ fontSize: 13 }}>{item.label}</span>
            </div>
            <div style={{ display: "flex", gap: 16 }}>
              <span style={{ fontSize: 13, color: "#8A8278" }}>{item.count}</span>
              <span style={{ fontSize: 13, color: "#B0A89E", minWidth: 36, textAlign: "right" }}>
                {total > 0 ? `${Math.round((item.count / total) * 100)}%` : "—"}
              </span>
            </div>
          </div>
        ))}
      </div>
      <div style={{ marginTop: 12, paddingTop: 12, borderTop: "1px solid #F0EBE3", display: "flex", justifyContent: "space-between" }}>
        <span style={{ fontSize: 12, color: "#8A8278" }}>Total</span>
        <span style={{ fontSize: 13, fontFamily: "Cormorant Garamond, serif" }}>{total.toLocaleString()}</span>
      </div>
    </div>
  );
}

// ── Period pill selector ──────────────────────────────────────
function PeriodPicker({ value, onChange }: { value: Period; onChange: (p: Period) => void }) {
  return (
    <div style={{ display: "flex", gap: 4 }}>
      {(["7d", "30d", "90d", "1y"] as Period[]).map(p => (
        <button key={p} onClick={() => onChange(p)} style={{
          padding: "5px 12px", fontSize: 12, border: "1px solid #E8E2D9",
          background: value === p ? "#1C2B3A" : "transparent",
          color:      value === p ? "#fff"    : "#8A8278",
          cursor: "pointer", transition: "all 0.12s",
        }}>
          {p === "1y" ? "1 yr" : p}
        </button>
      ))}
    </div>
  );
}

// ── Stat KPI card ─────────────────────────────────────────────
function KpiCard({ label, value, accent }: { label: string; value: string; accent: string }) {
  return (
    <div style={{ background: "#fff", padding: "20px 24px", borderTop: `3px solid ${accent}` }}>
      <p style={{ fontSize: 12, color: "#8A8278", letterSpacing: 0.5, marginBottom: 8 }}>{label}</p>
      <p style={{ fontSize: 26, fontFamily: "Cormorant Garamond, serif", fontWeight: 300 }}>{value}</p>
    </div>
  );
}

// ── Page ──────────────────────────────────────────────────────
export default function AnalyticsPage() {
  const [period, setPeriod] = useState<Period>("30d");

  const [revenue,          setRevenue]          = useState<TimePoint[]>([]);
  const [apptStatus,       setApptStatus]       = useState<StatusRow[]>([]);
  const [apptTrend,        setApptTrend]        = useState<TimePoint[]>([]);
  const [topByBookings,    setTopByBookings]    = useState<TreatmentBooking[]>([]);
  const [topByRevenue,     setTopByRevenue]     = useState<TreatmentRevenue[]>([]);
  const [patientGrowth,    setPatientGrowth]    = useState<TimePoint[]>([]);
  const [doctorUtil,       setDoctorUtil]       = useState<DoctorRow[]>([]);
  const [paymentSplit,     setPaymentSplit]     = useState<PaymentSplit[]>([]);

  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState("");

  const load = useCallback(() => {
    setLoading(true);
    setError("");

    Promise.all([
      api<TimePoint[]>           ("/api/admin/analytics/revenue",             period),
      api<StatusRow[]>           ("/api/admin/analytics/appointments/status", period),
      api<TimePoint[]>           ("/api/admin/analytics/appointments/trend",  period),
      api<TreatmentBooking[]>    ("/api/admin/analytics/treatments/bookings", period),
      api<TreatmentRevenue[]>    ("/api/admin/analytics/treatments/revenue",  period),
      api<TimePoint[]>           ("/api/admin/analytics/patients/growth",     period),
      api<DoctorRow[]>           ("/api/admin/analytics/doctors/utilization", period),
      api<PaymentSplit[]>        ("/api/admin/analytics/payments/split",      period),
    ])
      .then(([rev, status, trend, tBookings, tRevenue, pGrowth, dUtil, pSplit]) => {
        setRevenue(rev);
        setApptStatus(status);
        setApptTrend(trend);
        setTopByBookings(tBookings);
        setTopByRevenue(tRevenue);
        setPatientGrowth(pGrowth);
        setDoctorUtil(dUtil);
        setPaymentSplit(pSplit);
      })
      .catch(() => setError("Failed to load analytics. Please try again."))
      .finally(() => setLoading(false));
  }, [period]);

  useEffect(() => { load(); }, [load]);

  // Derived totals
  const totalRevenue  = revenue.reduce((s, d) => s + (d.amount ?? 0), 0);
  const totalAppts    = apptTrend.reduce((s, d) => s + (d.count ?? 0), 0);
  const totalPatients = patientGrowth.reduce((s, d) => s + (d.count ?? 0), 0);
  const maxBookings   = Math.max(...topByBookings.map(t => t.count), 1);
  const maxRevenue    = Math.max(...topByRevenue.map(t => t.revenue), 1);
  const maxDoctor     = Math.max(...doctorUtil.map(d => d.count), 1);

  const statusItems = [
    { label: "Confirmed", count: apptStatus.find(s => s.status === "CONFIRMED")?.count ?? 0, color: "#4A6E4E" },
    { label: "Pending",   count: apptStatus.find(s => s.status === "PENDING")?.count   ?? 0, color: "#B07030" },
    { label: "Completed", count: apptStatus.find(s => s.status === "COMPLETED")?.count ?? 0, color: "#3A6A9E" },
    { label: "Cancelled", count: apptStatus.find(s => s.status === "CANCELLED")?.count ?? 0, color: "#9E3A3A" },
  ];

  const paymentItems = [
    {
      label:   "Online (Razorpay)",
      count:   paymentSplit.find(p => p.method === "ONLINE")?.count   ?? 0,
      revenue: paymentSplit.find(p => p.method === "ONLINE")?.revenue ?? 0,
      color:   "#3A6A9E",
    },
    {
      label:   "At Clinic",
      count:   paymentSplit.find(p => p.method === "AT_CLINIC")?.count   ?? 0,
      revenue: paymentSplit.find(p => p.method === "AT_CLINIC")?.revenue ?? 0,
      color:   "#7A9E7E",
    },
  ];

  return (
    <div>
      {/* Header */}
      <div style={{ marginBottom: 24, display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 16 }}>
        <div>
          <h1 style={{ fontSize: 28, fontFamily: "Cormorant Garamond, serif", fontWeight: 400 }}>
            Reports & Analytics
          </h1>
          <p style={{ fontSize: 13, color: "#8A8278", marginTop: 4 }}>
            Performance overview for your clinic.
          </p>
        </div>
        <PeriodPicker value={period} onChange={setPeriod} />
      </div>

      {error && (
        <div style={{ background: "#9E3A3A14", border: "1px solid #9E3A3A44", color: "#9E3A3A", padding: "14px 18px", fontSize: 13, marginBottom: 20 }}>
          {error}
          <button onClick={load} style={{ marginLeft: 12, fontSize: 12, color: "#9E3A3A", background: "none", border: "none", cursor: "pointer", textDecoration: "underline" }}>
            Retry
          </button>
        </div>
      )}

      {/* ── KPI row ── */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16, marginBottom: 16 }}>
        {loading ? (
          [1,2,3].map(i => (
            <div key={i} style={{ background: "#fff", padding: "20px 24px", borderTop: "3px solid #E8E2D9" }}>
              <Skel h={11} w="60%" mb={10} />
              <Skel h={24} w="40%" />
            </div>
          ))
        ) : (
          <>
            <KpiCard label="Revenue collected"        value={formatINR(totalRevenue)}         accent="#3A6A9E" />
            <KpiCard label="Appointments booked"      value={totalAppts.toLocaleString()}      accent="#4A6E4E" />
            <KpiCard label="New patients registered"  value={totalPatients.toLocaleString()}   accent="#B07030" />
          </>
        )}
      </div>

      {/* ── Revenue over time ── */}
      <Section title="Revenue Over Time" subtitle="Successful payments by day">
        {loading
          ? <Skel h={80} />
          : <SparkBars data={revenue} valueKey="amount" color="#3A6A9E" />
        }
      </Section>

      {/* ── Appointments trend + status side by side ── */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 16 }}>
        <Section title="Appointment Volume" subtitle="New bookings by day">
          {loading
            ? <Skel h={80} />
            : <SparkBars data={apptTrend} valueKey="count" color="#4A6E4E" />
          }
        </Section>

        <Section title="Appointment Status" subtitle="Breakdown by outcome">
          {loading
            ? <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {[1,2,3,4].map(i => <Skel key={i} h={12} />)}
              </div>
            : <DonutLegend items={statusItems} />
          }
        </Section>
      </div>

      {/* ── Treatment performance ── */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 16 }}>
        <Section title="Top Treatments by Bookings" subtitle="Most frequently booked">
          {loading
            ? <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>{[1,2,3,4].map(i => <Skel key={i} h={20} />)}</div>
            : topByBookings.length === 0
              ? <Empty />
              : topByBookings.map((t, i) => (
                  <HBar key={i}
                    label={t.name}
                    value={t.count}
                    max={maxBookings}
                    formatted={`${t.count} appt${t.count !== 1 ? "s" : ""}`}
                    color="#4A6E4E"
                  />
                ))
          }
        </Section>

        <Section title="Top Treatments by Revenue" subtitle="Highest earning treatments">
          {loading
            ? <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>{[1,2,3,4].map(i => <Skel key={i} h={20} />)}</div>
            : topByRevenue.length === 0
              ? <Empty />
              : topByRevenue.map((t, i) => (
                  <HBar key={i}
                    label={t.name}
                    value={t.revenue}
                    max={maxRevenue}
                    formatted={formatINR(t.revenue)}
                    color="#3A6A9E"
                  />
                ))
          }
        </Section>
      </div>

      {/* ── Patient growth ── */}
      <Section title="Patient Registrations" subtitle="New patients by day">
        {loading
          ? <Skel h={80} />
          : <SparkBars data={patientGrowth} valueKey="count" color="#B07030" />
        }
      </Section>

      {/* ── Doctor utilization + payment split ── */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 16 }}>
        <Section title="Doctor Utilization" subtitle="Appointments handled per doctor">
          {loading
            ? <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>{[1,2,3,4].map(i => <Skel key={i} h={20} />)}</div>
            : doctorUtil.length === 0
              ? <Empty />
              : doctorUtil.map((d, i) => (
                  <HBar key={i}
                    label={d.name}
                    value={d.count}
                    max={maxDoctor}
                    formatted={`${d.count} appt${d.count !== 1 ? "s" : ""}`}
                    color="#7A9E7E"
                  />
                ))
          }
        </Section>

        <Section title="Payment Method Split" subtitle="Online vs at-clinic breakdown">
          {loading
            ? <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>{[1,2].map(i => <Skel key={i} h={12} />)}</div>
            : (
              <>
                <DonutLegend items={paymentItems.map(p => ({ label: p.label, count: p.count, color: p.color }))} />
                {/* Revenue per method */}
                {paymentItems.some(p => p.revenue > 0) && (
                  <div style={{ marginTop: 20, paddingTop: 16, borderTop: "1px solid #F0EBE3" }}>
                    <p style={{ fontSize: 11, letterSpacing: 1, textTransform: "uppercase", color: "#8A8278", marginBottom: 12 }}>
                      Revenue collected
                    </p>
                    {paymentItems.map((p, i) => (
                      <div key={i} style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                          <div style={{ width: 10, height: 10, background: p.color, flexShrink: 0 }} />
                          <span style={{ fontSize: 13 }}>{p.label}</span>
                        </div>
                        <span style={{ fontSize: 13, fontFamily: "Cormorant Garamond, serif" }}>
                          {formatINR(p.revenue)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </>
            )
          }
        </Section>
      </div>

      <style>{`
        .sparkBar:hover { opacity: 1 !important; }
        @keyframes shimmer {
          0%   { background-position: 200% 0; }
          100% { background-position: -200% 0; }
        }
      `}</style>
    </div>
  );
}
