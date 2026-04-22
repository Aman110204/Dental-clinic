"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { getClinicById, getClinicStats, updateClinicStatus, Clinic, ClinicStats, ClinicStatus } from "../../../../lib/superApi";

function formatINR(n: number) {
  if (n >= 100000) return `₹${(n / 100000).toFixed(1)}L`;
  if (n >= 1000)   return `₹${(n / 1000).toFixed(1)}K`;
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

const STATUS_COLOR: Record<string, string> = {
  CONFIRMED: "#4A6E4E", PENDING: "#B07030",
  COMPLETED: "#3A6A9E", CANCELLED: "#9E3A3A",
};
const CLINIC_STATUS_STYLE: Record<string, { bg: string; color: string }> = {
  ACTIVE:    { bg: "#4A6E4E18", color: "#4A6E4E" },
  INACTIVE:  { bg: "#B0703018", color: "#B07030" },
  SUSPENDED: { bg: "#9E3A3A18", color: "#9E3A3A" },
};

export default function ClinicDetailPage({ params }: { params: { id: string } }) {
  const [clinic,   setClinic]   = useState<Clinic | null>(null);
  const [stats,    setStats]    = useState<ClinicStats | null>(null);
  const [loading,  setLoading]  = useState(true);
  const [error,    setError]    = useState("");
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    Promise.all([getClinicById(params.id), getClinicStats(params.id)])
      .then(([c, s]) => { setClinic(c); setStats(s); })
      .catch(() => setError("Failed to load clinic."))
      .finally(() => setLoading(false));
  }, [params.id]);

  const handleStatus = async (status: ClinicStatus) => {
    if (!clinic) return;
    setUpdating(true);
    try {
      const updated = await updateClinicStatus(clinic.id, status);
      setClinic(prev => prev ? { ...prev, status: updated.status } : prev);
    } catch { setError("Failed to update status."); }
    finally  { setUpdating(false); }
  };

  if (loading) return (
    <div>
      <Skel h={28} w={200} mb={8} />
      <Skel h={13} w={300} mb={32} />
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 16, marginBottom: 24 }}>
        {[1,2,3,4].map(i => (
          <div key={i} style={{ background: "#fff", padding: "20px", borderTop: "3px solid #E8E2D9" }}>
            <Skel h={11} w="60%" mb={10} /><Skel h={24} w="40%" />
          </div>
        ))}
      </div>
      <style>{`@keyframes shimmer{0%{background-position:200% 0}100%{background-position:-200% 0}}`}</style>
    </div>
  );

  if (error || !clinic) return (
    <div>
      <p style={{ color: "#9E3A3A", marginBottom: 16 }}>{error || "Clinic not found."}</p>
      <Link href="/clinics" style={{ fontSize: 13, color: "#8A8278" }}>← Back to Clinics</Link>
    </div>
  );

  const cs = CLINIC_STATUS_STYLE[clinic.status] ?? { bg: "#eee", color: "#888" };

  return (
    <div>
      {/* Breadcrumb */}
      <p style={{ fontSize: 13, color: "#8A8278", marginBottom: 20 }}>
        <Link href="/clinics" style={{ color: "#8A8278", textDecoration: "none" }}>Clinics</Link>
        {" / "}{clinic.name}
      </p>

      {/* Header */}
      <div style={{ marginBottom: 28, display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 16 }}>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 6 }}>
            <h1 style={{ fontSize: 28, fontFamily: "Cormorant Garamond, serif", fontWeight: 400 }}>{clinic.name}</h1>
            <span style={{ fontSize: 11, padding: "3px 10px", background: cs.bg, color: cs.color }}>
              {clinic.status}
            </span>
          </div>
          <p style={{ fontSize: 13, color: "#8A8278" }}>{clinic.email} · {clinic.phone}</p>
          {clinic.address && <p style={{ fontSize: 13, color: "#8A8278" }}>{clinic.address}</p>}
          <p style={{ fontSize: 12, color: "#B0A89E", marginTop: 4 }}>
            Joined {new Date(clinic.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}
          </p>
        </div>

        {/* Status control */}
        <div style={{ display: "flex", gap: 8 }}>
          {(["ACTIVE","INACTIVE","SUSPENDED"] as ClinicStatus[])
            .filter(s => s !== clinic.status)
            .map(s => (
              <button key={s} onClick={() => handleStatus(s)} disabled={updating}
                style={{
                  padding: "8px 16px", fontSize: 12, letterSpacing: 0.5,
                  border: "1px solid #E8E2D9", background: "transparent",
                  cursor: updating ? "not-allowed" : "pointer",
                  color: s === "SUSPENDED" ? "#9E3A3A" : s === "INACTIVE" ? "#B07030" : "#4A6E4E",
                  opacity: updating ? 0.5 : 1,
                }}>
                Set {s}
              </button>
            ))
          }
        </div>
      </div>

      {/* Stat cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(5,1fr)", gap: 14, marginBottom: 24 }}>
        {[
          { label: "Total Patients",      value: stats?.totalPatients.toLocaleString()     ?? "—", accent: "#3A6A9E" },
          { label: "Total Appointments",  value: stats?.totalAppointments.toLocaleString() ?? "—", accent: "#4A6E4E" },
          { label: "Revenue Collected",   value: stats ? formatINR(stats.totalRevenue)     : "—",  accent: "#854F0B" },
          { label: "Active Doctors",      value: stats?.activeDoctors.toLocaleString()     ?? "—", accent: "#7A9E7E" },
          { label: "Active Treatments",   value: stats?.activeTreatments.toLocaleString()  ?? "—", accent: "#B07030" },
        ].map(card => (
          <div key={card.label} style={{ background: "#fff", padding: "18px 20px", borderTop: `3px solid ${card.accent}` }}>
            <p style={{ fontSize: 11, color: "#8A8278", letterSpacing: 0.4, marginBottom: 8 }}>{card.label}</p>
            <p style={{ fontSize: 22, fontFamily: "Cormorant Garamond, serif", fontWeight: 300 }}>{card.value}</p>
          </div>
        ))}
      </div>

      {/* Recent appointments */}
      <div style={{ background: "#fff" }}>
        <div style={{ padding: "20px 28px", borderBottom: "1px solid #E8E2D9" }}>
          <h2 style={{ fontFamily: "Cormorant Garamond, serif", fontSize: 18, fontWeight: 400 }}>Recent Appointments</h2>
        </div>
        {!stats?.recentAppointments.length ? (
          <p style={{ padding: "32px 28px", fontSize: 14, color: "#8A8278" }}>No appointments yet.</p>
        ) : (
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ background: "#F8F5F0" }}>
                {["Patient","Treatment","Date","Time","Status"].map(h => (
                  <th key={h} style={{ padding: "12px 24px", fontSize: 11, letterSpacing: 1, textTransform: "uppercase", color: "#8A8278", textAlign: "left", fontWeight: 400 }}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {stats.recentAppointments.map(a => (
                <tr key={a.id} style={{ borderBottom: "1px solid #F0EBE3" }}>
                  <td style={{ padding: "14px 24px", fontSize: 14 }}>{a.patientName}</td>
                  <td style={{ padding: "14px 24px", fontSize: 13, color: "#8A8278" }}>{a.treatment.name}</td>
                  <td style={{ padding: "14px 24px", fontSize: 13, color: "#8A8278" }}>
                    {new Date(a.date).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
                  </td>
                  <td style={{ padding: "14px 24px", fontSize: 13 }}>{a.time}</td>
                  <td style={{ padding: "14px 24px" }}>
                    <span style={{
                      fontSize: 11, padding: "3px 8px",
                      background: (STATUS_COLOR[a.status] ?? "#888") + "18",
                      color: STATUS_COLOR[a.status] ?? "#888",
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
      <style>{`@keyframes shimmer{0%{background-position:200% 0}100%{background-position:-200% 0}}`}</style>
    </div>
  );
}
