"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { getAllClinics, updateClinicStatus, Clinic, ClinicStatus } from "../../../lib/superApi";

function Skel({ h = 14, w = "100%" }: { h?: number; w?: string }) {
  return (
    <div style={{
      height: h, width: w, borderRadius: 2,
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

export default function ClinicsPage() {
  const [clinics,  setClinics]  = useState<Clinic[]>([]);
  const [loading,  setLoading]  = useState(true);
  const [error,    setError]    = useState("");
  const [search,   setSearch]   = useState("");
  const [updating, setUpdating] = useState<string | null>(null);

  useEffect(() => {
    getAllClinics()
      .then(setClinics)
      .catch(() => setError("Failed to load clinics."))
      .finally(() => setLoading(false));
  }, []);

  const handleStatus = async (id: string, status: ClinicStatus) => {
    setUpdating(id);
    try {
      const updated = await updateClinicStatus(id, status);
      setClinics(prev => prev.map(c => c.id === id ? { ...c, status: updated.status } : c));
    } catch { setError("Failed to update status."); }
    finally  { setUpdating(null); }
  };

  const filtered = clinics.filter(c =>
    !search ||
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <div style={{ marginBottom: 28, display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <h1 style={{ fontSize: 28, fontFamily: "Cormorant Garamond, serif", fontWeight: 400 }}>Clinics</h1>
          <p style={{ fontSize: 13, color: "#8A8278", marginTop: 4 }}>
            {loading ? "Loading…" : `${filtered.length} clinic${filtered.length !== 1 ? "s" : ""}`}
          </p>
        </div>
      </div>

      {error && (
        <div style={{ background: "#9E3A3A14", border: "1px solid #9E3A3A44", color: "#9E3A3A", padding: "14px 18px", fontSize: 13, marginBottom: 20 }}>
          {error}
        </div>
      )}

      {/* Search */}
      <div style={{ background: "#fff", padding: "16px 24px", marginBottom: 0, borderBottom: "1px solid #E8E2D9" }}>
        <input
          placeholder="Search by clinic name or email…"
          value={search} onChange={e => setSearch(e.target.value)}
          style={{ padding: "9px 14px", fontSize: 13, border: "1px solid #E8E2D9", outline: "none", fontFamily: "DM Sans, sans-serif", width: "100%", maxWidth: 380 }}
        />
      </div>

      <div style={{ background: "#fff", overflow: "hidden" }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ background: "#F8F5F0" }}>
              {["Clinic", "Email", "Phone", "Status", "Joined", "Actions"].map(h => (
                <th key={h} style={{ padding: "12px 24px", fontSize: 11, letterSpacing: 1, textTransform: "uppercase", color: "#8A8278", textAlign: "left", fontWeight: 400 }}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? [1,2,3,4].map(i => (
              <tr key={i} style={{ borderBottom: "1px solid #F0EBE3" }}>
                {[160,180,110,80,100,100].map((w,j) => (
                  <td key={j} style={{ padding: "16px 24px" }}><Skel w={w} /></td>
                ))}
              </tr>
            )) : filtered.length === 0 ? (
              <tr><td colSpan={6} style={{ padding: "48px", textAlign: "center", color: "#8A8278", fontSize: 14 }}>
                No clinics found.
              </td></tr>
            ) : filtered.map(c => {
              const s = STATUS_STYLE[c.status] ?? { bg: "#eee", color: "#888" };
              return (
                <tr key={c.id} style={{ borderBottom: "1px solid #F0EBE3" }}>
                  <td style={{ padding: "14px 24px" }}>
                    <Link href={`/clinics/${c.id}`} style={{ fontSize: 14, color: "#1C1C1C", textDecoration: "none", fontWeight: 400 }}>
                      {c.name}
                    </Link>
                  </td>
                  <td style={{ padding: "14px 24px", fontSize: 13, color: "#8A8278" }}>{c.email}</td>
                  <td style={{ padding: "14px 24px", fontSize: 13, color: "#8A8278" }}>{c.phone}</td>
                  <td style={{ padding: "14px 24px" }}>
                    <select value={c.status} disabled={updating === c.id}
                      onChange={e => handleStatus(c.id, e.target.value as ClinicStatus)}
                      style={{
                        fontSize: 11, padding: "4px 8px",
                        border: "1px solid #E8E2D9", background: s.bg, color: s.color,
                        cursor: updating === c.id ? "not-allowed" : "pointer",
                        outline: "none", fontFamily: "DM Sans, sans-serif",
                        opacity: updating === c.id ? 0.5 : 1,
                      }}>
                      <option value="ACTIVE">ACTIVE</option>
                      <option value="INACTIVE">INACTIVE</option>
                      <option value="SUSPENDED">SUSPENDED</option>
                    </select>
                  </td>
                  <td style={{ padding: "14px 24px", fontSize: 13, color: "#8A8278", whiteSpace: "nowrap" }}>
                    {new Date(c.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                  </td>
                  <td style={{ padding: "14px 24px" }}>
                    <Link href={`/clinics/${c.id}`} style={{
                      fontSize: 12, padding: "6px 14px",
                      border: "1px solid #E8E2D9", color: "#1C1C1C",
                      textDecoration: "none", display: "inline-block",
                    }}>
                      View →
                    </Link>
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
