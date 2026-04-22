"use client";
import { useState, useEffect, useCallback } from "react";
import {
  getPatients, getPatientHistory, deletePatient,
  Patient, Appointment,
} from "lib/adminApi";

// ── Helpers ───────────────────────────────────────────────────
function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-IN", {
    day: "2-digit", month: "short", year: "numeric",
  });
}
function formatINR(n: number) { return `₹${n.toLocaleString("en-IN")}`; }

const STATUS_COLOR: Record<string, string> = {
  CONFIRMED: "#4A6E4E", PENDING: "#B07030",
  COMPLETED: "#3A6A9E", CANCELLED: "#9E3A3A",
};

// ── Shared styles ─────────────────────────────────────────────
const th: React.CSSProperties = {
  padding: "12px 20px", fontSize: 11, letterSpacing: 1,
  textTransform: "uppercase", color: "#8A8278",
  textAlign: "left", fontWeight: 400, whiteSpace: "nowrap",
};
const td: React.CSSProperties = { padding: "14px 20px", fontSize: 14 };

// ── Skeleton ──────────────────────────────────────────────────
function Skeleton({ h = 14, w = "100%" }: { h?: number; w?: string }) {
  return (
    <div style={{
      height: h, width: w, borderRadius: 2,
      background: "linear-gradient(90deg,#E8E2D9 25%,#F0EBE3 50%,#E8E2D9 75%)",
      backgroundSize: "200% 100%", animation: "shimmer 1.4s infinite",
    }} />
  );
}

// ── History drawer ────────────────────────────────────────────
function HistoryDrawer({
  patient, onClose,
}: { patient: Patient; onClose: () => void }) {
  const [history, setHistory]   = useState<Appointment[]>([]);
  const [loading, setLoading]   = useState(true);

  useEffect(() => {
    setLoading(true);
    getPatientHistory(patient.id)
      .then(setHistory)
      .finally(() => setLoading(false));
  }, [patient.id]);

  return (
    <>
      {/* Backdrop */}
      <div
        onClick={onClose}
        style={{
          position: "fixed", inset: 0, zIndex: 100,
          background: "rgba(0,0,0,0.35)",
        }}
      />

      {/* Drawer */}
      <div style={{
        position: "fixed", top: 0, right: 0, bottom: 0, zIndex: 101,
        width: "min(480px, 95vw)", background: "#fff",
        display: "flex", flexDirection: "column",
        boxShadow: "-4px 0 32px rgba(0,0,0,0.12)",
      }}>
        {/* Header */}
        <div style={{
          padding: "28px 28px 20px",
          borderBottom: "1px solid #E8E2D9",
          display: "flex", justifyContent: "space-between", alignItems: "flex-start",
        }}>
          <div>
            <h2 style={{ fontFamily: "Cormorant Garamond, serif", fontSize: 22, fontWeight: 400, marginBottom: 4 }}>
              {patient.name}
            </h2>
            <p style={{ fontSize: 13, color: "#8A8278" }}>{patient.phone}</p>
            {patient.email && <p style={{ fontSize: 13, color: "#8A8278" }}>{patient.email}</p>}
          </div>
          <button
            onClick={onClose}
            style={{
              background: "none", border: "1px solid #E8E2D9",
              width: 32, height: 32, cursor: "pointer",
              fontSize: 16, color: "#8A8278", flexShrink: 0,
            }}
          >
            ✕
          </button>
        </div>

        {/* Patient meta */}
        <div style={{
          padding: "16px 28px", background: "#F8F5F0",
          display: "flex", gap: 24, flexWrap: "wrap",
          borderBottom: "1px solid #E8E2D9",
        }}>
          {[
            { label: "Gender",  value: patient.gender  ?? "—" },
            { label: "Age",     value: patient.age ? `${patient.age} yrs` : "—" },
            { label: "Since",   value: formatDate(patient.createdAt) },
          ].map(r => (
            <div key={r.label}>
              <p style={{ fontSize: 10, letterSpacing: 1.5, textTransform: "uppercase", color: "#8A8278", marginBottom: 4 }}>
                {r.label}
              </p>
              <p style={{ fontSize: 14 }}>{r.value}</p>
            </div>
          ))}
        </div>

        {/* Medical history */}
        {patient.medicalHistory && (
          <div style={{ padding: "16px 28px", borderBottom: "1px solid #E8E2D9" }}>
            <p style={{ fontSize: 10, letterSpacing: 1.5, textTransform: "uppercase", color: "#8A8278", marginBottom: 6 }}>
              Medical History
            </p>
            <p style={{ fontSize: 13, color: "#5A5248", lineHeight: 1.6 }}>{patient.medicalHistory}</p>
          </div>
        )}

        {/* Appointment history */}
        <div style={{ flex: 1, overflowY: "auto", padding: "20px 28px" }}>
          <p style={{ fontSize: 11, letterSpacing: 2, textTransform: "uppercase", color: "#8A8278", marginBottom: 16 }}>
            Appointment History ({history.length})
          </p>

          {loading ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {[1, 2, 3].map(i => (
                <div key={i} style={{ padding: "16px", background: "#F8F5F0" }}>
                  <Skeleton h={12} w="60%" />
                  <div style={{ marginTop: 8 }}><Skeleton h={10} w="40%" /></div>
                </div>
              ))}
            </div>
          ) : history.length === 0 ? (
            <p style={{ fontSize: 14, color: "#8A8278", textAlign: "center", padding: "32px 0" }}>
              No appointment history yet.
            </p>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {history.map(a => (
                <div key={a.id} style={{
                  padding: "16px 18px",
                  border: "1px solid #E8E2D9",
                  background: "#fff",
                }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 8 }}>
                    <div>
                      <p style={{ fontSize: 14, fontWeight: 400, marginBottom: 2 }}>
                        {a.treatment?.name ?? "Treatment"}
                      </p>
                      <p style={{ fontSize: 12, color: "#8A8278" }}>
                        {a.doctor?.name ?? "Doctor"} · {formatDate(a.date)} at {a.time}
                      </p>
                    </div>
                    <span style={{
                      fontSize: 10, letterSpacing: 0.5, padding: "3px 8px",
                      background: (STATUS_COLOR[a.status] ?? "#888") + "18",
                      color: STATUS_COLOR[a.status] ?? "#888",
                      textTransform: "uppercase", flexShrink: 0, marginLeft: 8,
                    }}>
                      {a.status}
                    </span>
                  </div>
                  {a.treatment?.price && (
                    <p style={{ fontSize: 12, color: "#8A8278" }}>
                      {formatINR(a.treatment.price)} · {a.paymentMethod === "ONLINE" ? "Paid online" : "Pay at clinic"}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}

// ── Page ──────────────────────────────────────────────────────
export default function PatientsPage() {
  const [patients,  setPatients]  = useState<Patient[]>([]);
  const [loading,   setLoading]   = useState(true);
  const [error,     setError]     = useState("");
  const [search,    setSearch]    = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [selected,  setSelected]  = useState<Patient | null>(null);
  const [toDelete,  setToDelete]  = useState<Patient | null>(null);
  const [deleting,  setDeleting]  = useState(false);

  // Debounce search — avoid hitting API on every keystroke
  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search), 350);
    return () => clearTimeout(t);
  }, [search]);

  const load = useCallback(() => {
    setLoading(true);
    setError("");
    getPatients(debouncedSearch || undefined)
      .then(setPatients)
      .catch(() => setError("Failed to load patients."))
      .finally(() => setLoading(false));
  }, [debouncedSearch]);

  useEffect(() => { load(); }, [load]);

  const handleDelete = async () => {
    if (!toDelete) return;
    setDeleting(true);
    try {
      await deletePatient(toDelete.id);
      setPatients(prev => prev.filter(p => p.id !== toDelete.id));
      if (selected?.id === toDelete.id) setSelected(null);
      setToDelete(null);
    } catch {
      setError("Failed to delete patient.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div>
      {/* Header */}
      <div style={{ marginBottom: 28, display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <h1 style={{ fontSize: 28, fontFamily: "Cormorant Garamond, serif", fontWeight: 400 }}>Patients</h1>
          <p style={{ fontSize: 13, color: "#8A8278", marginTop: 4 }}>
            {loading ? "Loading…" : `${patients.length} patient${patients.length !== 1 ? "s" : ""}`}
          </p>
        </div>
      </div>

      {error && (
        <div style={{
          background: "#9E3A3A14", border: "1px solid #9E3A3A44",
          color: "#9E3A3A", padding: "14px 18px", fontSize: 13, marginBottom: 20,
        }}>
          {error}
        </div>
      )}

      {/* Search */}
      <div style={{ background: "#fff", padding: "16px 24px", marginBottom: 16, borderBottom: "1px solid #E8E2D9" }}>
        <input
          placeholder="Search by name, phone or email…"
          value={search}
          onChange={e => setSearch(e.target.value)}
          style={{
            width: "100%", maxWidth: 400, padding: "9px 14px",
            border: "1px solid #E8E2D9", outline: "none",
            fontSize: 13, fontFamily: "DM Sans, sans-serif",
          }}
        />
      </div>

      {/* Table */}
      <div style={{ background: "#fff", borderRadius: 2, overflow: "hidden" }}>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 700 }}>
            <thead>
              <tr style={{ background: "#F8F5F0" }}>
                {["Name", "Phone", "Email", "Gender", "Age", "Registered", "Actions"].map(h => (
                  <th key={h} style={th}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading
                ? [1, 2, 3, 4, 5].map(i => (
                    <tr key={i} style={{ borderBottom: "1px solid #F0EBE3" }}>
                      {[200, 100, 160, 60, 40, 100, 80].map((w, j) => (
                        <td key={j} style={{ padding: "16px 20px" }}><Skeleton w={w} /></td>
                      ))}
                    </tr>
                  ))
                : patients.length === 0
                  ? (
                    <tr>
                      <td colSpan={7} style={{ padding: "48px 20px", textAlign: "center", color: "#8A8278", fontSize: 14 }}>
                        {debouncedSearch ? `No patients matching "${debouncedSearch}".` : "No patients registered yet."}
                      </td>
                    </tr>
                  )
                  : patients.map(p => (
                    <tr
                      key={p.id}
                      style={{
                        borderBottom: "1px solid #F0EBE3",
                        background: selected?.id === p.id ? "#F8F5F0" : "#fff",
                        cursor: "pointer",
                      }}
                      onClick={() => setSelected(p)}
                    >
                      <td style={{ ...td, fontWeight: 400 }}>
                        <span style={{ color: "#4A6E4E", textDecoration: "underline", textDecorationColor: "#4A6E4E88" }}>
                          {p.name}
                        </span>
                      </td>
                      <td style={{ ...td, color: "#8A8278" }}>{p.phone}</td>
                      <td style={{ ...td, color: "#8A8278" }}>{p.email ?? "—"}</td>
                      <td style={{ ...td, color: "#8A8278" }}>{p.gender ?? "—"}</td>
                      <td style={{ ...td, color: "#8A8278" }}>{p.age ?? "—"}</td>
                      <td style={{ ...td, color: "#8A8278", whiteSpace: "nowrap" }}>
                        {formatDate(p.createdAt)}
                      </td>
                      <td style={td} onClick={e => e.stopPropagation()}>
                        <button
                          onClick={() => setToDelete(p)}
                          style={{
                            padding: "5px 12px", fontSize: 11,
                            border: "1px solid #E8E2D9", background: "transparent",
                            color: "#9E3A3A", cursor: "pointer",
                          }}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))
              }
            </tbody>
          </table>
        </div>
      </div>

      {/* History drawer */}
      {selected && (
        <HistoryDrawer patient={selected} onClose={() => setSelected(null)} />
      )}

      {/* Delete confirm */}
      {toDelete && (
        <div style={{
          position: "fixed", inset: 0, zIndex: 200,
          background: "rgba(0,0,0,0.45)",
          display: "flex", alignItems: "center", justifyContent: "center", padding: 24,
        }}>
          <div style={{ background: "#fff", padding: "36px 40px", maxWidth: 400, width: "100%" }}>
            <h3 style={{ fontFamily: "Cormorant Garamond, serif", fontSize: 22, marginBottom: 12 }}>Delete Patient?</h3>
            <p style={{ fontSize: 14, color: "#8A8278", marginBottom: 8 }}>
              This will permanently remove:
            </p>
            <p style={{ fontSize: 15, fontWeight: 500, marginBottom: 4 }}>{toDelete.name}</p>
            <p style={{ fontSize: 13, color: "#8A8278", marginBottom: 28 }}>{toDelete.phone}</p>
            <div style={{ display: "flex", gap: 12, justifyContent: "flex-end" }}>
              <button
                onClick={() => setToDelete(null)}
                style={{ padding: "10px 24px", fontSize: 13, border: "1px solid #E8E2D9", background: "transparent", cursor: "pointer" }}
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                disabled={deleting}
                style={{
                  padding: "10px 24px", fontSize: 13,
                  background: "#9E3A3A", color: "#fff", border: "none",
                  cursor: "pointer", opacity: deleting ? 0.6 : 1,
                }}
              >
                {deleting ? "Deleting…" : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes shimmer {
          0%   { background-position: 200% 0; }
          100% { background-position: -200% 0; }
        }
      `}</style>
    </div>
  );
}
