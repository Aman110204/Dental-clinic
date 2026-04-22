"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import {
  getDashboardStats,
  getTodaySchedule,
  getRevenueOverview,
  DashboardStats,
  Appointment,
  RevenuePoint,
} from "lib/adminApi";

// ── Design tokens ─────────────────────────────────────────────
const STATUS_COLOR: Record<string, string> = {
  CONFIRMED: "#4A6E4E",
  PENDING:   "#B07030",
  COMPLETED: "#3A6A9E",
  CANCELLED: "#9E3A3A",
};

// ── Helpers ───────────────────────────────────────────────────
function formatINR(n: number) {
  if (n >= 100000) return `₹${(n / 100000).toFixed(1)}L`;
  if (n >= 1000)   return `₹${(n / 1000).toFixed(1)}K`;
  return `₹${n}`;
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-IN", {
    day: "numeric", month: "short", year: "numeric",
  });
}

// ── Stat card ─────────────────────────────────────────────────
function StatCard({
  label, value, icon, accent,
}: {
  label: string; value: string; icon: string; accent?: string;
}) {
  return (
    <div style={{
      background: "#fff", padding: "24px 28px",
      borderRadius: 2, borderTop: `3px solid ${accent ?? "#7A9E7E"}`,
    }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <p style={{ fontSize: 12, color: "#8A8278", letterSpacing: 0.5, marginBottom: 8 }}>{label}</p>
          <p style={{ fontSize: 28, fontFamily: "Cormorant Garamond, serif", fontWeight: 300 }}>{value}</p>
        </div>
        <span style={{ fontSize: 22, opacity: 0.7 }}>{icon}</span>
      </div>
    </div>
  );
}

// ── Skeleton loader ───────────────────────────────────────────
function Skeleton({ h = 20, w = "100%", mb = 0 }: { h?: number; w?: string; mb?: number }) {
  return (
    <div style={{
      height: h, width: w, borderRadius: 2, marginBottom: mb,
      background: "linear-gradient(90deg, #E8E2D9 25%, #F0EBE3 50%, #E8E2D9 75%)",
      backgroundSize: "200% 100%",
      animation: "shimmer 1.4s infinite",
    }} />
  );
}

// ── Inline bar chart for revenue ──────────────────────────────
function RevenueChart({ data }: { data: RevenuePoint[] }) {
  if (data.length === 0) return (
    <p style={{ fontSize: 13, color: "#8A8278", padding: "24px 0" }}>
      No revenue data for this period.
    </p>
  );

  const max = Math.max(...data.map(d => d.amount), 1);

  return (
    <div style={{ display: "flex", alignItems: "flex-end", gap: 6, height: 80, paddingTop: 8 }}>
      {data.slice(-20).map((d, i) => (
        <div key={i} title={`₹${d.amount.toLocaleString("en-IN")} on ${formatDate(d.createdAt)}`}
          style={{ flex: 1, minWidth: 6, maxWidth: 24 }}>
          <div style={{
            height: `${(d.amount / max) * 72}px`,
            background: "#7A9E7E",
            borderRadius: "2px 2px 0 0",
            opacity: 0.8,
            transition: "opacity 0.15s",
            cursor: "pointer",
          }}
            className="revenueBar"
          />
        </div>
      ))}
    </div>
  );
}

// ── Page ──────────────────────────────────────────────────────
export default function DashboardPage() {
  const [stats,    setStats]    = useState<DashboardStats | null>(null);
  const [schedule, setSchedule] = useState<Appointment[]>([]);
  const [revenue,  setRevenue]  = useState<RevenuePoint[]>([]);
  const [period,   setPeriod]   = useState<"weekly" | "monthly" | "yearly">("monthly");
  const [loading,  setLoading]  = useState(true);
  const [error,    setError]    = useState("");

  // Load stats + today's schedule in parallel
  useEffect(() => {
    setLoading(true);
    Promise.all([getDashboardStats(), getTodaySchedule()])
      .then(([s, sc]) => { setStats(s); setSchedule(sc); })
      .catch(() => setError("Failed to load dashboard data."))
      .finally(() => setLoading(false));
  }, []);

  // Load revenue when period changes
  useEffect(() => {
    getRevenueOverview(period).then(setRevenue).catch(() => {});
  }, [period]);

  const statCards = stats ? [
    { label: "Total Patients",        value: stats.totalPatients.toLocaleString(),     icon: "👤", accent: "#7A9E7E" },
    { label: "Today's Appointments",  value: stats.todayAppointments.toLocaleString(), icon: "📅", accent: "#4A6E4E" },
    { label: "Total Revenue",         value: formatINR(stats.totalRevenue),            icon: "₹",  accent: "#3A6A9E" },
    { label: "Total Appointments",    value: stats.totalAppointments.toLocaleString(), icon: "🩺", accent: "#B07030" },
  ] : [];

  return (
    <div>
      {/* Header */}
      <div style={{ marginBottom: 32 }}>
        <h1 style={{ fontSize: 28, fontFamily: "Cormorant Garamond, serif", fontWeight: 400 }}>
          Dashboard
        </h1>
        <p style={{ fontSize: 13, color: "#8A8278", marginTop: 4 }}>
          Welcome back — here's what's happening today.
        </p>
      </div>

      {error && (
        <div style={{
          background: "#9E3A3A14", border: "1px solid #9E3A3A44",
          color: "#9E3A3A", padding: "14px 18px", fontSize: 13, marginBottom: 24,
        }}>
          {error}
        </div>
      )}

      {/* ── Stat cards ── */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16, marginBottom: 28 }}>
        {loading
          ? [1, 2, 3, 4].map(i => (
              <div key={i} style={{ background: "#fff", padding: "24px 28px", borderTop: "3px solid #E8E2D9" }}>
                <Skeleton h={12} w="60%" mb={12} />
                <Skeleton h={28} w="40%" />
              </div>
            ))
          : statCards.map(s => <StatCard key={s.label} {...s} />)
        }
      </div>

      {/* ── Revenue + Today's schedule side by side ── */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 24 }}>

        {/* Revenue chart */}
        <div style={{ background: "#fff", borderRadius: 2, padding: "24px 28px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
            <h2 style={{ fontSize: 16, fontFamily: "Cormorant Garamond, serif", fontWeight: 400 }}>
              Revenue
            </h2>
            <div style={{ display: "flex", gap: 4 }}>
              {(["weekly", "monthly", "yearly"] as const).map(p => (
                <button key={p} onClick={() => setPeriod(p)} style={{
                  padding: "4px 10px", fontSize: 11, letterSpacing: 0.5,
                  border: "1px solid #E8E2D9",
                  background: period === p ? "#1C2B3A" : "transparent",
                  color:      period === p ? "#fff"    : "#8A8278",
                  cursor: "pointer", textTransform: "capitalize",
                }}>
                  {p.charAt(0).toUpperCase() + p.slice(1)}
                </button>
              ))}
            </div>
          </div>

          {loading
            ? <Skeleton h={80} />
            : <>
                <p style={{ fontSize: 11, color: "#8A8278", marginBottom: 4 }}>
                  Total this period
                </p>
                <p style={{ fontFamily: "Cormorant Garamond, serif", fontSize: 32, fontWeight: 300, marginBottom: 12 }}>
                  {formatINR(revenue.reduce((s, r) => s + r.amount, 0))}
                </p>
                <RevenueChart data={revenue} />
              </>
          }
        </div>

        {/* Quick stats summary */}
        <div style={{ background: "#fff", borderRadius: 2, padding: "24px 28px" }}>
          <h2 style={{ fontSize: 16, fontFamily: "Cormorant Garamond, serif", fontWeight: 400, marginBottom: 20 }}>
            At a Glance
          </h2>
          {loading ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              {[1, 2, 3, 4].map(i => <Skeleton key={i} h={14} />)}
            </div>
          ) : stats ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 0 }}>
              {[
                { label: "Patients registered",   value: stats.totalPatients },
                { label: "Appointments total",     value: stats.totalAppointments },
                { label: "Appointments today",     value: stats.todayAppointments },
                { label: "Revenue collected (₹)",  value: stats.totalRevenue.toLocaleString("en-IN") },
              ].map(row => (
                <div key={row.label} style={{
                  display: "flex", justifyContent: "space-between",
                  padding: "14px 0", borderBottom: "1px solid #F0EBE3",
                }}>
                  <span style={{ fontSize: 13, color: "#8A8278" }}>{row.label}</span>
                  <span style={{ fontSize: 14, fontFamily: "Cormorant Garamond, serif" }}>
                    {typeof row.value === "number" ? row.value.toLocaleString() : row.value}
                  </span>
                </div>
              ))}
            </div>
          ) : null}
        </div>
      </div>

      {/* ── Today's schedule ── */}
      <div style={{ background: "#fff", borderRadius: 2, overflow: "hidden" }}>
        <div style={{
          padding: "20px 28px", borderBottom: "1px solid #E8E2D9",
          display: "flex", justifyContent: "space-between", alignItems: "center",
        }}>
          <div>
            <h2 style={{ fontSize: 18, fontFamily: "Cormorant Garamond, serif", fontWeight: 400 }}>
              Today's Appointments
            </h2>
            {!loading && (
              <p style={{ fontSize: 12, color: "#8A8278", marginTop: 2 }}>
                {schedule.length} appointment{schedule.length !== 1 ? "s" : ""} scheduled
              </p>
            )}
          </div>
          <Link href="/appointments" style={{
            fontSize: 12, color: "#7A9E7E", textDecoration: "none",
            letterSpacing: 0.5, borderBottom: "1px solid #7A9E7E", paddingBottom: 1,
          }}>
            View All →
          </Link>
        </div>

        {loading ? (
          <div style={{ padding: "24px 28px", display: "flex", flexDirection: "column", gap: 16 }}>
            {[1, 2, 3].map(i => <Skeleton key={i} h={20} />)}
          </div>
        ) : schedule.length === 0 ? (
          <div style={{ padding: "48px 28px", textAlign: "center" }}>
            <p style={{ fontSize: 15, color: "#8A8278" }}>No appointments scheduled for today.</p>
            <p style={{ fontSize: 13, color: "#B0A89E", marginTop: 8 }}>Enjoy the quiet — or check the full appointments list.</p>
          </div>
        ) : (
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ background: "#F8F5F0" }}>
                {["Time", "Patient", "Treatment", "Doctor", "Payment", "Status"].map(h => (
                  <th key={h} style={{
                    padding: "12px 20px", fontSize: 11, letterSpacing: 1,
                    textTransform: "uppercase", color: "#8A8278",
                    textAlign: "left", fontWeight: 400,
                  }}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {schedule.map(a => (
                <tr key={a.id} style={{ borderBottom: "1px solid #F0EBE3" }}>
                  <td style={{ padding: "14px 20px", fontSize: 13, fontWeight: 500 }}>
                    {a.time}
                  </td>
                  <td style={{ padding: "14px 20px" }}>
                    <p style={{ fontSize: 14 }}>{a.patientName}</p>
                    <p style={{ fontSize: 11, color: "#8A8278" }}>{a.patientPhone}</p>
                  </td>
                  <td style={{ padding: "14px 20px", fontSize: 13, color: "#8A8278" }}>
                    {a.treatment?.name}
                  </td>
                  <td style={{ padding: "14px 20px", fontSize: 13, color: "#8A8278" }}>
                    {a.doctor?.name}
                  </td>
                  <td style={{ padding: "14px 20px" }}>
                    <span style={{
                      fontSize: 11, padding: "3px 8px",
                      background: a.paymentMethod === "ONLINE" ? "#E8EDF0" : "#F0EBE8",
                      color:      a.paymentMethod === "ONLINE" ? "#30507A" : "#7A4A30",
                    }}>
                      {a.paymentMethod === "ONLINE" ? "Online" : "At Clinic"}
                    </span>
                  </td>
                  <td style={{ padding: "14px 20px" }}>
                    <span style={{
                      fontSize: 11, letterSpacing: 0.5, padding: "4px 10px",
                      background: (STATUS_COLOR[a.status] ?? "#888") + "18",
                      color:      STATUS_COLOR[a.status] ?? "#888",
                      textTransform: "uppercase",
                    }}>
                      {a.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* shimmer keyframe + hover */}
      <style>{`
        .revenueBar:hover { opacity: 1 !important; }
        @keyframes shimmer {
          0%   { background-position: 200% 0; }
          100% { background-position: -200% 0; }
        }
      `}</style>
    </div>
  );
}
