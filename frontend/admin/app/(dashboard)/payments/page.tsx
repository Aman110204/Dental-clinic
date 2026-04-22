"use client";
import { useState, useEffect, useCallback } from "react";
import { apiFetch } from "../../../lib/api";

// ── Types ─────────────────────────────────────────────────────
type PaymentStatus = "PENDING" | "SUCCESS" | "FAILED" | "REFUNDED";
type PaymentMethod = "ONLINE" | "AT_CLINIC";

interface Payment {
  id:            string;
  clinicId:      string;
  appointmentId: string;
  amount:        number;
  status:        PaymentStatus;
  method:        PaymentMethod;
  razorpayOrderId?:   string;
  razorpayPaymentId?: string;
  createdAt:     string;
  updatedAt:     string;
  appointment: {
    patientName: string;
    date:        string;
    time:        string;
    treatment:   { name: string };
    doctor:      { name: string };
  };
}

interface Summary {
  totalRevenue: number;
  pendingCount: number;
  successCount: number;
}

// ── API ───────────────────────────────────────────────────────
const fetchPayments = (filters: { status?: string; from?: string; to?: string }) => {
  const p = new URLSearchParams();
  if (filters.status) p.set("status", filters.status);
  if (filters.from)   p.set("from",   filters.from);
  if (filters.to)     p.set("to",     filters.to);
  const qs = p.toString();
  return apiFetch<{ data: Payment[] }>(`/api/admin/payments${qs ? `?${qs}` : ""}`).then(r => r.data);
};

const fetchSummary = () =>
  apiFetch<{ data: Summary }>("/api/admin/payments/summary").then(r => r.data);

const patchStatus = (id: string, status: PaymentStatus) =>
  apiFetch<{ data: Payment }>(`/api/admin/payments/${id}/status`, {
    method: "PATCH", body: JSON.stringify({ status }),
  }).then(r => r.data);

// ── Helpers ───────────────────────────────────────────────────
function formatINR(n: number) { return `₹${n.toLocaleString("en-IN")}`; }
function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}

const STATUS_STYLE: Record<PaymentStatus, { bg: string; color: string }> = {
  SUCCESS:  { bg: "#4A6E4E18", color: "#4A6E4E" },
  PENDING:  { bg: "#B0703018", color: "#B07030" },
  FAILED:   { bg: "#9E3A3A18", color: "#9E3A3A" },
  REFUNDED: { bg: "#3A6A9E18", color: "#3A6A9E" },
};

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

// ── Page ──────────────────────────────────────────────────────
export default function PaymentsPage() {
  const [payments,  setPayments]  = useState<Payment[]>([]);
  const [summary,   setSummary]   = useState<Summary | null>(null);
  const [loading,   setLoading]   = useState(true);
  const [error,     setError]     = useState("");

  const [statusFilter, setStatusFilter] = useState("");
  const [dateFrom,     setDateFrom]     = useState("");
  const [dateTo,       setDateTo]       = useState("");
  const [search,       setSearch]       = useState("");
  const [updating,     setUpdating]     = useState<string | null>(null);

  const load = useCallback(() => {
    setLoading(true);
    setError("");
    Promise.all([
      fetchPayments({ status: statusFilter || undefined, from: dateFrom || undefined, to: dateTo || undefined }),
      fetchSummary(),
    ])
      .then(([p, s]) => { setPayments(p); setSummary(s); })
      .catch(() => setError("Failed to load payments."))
      .finally(() => setLoading(false));
  }, [statusFilter, dateFrom, dateTo]);

  useEffect(() => { load(); }, [load]);

  const handleStatusChange = async (id: string, status: PaymentStatus) => {
    setUpdating(id);
    try {
      const updated = await patchStatus(id, status);
      setPayments(prev => prev.map(p => p.id === id ? { ...p, status: updated.status } : p));
      // Refresh summary counts
      fetchSummary().then(setSummary).catch(() => {});
    } catch {
      setError("Failed to update payment status.");
    } finally {
      setUpdating(null);
    }
  };

  const filtered = payments.filter(p => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      p.appointment?.patientName.toLowerCase().includes(q) ||
      p.appointment?.treatment?.name.toLowerCase().includes(q) ||
      p.appointment?.doctor?.name.toLowerCase().includes(q) ||
      p.razorpayPaymentId?.toLowerCase().includes(q) ||
      p.razorpayOrderId?.toLowerCase().includes(q)
    );
  });

  return (
    <div>
      {/* Header */}
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 28, fontFamily: "Cormorant Garamond, serif", fontWeight: 400 }}>Payments</h1>
        <p style={{ fontSize: 13, color: "#8A8278", marginTop: 4 }}>
          {loading ? "Loading…" : `${filtered.length} transaction${filtered.length !== 1 ? "s" : ""}`}
        </p>
      </div>

      {error && (
        <div style={{ background: "#9E3A3A14", border: "1px solid #9E3A3A44", color: "#9E3A3A", padding: "14px 18px", fontSize: 13, marginBottom: 20 }}>
          {error}
          <button onClick={load} style={{ marginLeft: 12, fontSize: 12, color: "#9E3A3A", background: "none", border: "none", cursor: "pointer", textDecoration: "underline" }}>
            Retry
          </button>
        </div>
      )}

      {/* Summary cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16, marginBottom: 28 }}>
        {[
          {
            label: "Total Revenue",
            value: summary ? formatINR(summary.totalRevenue) : "—",
            accent: "#3A6A9E",
          },
          {
            label: "Successful Payments",
            value: summary ? summary.successCount.toLocaleString() : "—",
            accent: "#4A6E4E",
          },
          {
            label: "Pending Payments",
            value: summary ? summary.pendingCount.toLocaleString() : "—",
            accent: "#B07030",
          },
        ].map(card => (
          <div key={card.label} style={{
            background: "#fff", padding: "24px 28px",
            borderTop: `3px solid ${card.accent}`,
          }}>
            <p style={{ fontSize: 12, color: "#8A8278", letterSpacing: 0.5, marginBottom: 8 }}>{card.label}</p>
            {loading
              ? <Skeleton h={28} w="50%" />
              : <p style={{ fontSize: 28, fontFamily: "Cormorant Garamond, serif", fontWeight: 300 }}>{card.value}</p>
            }
          </div>
        ))}
      </div>

      {/* Filters */}
      <div style={{ background: "#fff", padding: "16px 24px", marginBottom: 0, borderBottom: "1px solid #E8E2D9", display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center" }}>
        <input
          placeholder="Search patient, treatment, payment ID…"
          value={search}
          onChange={e => setSearch(e.target.value)}
          style={{ padding: "9px 14px", fontSize: 13, border: "1px solid #E8E2D9", outline: "none", fontFamily: "DM Sans, sans-serif", flex: "1 1 220px", minWidth: 180 }}
        />

        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}
          style={{ padding: "9px 12px", fontSize: 13, border: "1px solid #E8E2D9", outline: "none", fontFamily: "DM Sans, sans-serif", background: "#fff", cursor: "pointer" }}>
          <option value="">All Statuses</option>
          <option value="SUCCESS">Success</option>
          <option value="PENDING">Pending</option>
          <option value="FAILED">Failed</option>
          <option value="REFUNDED">Refunded</option>
        </select>

        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)}
            style={{ padding: "9px 12px", fontSize: 13, border: "1px solid #E8E2D9", outline: "none", fontFamily: "DM Sans, sans-serif" }} />
          <span style={{ fontSize: 13, color: "#8A8278" }}>to</span>
          <input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)}
            style={{ padding: "9px 12px", fontSize: 13, border: "1px solid #E8E2D9", outline: "none", fontFamily: "DM Sans, sans-serif" }} />
        </div>

        {(statusFilter || dateFrom || dateTo || search) && (
          <button onClick={() => { setStatusFilter(""); setDateFrom(""); setDateTo(""); setSearch(""); }}
            style={{ padding: "9px 16px", fontSize: 12, border: "1px solid #E8E2D9", background: "transparent", cursor: "pointer", color: "#8A8278" }}>
            Clear
          </button>
        )}
      </div>

      {/* Table */}
      <div style={{ background: "#fff", overflow: "hidden" }}>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 960 }}>
            <thead>
              <tr style={{ background: "#F8F5F0" }}>
                {["Date", "Patient", "Treatment", "Doctor", "Amount", "Method", "Status", "Razorpay ID"].map(h => (
                  <th key={h} style={{ padding: "12px 20px", fontSize: 11, letterSpacing: 1, textTransform: "uppercase", color: "#8A8278", textAlign: "left", fontWeight: 400, whiteSpace: "nowrap" }}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading
                ? [1,2,3,4,5].map(i => (
                    <tr key={i} style={{ borderBottom: "1px solid #F0EBE3" }}>
                      {[100,160,140,120,80,80,100,140].map((w,j) => (
                        <td key={j} style={{ padding: "16px 20px" }}><Skeleton w={w} /></td>
                      ))}
                    </tr>
                  ))
                : filtered.length === 0
                  ? (
                    <tr>
                      <td colSpan={8} style={{ padding: "48px 20px", textAlign: "center", color: "#8A8278", fontSize: 14 }}>
                        No payments found.
                      </td>
                    </tr>
                  )
                  : filtered.map(p => {
                    const st = STATUS_STYLE[p.status] ?? { bg: "#eee", color: "#888" };
                    return (
                      <tr key={p.id} style={{ borderBottom: "1px solid #F0EBE3" }}>
                        {/* Date */}
                        <td style={{ padding: "14px 20px", fontSize: 13, whiteSpace: "nowrap" }}>
                          {formatDate(p.createdAt)}
                        </td>

                        {/* Patient */}
                        <td style={{ padding: "14px 20px" }}>
                          <p style={{ fontSize: 14 }}>{p.appointment?.patientName ?? "—"}</p>
                        </td>

                        {/* Treatment */}
                        <td style={{ padding: "14px 20px", fontSize: 13, color: "#8A8278" }}>
                          {p.appointment?.treatment?.name ?? "—"}
                        </td>

                        {/* Doctor */}
                        <td style={{ padding: "14px 20px", fontSize: 13, color: "#8A8278" }}>
                          {p.appointment?.doctor?.name ?? "—"}
                        </td>

                        {/* Amount */}
                        <td style={{ padding: "14px 20px", fontFamily: "Cormorant Garamond, serif", fontSize: 18 }}>
                          {formatINR(p.amount)}
                        </td>

                        {/* Method */}
                        <td style={{ padding: "14px 20px" }}>
                          <span style={{
                            fontSize: 11, padding: "3px 8px",
                            background: p.method === "ONLINE" ? "#E8EDF0" : "#F0EBE8",
                            color:      p.method === "ONLINE" ? "#30507A" : "#7A4A30",
                          }}>
                            {p.method === "ONLINE" ? "Online" : "At Clinic"}
                          </span>
                        </td>

                        {/* Status — inline editable */}
                        <td style={{ padding: "14px 20px" }}>
                          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                            <select
                              value={p.status}
                              disabled={updating === p.id}
                              onChange={e => handleStatusChange(p.id, e.target.value as PaymentStatus)}
                              style={{
                                fontSize: 11, padding: "4px 8px",
                                border: "1px solid #E8E2D9", background: st.bg,
                                color: st.color, cursor: updating === p.id ? "not-allowed" : "pointer",
                                outline: "none", fontFamily: "DM Sans, sans-serif",
                                opacity: updating === p.id ? 0.5 : 1,
                              }}
                            >
                              <option value="PENDING">PENDING</option>
                              <option value="SUCCESS">SUCCESS</option>
                              <option value="FAILED">FAILED</option>
                              <option value="REFUNDED">REFUNDED</option>
                            </select>
                            {updating === p.id && <span style={{ fontSize: 10, color: "#8A8278" }}>…</span>}
                          </div>
                        </td>

                        {/* Razorpay ID */}
                        <td style={{ padding: "14px 20px" }}>
                          {p.razorpayPaymentId
                            ? <code style={{ fontSize: 11, color: "#8A8278", background: "#F8F5F0", padding: "2px 6px" }}>
                                {p.razorpayPaymentId.slice(0, 16)}…
                              </code>
                            : <span style={{ fontSize: 12, color: "#B0A89E" }}>—</span>
                          }
                        </td>
                      </tr>
                    );
                  })
              }
            </tbody>
          </table>
        </div>
      </div>

      <style>{`
        @keyframes shimmer {
          0%   { background-position: 200% 0; }
          100% { background-position: -200% 0; }
        }
      `}</style>
    </div>
  );
}
