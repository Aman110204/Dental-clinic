"use client";
import { useState, useEffect, useCallback } from "react";
import { getAllPayments, SuperPayment } from "../../../lib/superApi";

function formatINR(n: number) { return `₹${n.toLocaleString("en-IN")}`; }
function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}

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
  SUCCESS:  { bg: "#4A6E4E18", color: "#4A6E4E" },
  PENDING:  { bg: "#B0703018", color: "#B07030" },
  FAILED:   { bg: "#9E3A3A18", color: "#9E3A3A" },
  REFUNDED: { bg: "#3A6A9E18", color: "#3A6A9E" },
};

export default function SuperPaymentsPage() {
  const [payments, setPayments] = useState<SuperPayment[]>([]);
  const [loading,  setLoading]  = useState(true);
  const [error,    setError]    = useState("");
  const [search,   setSearch]   = useState("");
  const [statusF,  setStatusF]  = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo,   setDateTo]   = useState("");

  const load = useCallback(() => {
    setLoading(true);
    setError("");
    getAllPayments({ status: statusF || undefined, from: dateFrom || undefined, to: dateTo || undefined })
      .then(setPayments)
      .catch(() => setError("Failed to load payments."))
      .finally(() => setLoading(false));
  }, [statusF, dateFrom, dateTo]);

  useEffect(() => { load(); }, [load]);

  const totalRevenue = payments
    .filter(p => p.status === "SUCCESS")
    .reduce((s, p) => s + p.amount, 0);

  const filtered = payments.filter(p => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      p.clinic?.name.toLowerCase().includes(q) ||
      p.appointment?.patientName.toLowerCase().includes(q) ||
      p.appointment?.treatment?.name.toLowerCase().includes(q)
    );
  });

  return (
    <div>
      <div style={{ marginBottom: 28, display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <h1 style={{ fontSize: 28, fontFamily: "Cormorant Garamond, serif", fontWeight: 400 }}>All Payments</h1>
          <p style={{ fontSize: 13, color: "#8A8278", marginTop: 4 }}>
            {loading ? "Loading…" : `${filtered.length} transactions · ${formatINR(totalRevenue)} collected`}
          </p>
        </div>
      </div>

      {error && (
        <div style={{ background: "#9E3A3A14", border: "1px solid #9E3A3A44", color: "#9E3A3A", padding: "14px 18px", fontSize: 13, marginBottom: 20 }}>
          {error}
        </div>
      )}

      {/* Filters */}
      <div style={{ background: "#fff", padding: "16px 24px", marginBottom: 0, borderBottom: "1px solid #E8E2D9", display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center" }}>
        <input
          placeholder="Search clinic, patient, treatment…"
          value={search} onChange={e => setSearch(e.target.value)}
          style={{ padding: "9px 14px", fontSize: 13, border: "1px solid #E8E2D9", outline: "none", fontFamily: "DM Sans, sans-serif", flex: "1 1 220px", minWidth: 180 }}
        />
        <select value={statusF} onChange={e => setStatusF(e.target.value)}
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
        {(statusF || dateFrom || dateTo || search) && (
          <button onClick={() => { setStatusF(""); setDateFrom(""); setDateTo(""); setSearch(""); }}
            style={{ padding: "9px 16px", fontSize: 12, border: "1px solid #E8E2D9", background: "transparent", cursor: "pointer", color: "#8A8278" }}>
            Clear
          </button>
        )}
      </div>

      {/* Table */}
      <div style={{ background: "#fff", overflow: "hidden" }}>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 900 }}>
            <thead>
              <tr style={{ background: "#F8F5F0" }}>
                {["Date", "Clinic", "Patient", "Treatment", "Amount", "Method", "Status"].map(h => (
                  <th key={h} style={{ padding: "12px 20px", fontSize: 11, letterSpacing: 1, textTransform: "uppercase", color: "#8A8278", textAlign: "left", fontWeight: 400, whiteSpace: "nowrap" }}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? [1,2,3,4,5].map(i => (
                <tr key={i} style={{ borderBottom: "1px solid #F0EBE3" }}>
                  {[100,140,140,140,80,80,80].map((w,j) => (
                    <td key={j} style={{ padding: "16px 20px" }}><Skel w={w} /></td>
                  ))}
                </tr>
              )) : filtered.length === 0 ? (
                <tr><td colSpan={7} style={{ padding: "48px 20px", textAlign: "center", color: "#8A8278", fontSize: 14 }}>
                  No payments found.
                </td></tr>
              ) : filtered.map(p => {
                const s = STATUS_STYLE[p.status] ?? { bg: "#eee", color: "#888" };
                return (
                  <tr key={p.id} style={{ borderBottom: "1px solid #F0EBE3" }}>
                    <td style={{ padding: "14px 20px", fontSize: 13, whiteSpace: "nowrap" }}>
                      {formatDate(p.createdAt)}
                    </td>
                    <td style={{ padding: "14px 20px", fontSize: 13, fontWeight: 400 }}>
                      {p.clinic?.name ?? "—"}
                    </td>
                    <td style={{ padding: "14px 20px", fontSize: 13 }}>
                      {p.appointment?.patientName ?? "—"}
                    </td>
                    <td style={{ padding: "14px 20px", fontSize: 13, color: "#8A8278" }}>
                      {p.appointment?.treatment?.name ?? "—"}
                    </td>
                    <td style={{ padding: "14px 20px", fontFamily: "Cormorant Garamond, serif", fontSize: 18 }}>
                      {formatINR(p.amount)}
                    </td>
                    <td style={{ padding: "14px 20px" }}>
                      <span style={{
                        fontSize: 11, padding: "3px 8px",
                        background: p.method === "ONLINE" ? "#E8EDF0" : "#F0EBE8",
                        color:      p.method === "ONLINE" ? "#30507A" : "#7A4A30",
                      }}>
                        {p.method === "ONLINE" ? "Online" : "At Clinic"}
                      </span>
                    </td>
                    <td style={{ padding: "14px 20px" }}>
                      <span style={{ fontSize: 11, padding: "4px 10px", background: s.bg, color: s.color, textTransform: "uppercase" }}>
                        {p.status}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
      <style>{`@keyframes shimmer{0%{background-position:200% 0}100%{background-position:-200% 0}}`}</style>
    </div>
  );
}
