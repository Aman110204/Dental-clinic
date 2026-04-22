"use client";
import { useState, useEffect, useCallback } from "react";
import {
  getAppointments,
  updateAppointmentStatus,
  deleteAppointment,
  Appointment,
  AppointmentStatus,
} from "lib/adminApi";

// ── Constants ─────────────────────────────────────────────────
const STATUS_COLOR: Record<string, string> = {
  CONFIRMED: "#4A6E4E",
  PENDING:   "#B07030",
  COMPLETED: "#3A6A9E",
  CANCELLED: "#9E3A3A",
};

const ALL_STATUSES: AppointmentStatus[] = ["PENDING", "CONFIRMED", "COMPLETED", "CANCELLED"];

// ── Helpers ───────────────────────────────────────────────────
function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-IN", {
    day: "2-digit", month: "short", year: "numeric",
  });
}

function formatINR(n: number) {
  return `₹${n.toLocaleString("en-IN")}`;
}

// ── Status badge ──────────────────────────────────────────────
function StatusBadge({ status }: { status: string }) {
  const color = STATUS_COLOR[status] ?? "#888";
  return (
    <span style={{
      fontSize: 11, letterSpacing: 0.5, padding: "4px 10px",
      background: color + "18", color, textTransform: "uppercase",
      display: "inline-block",
    }}>
      {status}
    </span>
  );
}

// ── Status dropdown ───────────────────────────────────────────
function StatusSelect({
  id, current, onChange, disabled,
}: {
  id: string; current: AppointmentStatus;
  onChange: (id: string, s: AppointmentStatus) => void;
  disabled: boolean;
}) {
  return (
    <select
      value={current}
      disabled={disabled}
      onChange={e => onChange(id, e.target.value as AppointmentStatus)}
      style={{
        fontSize: 11, padding: "4px 8px",
        border: "1px solid #E8E2D9", background: "#fff",
        color: STATUS_COLOR[current] ?? "#888",
        cursor: disabled ? "not-allowed" : "pointer",
        outline: "none", fontFamily: "DM Sans, sans-serif",
        opacity: disabled ? 0.5 : 1,
      }}
    >
      {ALL_STATUSES.map(s => (
        <option key={s} value={s}>{s}</option>
      ))}
    </select>
  );
}

// ── Skeleton row ──────────────────────────────────────────────
function SkeletonRow() {
  return (
    <tr style={{ borderBottom: "1px solid #F0EBE3" }}>
      {[180, 120, 140, 120, 100, 100, 80, 60].map((w, i) => (
        <td key={i} style={{ padding: "16px 20px" }}>
          <div style={{
            height: 14, width: w, borderRadius: 2,
            background: "linear-gradient(90deg, #E8E2D9 25%, #F0EBE3 50%, #E8E2D9 75%)",
            backgroundSize: "200% 100%",
            animation: "shimmer 1.4s infinite",
          }} />
        </td>
      ))}
    </tr>
  );
}

// ── Page ──────────────────────────────────────────────────────
export default function AppointmentsPage() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading,      setLoading]      = useState(true);
  const [error,        setError]        = useState("");

  // Filters
  const [statusFilter, setStatusFilter] = useState("");
  const [dateFilter,   setDateFilter]   = useState("");
  const [search,       setSearch]       = useState("");

  // Action states
  const [updating, setUpdating] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [toDelete, setToDelete] = useState<Appointment | null>(null);

  const load = useCallback(() => {
    setLoading(true);
    setError("");
    getAppointments({ status: statusFilter || undefined, date: dateFilter || undefined })
      .then(setAppointments)
      .catch(() => setError("Failed to load appointments."))
      .finally(() => setLoading(false));
  }, [statusFilter, dateFilter]);

  useEffect(() => { load(); }, [load]);

  // Inline status update
  const handleStatusChange = async (id: string, status: AppointmentStatus) => {
    setUpdating(id);
    try {
      const updated = await updateAppointmentStatus(id, status);
      setAppointments(prev => prev.map(a => a.id === id ? { ...a, status: updated.status } : a));
    } catch {
      setError("Failed to update status.");
    } finally {
      setUpdating(null);
    }
  };

  // Delete
  const handleDelete = async () => {
    if (!toDelete) return;
    setDeleting(toDelete.id);
    try {
      await deleteAppointment(toDelete.id);
      setAppointments(prev => prev.filter(a => a.id !== toDelete.id));
      setToDelete(null);
    } catch {
      setError("Failed to delete appointment.");
    } finally {
      setDeleting(null);
    }
  };

  // Client-side name/phone search on top of server-side status+date filter
  const filtered = appointments.filter(a => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      a.patientName.toLowerCase().includes(q) ||
      a.patientPhone.includes(q) ||
      a.patientEmail.toLowerCase().includes(q) ||
      a.doctor?.name.toLowerCase().includes(q) ||
      a.treatment?.name.toLowerCase().includes(q)
    );
  });

  return (
    <div>
      {/* ── Header ── */}
      <div style={{ marginBottom: 28, display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <h1 style={{ fontSize: 28, fontFamily: "Cormorant Garamond, serif", fontWeight: 400 }}>
            Appointments
          </h1>
          <p style={{ fontSize: 13, color: "#8A8278", marginTop: 4 }}>
            {loading ? "Loading…" : `${filtered.length} appointment${filtered.length !== 1 ? "s" : ""} found`}
          </p>
        </div>
      </div>

      {error && (
        <div style={{
          background: "#9E3A3A14", border: "1px solid #9E3A3A44",
          color: "#9E3A3A", padding: "14px 18px", fontSize: 13, marginBottom: 20,
        }}>
          {error}
          <button onClick={load} style={{
            marginLeft: 12, fontSize: 12, color: "#9E3A3A",
            background: "none", border: "none", cursor: "pointer",
            textDecoration: "underline",
          }}>
            Retry
          </button>
        </div>
      )}

      {/* ── Filters ── */}
      <div style={{
        background: "#fff", padding: "20px 24px", marginBottom: 16,
        display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center",
        borderBottom: "1px solid #E8E2D9",
      }}>
        {/* Search */}
        <input
          placeholder="Search patient, doctor, treatment…"
          value={search}
          onChange={e => setSearch(e.target.value)}
          style={{
            padding: "9px 14px", fontSize: 13,
            border: "1px solid #E8E2D9", outline: "none",
            fontFamily: "DM Sans, sans-serif", flex: "1 1 220px",
            minWidth: 180,
          }}
        />

        {/* Status filter */}
        <select
          value={statusFilter}
          onChange={e => setStatusFilter(e.target.value)}
          style={{
            padding: "9px 12px", fontSize: 13,
            border: "1px solid #E8E2D9", outline: "none",
            fontFamily: "DM Sans, sans-serif", background: "#fff",
            cursor: "pointer",
          }}
        >
          <option value="">All Statuses</option>
          {ALL_STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
        </select>

        {/* Date filter */}
        <input
          type="date"
          value={dateFilter}
          onChange={e => setDateFilter(e.target.value)}
          style={{
            padding: "9px 12px", fontSize: 13,
            border: "1px solid #E8E2D9", outline: "none",
            fontFamily: "DM Sans, sans-serif",
          }}
        />

        {/* Clear filters */}
        {(statusFilter || dateFilter || search) && (
          <button
            onClick={() => { setStatusFilter(""); setDateFilter(""); setSearch(""); }}
            style={{
              padding: "9px 16px", fontSize: 12, letterSpacing: 0.5,
              border: "1px solid #E8E2D9", background: "transparent",
              cursor: "pointer", color: "#8A8278",
            }}
          >
            Clear
          </button>
        )}
      </div>

      {/* ── Table ── */}
      <div style={{ background: "#fff", borderRadius: 2, overflow: "hidden" }}>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 900 }}>
            <thead>
              <tr style={{ background: "#F8F5F0" }}>
                {["Date", "Time", "Patient", "Treatment", "Doctor", "Payment", "Status", "Actions"].map(h => (
                  <th key={h} style={{
                    padding: "12px 20px", fontSize: 11, letterSpacing: 1,
                    textTransform: "uppercase", color: "#8A8278",
                    textAlign: "left", fontWeight: 400, whiteSpace: "nowrap",
                  }}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading
                ? [1, 2, 3, 4, 5].map(i => <SkeletonRow key={i} />)
                : filtered.length === 0
                  ? (
                    <tr>
                      <td colSpan={8} style={{ padding: "48px 20px", textAlign: "center", color: "#8A8278", fontSize: 14 }}>
                        No appointments found.{" "}
                        {(statusFilter || dateFilter || search) && (
                          <button onClick={() => { setStatusFilter(""); setDateFilter(""); setSearch(""); }}
                            style={{ color: "#7A9E7E", background: "none", border: "none", cursor: "pointer", fontSize: 14 }}>
                            Clear filters
                          </button>
                        )}
                      </td>
                    </tr>
                  )
                  : filtered.map(a => (
                    <tr key={a.id} style={{ borderBottom: "1px solid #F0EBE3" }}>
                      {/* Date */}
                      <td style={{ padding: "14px 20px", fontSize: 13, whiteSpace: "nowrap" }}>
                        {formatDate(a.date)}
                      </td>

                      {/* Time */}
                      <td style={{ padding: "14px 20px", fontSize: 13, fontWeight: 500, whiteSpace: "nowrap" }}>
                        {a.time}
                      </td>

                      {/* Patient */}
                      <td style={{ padding: "14px 20px" }}>
                        <p style={{ fontSize: 14 }}>{a.patientName}</p>
                        <p style={{ fontSize: 11, color: "#8A8278" }}>{a.patientPhone}</p>
                      </td>

                      {/* Treatment */}
                      <td style={{ padding: "14px 20px", fontSize: 13, color: "#8A8278" }}>
                        {a.treatment?.name ?? "—"}
                      </td>

                      {/* Doctor */}
                      <td style={{ padding: "14px 20px", fontSize: 13, color: "#8A8278" }}>
                        {a.doctor?.name ?? "—"}
                      </td>

                      {/* Payment */}
                      <td style={{ padding: "14px 20px" }}>
                        <span style={{
                          fontSize: 11, padding: "3px 8px",
                          background: a.paymentMethod === "ONLINE" ? "#E8EDF0" : "#F0EBE8",
                          color:      a.paymentMethod === "ONLINE" ? "#30507A" : "#7A4A30",
                        }}>
                          {a.paymentMethod === "ONLINE" ? "Online" : "At Clinic"}
                        </span>
                      </td>

                      {/* Status — inline editable */}
                      <td style={{ padding: "14px 20px" }}>
                        <StatusSelect
                          id={a.id}
                          current={a.status}
                          onChange={handleStatusChange}
                          disabled={updating === a.id}
                        />
                        {updating === a.id && (
                          <span style={{ fontSize: 10, color: "#8A8278", marginLeft: 6 }}>Saving…</span>
                        )}
                      </td>

                      {/* Actions */}
                      <td style={{ padding: "14px 20px" }}>
                        <button
                          onClick={() => setToDelete(a)}
                          disabled={deleting === a.id}
                          style={{
                            padding: "5px 12px", fontSize: 11,
                            border: "1px solid #E8E2D9",
                            background: "transparent", color: "#9E3A3A",
                            cursor: "pointer",
                            opacity: deleting === a.id ? 0.5 : 1,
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

      {/* ── Delete confirm modal ── */}
      {toDelete && (
        <div style={{
          position: "fixed", inset: 0, zIndex: 200,
          background: "rgba(0,0,0,0.45)",
          display: "flex", alignItems: "center", justifyContent: "center",
          padding: 24,
        }}>
          <div style={{
            background: "#fff", padding: "36px 40px",
            maxWidth: 420, width: "100%", borderRadius: 2,
          }}>
            <h3 style={{ fontFamily: "Cormorant Garamond, serif", fontSize: 22, marginBottom: 12 }}>
              Delete Appointment?
            </h3>
            <p style={{ fontSize: 14, color: "#8A8278", marginBottom: 8 }}>
              This will permanently remove the appointment for:
            </p>
            <p style={{ fontSize: 14, fontWeight: 500, marginBottom: 4 }}>{toDelete.patientName}</p>
            <p style={{ fontSize: 13, color: "#8A8278", marginBottom: 28 }}>
              {toDelete.treatment?.name} · {formatDate(toDelete.date)} at {toDelete.time}
            </p>
            <div style={{ display: "flex", gap: 12, justifyContent: "flex-end" }}>
              <button
                onClick={() => setToDelete(null)}
                style={{
                  padding: "10px 24px", fontSize: 13,
                  border: "1px solid #E8E2D9", background: "transparent",
                  cursor: "pointer",
                }}
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                disabled={!!deleting}
                style={{
                  padding: "10px 24px", fontSize: 13,
                  background: "#9E3A3A", color: "#fff",
                  border: "none", cursor: "pointer",
                  opacity: deleting ? 0.6 : 1,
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
