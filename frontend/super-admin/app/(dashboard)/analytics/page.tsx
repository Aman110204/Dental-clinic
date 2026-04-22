"use client";
import { useState, useEffect } from "react";
import { getPlatformAnalytics, PlatformAnalytics } from "../../../lib/superApi";

function formatINR(n: number) {
  if (n >= 10000000) return `₹${(n / 10000000).toFixed(1)}Cr`;
  if (n >= 100000)   return `₹${(n / 100000).toFixed(1)}L`;
  if (n >= 1000)     return `₹${(n / 1000).toFixed(1)}K`;
  return `₹${n.toLocaleString("en-IN")}`;
}

function Skel({ h = 14, w = "100%", mb = 0 }: { h?: number; w?: string; mb?: number }) {
  return (
    <div style={{
      height: h, width: w, borderRadius: 2, marginBottom: mb,
      background: "linear-gradient(90deg,#E8E2D9 25%,#F0EBE3 50%,#E8E2D9 75%)",
      backgroundSize: "200% 100%", animation: "shimmer 1.4s infinite",
    }} />
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div style={{ background: "#fff", padding: "24px 28px", marginBottom: 16 }}>
      <h2 style={{ fontFamily: "Cormorant Garamond, serif", fontSize: 18, fontWeight: 400, marginBottom: 20 }}>
        {title}
      </h2>
      {children}
    </div>
  );
}

export default function SuperAnalyticsPage() {
  const [data,    setData]    = useState<PlatformAnalytics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getPlatformAnalytics().then(setData).finally(() => setLoading(false));
  }, []);

  const revenueMax = data ? Math.max(...data.revenueByMonth.map(r => r.amount), 1) : 1;
  const topMax     = data ? Math.max(...data.topClinics.map(c => c.count), 1)       : 1;

  return (
    <div>
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 28, fontFamily: "Cormorant Garamond, serif", fontWeight: 400 }}>Platform Analytics</h1>
        <p style={{ fontSize: 13, color: "#8A8278", marginTop: 4 }}>Aggregated across all clinics · all time</p>
      </div>

      {/* KPI row */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16, marginBottom: 24 }}>
        {loading ? [1,2,3,4].map(i => (
          <div key={i} style={{ background: "#fff", padding: "20px 24px", borderTop: "3px solid #E8E2D9" }}>
            <Skel h={11} w="60%" mb={10} /><Skel h={24} w="40%" />
          </div>
        )) : [
          { label: "Total Clinics",         value: data!.totalClinics.toLocaleString(),      accent: "#C9A84C" },
          { label: "Clinics joined (month)", value: `+${data!.clinicsThisMonth}`,            accent: "#4A6E4E" },
          { label: "Total Appointments",     value: data!.totalAppointments.toLocaleString(), accent: "#3A6A9E" },
          { label: "Total Patients",         value: data!.totalPatients.toLocaleString(),     accent: "#854F0B" },
        ].map(c => (
          <div key={c.label} style={{ background: "#fff", padding: "20px 24px", borderTop: `3px solid ${c.accent}` }}>
            <p style={{ fontSize: 12, color: "#8A8278", letterSpacing: 0.5, marginBottom: 8 }}>{c.label}</p>
            <p style={{ fontSize: 26, fontFamily: "Cormorant Garamond, serif", fontWeight: 300 }}>{c.value}</p>
          </div>
        ))}
      </div>

      {/* Revenue card */}
      <div style={{ background: "#fff", padding: "24px 28px", marginBottom: 16, borderTop: "3px solid #854F0B" }}>
        <p style={{ fontSize: 12, color: "#8A8278", letterSpacing: 0.5, marginBottom: 6 }}>Total Platform Revenue</p>
        <p style={{ fontSize: 40, fontFamily: "Cormorant Garamond, serif", fontWeight: 300 }}>
          {loading ? <Skel h={36} w={160} /> : formatINR(data!.totalRevenue)}
        </p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>

        {/* Revenue trend */}
        <Section title="Revenue by Month (Last 6 Months)">
          {loading ? <Skel h={80} /> : !data?.revenueByMonth.length ? (
            <p style={{ fontSize: 13, color: "#8A8278" }}>No revenue data yet.</p>
          ) : (
            <>
              <div style={{ display: "flex", alignItems: "flex-end", gap: 8, height: 80 }}>
                {data.revenueByMonth.map((r, i) => (
                  <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "flex-end" }}
                    title={`${r.month}: ${formatINR(r.amount)}`}>
                    <div style={{
                      height: `${Math.max((r.amount / revenueMax) * 76, 2)}px`,
                      background: "#C9A84C", borderRadius: "1px 1px 0 0", opacity: 0.85,
                    }} />
                  </div>
                ))}
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", marginTop: 8, fontSize: 11, color: "#B0A89E" }}>
                {data.revenueByMonth.map(r => (
                  <span key={r.month} style={{ flex: 1, textAlign: "center" }}>
                    {r.month.slice(5)}
                  </span>
                ))}
              </div>
            </>
          )}
        </Section>

        {/* Top clinics */}
        <Section title="Top Clinics by Appointments">
          {loading ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {[1,2,3,4,5].map(i => <Skel key={i} h={20} />)}
            </div>
          ) : !data?.topClinics.length ? (
            <p style={{ fontSize: 13, color: "#8A8278" }}>No appointment data yet.</p>
          ) : data.topClinics.map((c, i) => (
            <div key={i} style={{ marginBottom: 14 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5, fontSize: 13 }}>
                <span>{c.name}</span>
                <span style={{ color: "#8A8278" }}>{c.count} appointments</span>
              </div>
              <div style={{ height: 8, background: "#F0EBE3" }}>
                <div style={{ height: "100%", width: `${(c.count / topMax) * 100}%`, background: "#C9A84C" }} />
              </div>
            </div>
          ))}
        </Section>
      </div>
      <style>{`@keyframes shimmer{0%{background-position:200% 0}100%{background-position:-200% 0}}`}</style>
    </div>
  );
}
