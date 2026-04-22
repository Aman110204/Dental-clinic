"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { getPlatformAnalytics, getAllClinics, PlatformAnalytics, Clinic } from "../../../lib/superApi";

function formatINR(n: number) {
  if (n >= 10000000) return `₹${(n / 10000000).toFixed(1)}Cr`;
  if (n >= 100000)   return `₹${(n / 100000).toFixed(1)}L`;
  if (n >= 1000)     return `₹${(n / 1000).toFixed(1)}K`;
  return `₹${n.toLocaleString("en-IN")}`;
}

function Skel({ h = 14, w = "100%" }: { h?: number; w?: string }) {
  return (
    <div style={{
      height: h, width: w, borderRadius: 2, marginBottom: 4,
      background: "linear-gradient(90deg,#E8E2D9 25%,#F0EBE3 50%,#E8E2D9 75%)",
      backgroundSize: "200% 100%", animation: "shimmer 1.4s infinite",
    }} />
  );
}

const STATUS_STYLE: Record<string, { bg: string; color: string }> = {
  ACTIVE:    { bg: "#4A6E4E18", color: "#4A6E4E" },
  INACTIVE:  { bg: "#B0703018", color: "#B07030" },
  SUSPENDED: { bg: "#9E3A3A18", color: "#9E3A3A" },
};

export default function SuperDashboardPage() {
  const [analytics, setAnalytics] = useState<PlatformAnalytics | null>(null);
  const [clinics,   setClinics]   = useState<Clinic[]>([]);
  const [loading,   setLoading]   = useState(true);

  useEffect(() => {
    Promise.all([getPlatformAnalytics(), getAllClinics()])
      .then(([a, c]) => { setAnalytics(a); setClinics(c); })
      .finally(() => setLoading(false));
  }, []);

  const revenueMax = analytics
    ? Math.max(...(analytics.revenueByMonth.map(r => r.amount)), 1)
    : 1;

  return (
    <div>
      <div style={{ marginBottom: 32 }}>
        <h1 style={{ fontSize: 28, fontFamily: "Cormorant Garamond, serif", fontWeight: 400 }}>Platform Overview</h1>
        <p style={{ fontSize: 13, color: "#8A8278", marginTop: 4 }}>All clinics · all time</p>
      </div>

      {/* KPI cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16, marginBottom: 24 }}>
        {loading ? [1,2,3,4].map(i => (
          <div key={i} style={{ background: "#fff", padding: "24px 28px", borderTop: "3px solid #E8E2D9" }}>
            <Skel h={11} w="60%" /><Skel h={26} w="45%" />
          </div>
        )) : [
          { label: "Total Clinics",       value: analytics!.totalClinics.toLocaleString(),       accent: "#C9A84C" },
          { label: "Total Appointments",  value: analytics!.totalAppointments.toLocaleString(),  accent: "#4A6E4E" },
          { label: "Total Patients",      value: analytics!.totalPatients.toLocaleString(),      accent: "#3A6A9E" },
          { label: "Platform Revenue",    value: formatINR(analytics!.totalRevenue),             accent: "#854F0B" },
        ].map(c => (
          <div key={c.label} style={{ background: "#fff", padding: "24px 28px", borderTop: `3px solid ${c.accent}` }}>
            <p style={{ fontSize: 12, color: "#8A8278", letterSpacing: 0.5, marginBottom: 8 }}>{c.label}</p>
            <p style={{ fontSize: 26, fontFamily: "Cormorant Garamond, serif", fontWeight: 300 }}>{c.value}</p>
          </div>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 16 }}>

        {/* Revenue by month sparkline */}
        <div style={{ background: "#fff", padding: "24px 28px" }}>
          <h2 style={{ fontFamily: "Cormorant Garamond, serif", fontSize: 18, fontWeight: 400, marginBottom: 20 }}>
            Platform Revenue (6 months)
          </h2>
          {loading ? <Skel h={80} /> : analytics!.revenueByMonth.length === 0 ? (
            <p style={{ fontSize: 13, color: "#8A8278" }}>No revenue data yet.</p>
          ) : (
            <>
              <div style={{ display: "flex", alignItems: "flex-end", gap: 6, height: 80 }}>
                {analytics!.revenueByMonth.map((r, i) => (
                  <div key={i} title={`${r.month}: ${formatINR(r.amount)}`}
                    style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "flex-end" }}>
                    <div style={{
                      height: `${Math.max((r.amount / revenueMax) * 76, 2)}px`,
                      background: "#C9A84C", borderRadius: "1px 1px 0 0", opacity: 0.85,
                    }} />
                  </div>
                ))}
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", marginTop: 6, fontSize: 11, color: "#B0A89E" }}>
                <span>{analytics!.revenueByMonth[0]?.month}</span>
                <span>{analytics!.revenueByMonth[analytics!.revenueByMonth.length - 1]?.month}</span>
              </div>
            </>
          )}
        </div>

        {/* Top clinics */}
        <div style={{ background: "#fff", padding: "24px 28px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
            <h2 style={{ fontFamily: "Cormorant Garamond, serif", fontSize: 18, fontWeight: 400 }}>Top Clinics</h2>
            <Link href="/clinics" style={{ fontSize: 12, color: "#C9A84C", textDecoration: "none" }}>View All →</Link>
          </div>
          {loading ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {[1,2,3].map(i => <Skel key={i} h={20} />)}
            </div>
          ) : analytics!.topClinics.length === 0 ? (
            <p style={{ fontSize: 13, color: "#8A8278" }}>No appointment data yet.</p>
          ) : (
            <div>
              {analytics!.topClinics.map((c, i) => {
                const max = analytics!.topClinics[0]?.count ?? 1;
                return (
                  <div key={i} style={{ marginBottom: 14 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5, fontSize: 13 }}>
                      <Link href={`/clinics/${c.clinicId}`} style={{ color: "#1C1C1C", textDecoration: "none" }}>
                        {c.name}
                      </Link>
                      <span style={{ color: "#8A8278" }}>{c.count} appts</span>
                    </div>
                    <div style={{ height: 6, background: "#F0EBE3" }}>
                      <div style={{ height: "100%", width: `${(c.count / max) * 100}%`, background: "#C9A84C" }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Recent clinics */}
      <div style={{ background: "#fff" }}>
        <div style={{ padding: "20px 28px", borderBottom: "1px solid #E8E2D9", display: "flex", justifyContent: "space-between" }}>
          <h2 style={{ fontFamily: "Cormorant Garamond, serif", fontSize: 18, fontWeight: 400 }}>Recently Joined Clinics</h2>
          <Link href="/clinics" style={{ fontSize: 12, color: "#C9A84C", textDecoration: "none" }}>Manage All →</Link>
        </div>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ background: "#F8F5F0" }}>
              {["Clinic", "Email", "Status", "Joined"].map(h => (
                <th key={h} style={{ padding: "12px 24px", fontSize: 11, letterSpacing: 1, textTransform: "uppercase", color: "#8A8278", textAlign: "left", fontWeight: 400 }}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? [1,2,3].map(i => (
              <tr key={i} style={{ borderBottom: "1px solid #F0EBE3" }}>
                {[160,180,80,100].map((w,j) => (
                  <td key={j} style={{ padding: "14px 24px" }}><Skel w={w} /></td>
                ))}
              </tr>
            )) : clinics.slice(0, 5).map(c => {
              const s = STATUS_STYLE[c.status] ?? { bg: "#eee", color: "#888" };
              return (
                <tr key={c.id} style={{ borderBottom: "1px solid #F0EBE3" }}>
                  <td style={{ padding: "14px 24px" }}>
                    <Link href={`/clinics/${c.id}`} style={{ fontSize: 14, color: "#1C1C1C", textDecoration: "none" }}>
                      {c.name}
                    </Link>
                  </td>
                  <td style={{ padding: "14px 24px", fontSize: 13, color: "#8A8278" }}>{c.email}</td>
                  <td style={{ padding: "14px 24px" }}>
                    <span style={{ fontSize: 11, padding: "3px 8px", background: s.bg, color: s.color }}>
                      {c.status}
                    </span>
                  </td>
                  <td style={{ padding: "14px 24px", fontSize: 13, color: "#8A8278" }}>
                    {new Date(c.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <style>{`@keyframes shimmer{0%{background-position:200% 0}100%{background-position:-200% 0}}`}</style>
    </div>
  );
}
