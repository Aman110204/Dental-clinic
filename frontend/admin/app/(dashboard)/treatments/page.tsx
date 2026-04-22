"use client";
import { useState, useEffect } from "react";
import {
  getTreatments, createTreatment, updateTreatment, deleteTreatment,
  Treatment,
} from "lib/adminApi";

// ── Shared styles ─────────────────────────────────────────────
const inputStyle: React.CSSProperties = {
  width: "100%", padding: "10px 14px",
  border: "1px solid #E8E2D9", outline: "none",
  fontSize: 13, fontFamily: "DM Sans, sans-serif",
  background: "#fff", color: "#1C1C1C",
};
const labelStyle: React.CSSProperties = {
  fontSize: 11, letterSpacing: 1, textTransform: "uppercase",
  color: "#8A8278", display: "block", marginBottom: 6,
};
const th: React.CSSProperties = {
  padding: "12px 20px", fontSize: 11, letterSpacing: 1,
  textTransform: "uppercase", color: "#8A8278",
  textAlign: "left", fontWeight: 400, whiteSpace: "nowrap",
};
const td: React.CSSProperties = { padding: "14px 20px", fontSize: 14 };

// ── Helpers ───────────────────────────────────────────────────
function formatINR(n: number) { return `₹${n.toLocaleString("en-IN")}`; }
function formatDuration(mins: number) {
  if (mins < 60) return `${mins} min`;
  const h = Math.floor(mins / 60), m = mins % 60;
  return m ? `${h}h ${m}min` : `${h}h`;
}

// ── Treatment form type ───────────────────────────────────────
type TreatmentForm = {
  name: string; description: string; category: string;
  duration: string; price: string; isActive: boolean;
};

const EMPTY_FORM: TreatmentForm = {
  name: "", description: "", category: "",
  duration: "", price: "", isActive: true,
};

const CATEGORIES = [
  "Preventive", "Cosmetic", "Endodontics",
  "Orthodontics", "Oral Surgery", "Periodontics", "Other",
];

// ── Treatment modal ───────────────────────────────────────────
function TreatmentModal({
  editing, onSave, onClose, saving,
}: {
  editing: Treatment | null;
  onSave: (form: TreatmentForm) => void;
  onClose: () => void;
  saving: boolean;
}) {
  const [form, setForm] = useState<TreatmentForm>(
    editing
      ? {
          name:        editing.name,
          description: editing.description ?? "",
          category:    editing.category ?? "",
          duration:    String(editing.duration),
          price:       String(editing.price),
          isActive:    editing.isActive,
        }
      : EMPTY_FORM
  );

  const set = (k: keyof TreatmentForm, v: string | boolean) =>
    setForm(f => ({ ...f, [k]: v }));

  const valid =
    form.name.trim() &&
    Number(form.duration) > 0 &&
    Number(form.price) >= 0;

  return (
    <div style={{
      position: "fixed", inset: 0, zIndex: 200,
      background: "rgba(0,0,0,0.45)",
      display: "flex", alignItems: "center", justifyContent: "center", padding: 24,
    }}>
      <div style={{
        background: "#fff", width: "100%", maxWidth: 520,
        maxHeight: "90vh", overflowY: "auto",
      }}>
        {/* Header */}
        <div style={{
          padding: "24px 28px", borderBottom: "1px solid #E8E2D9",
          display: "flex", justifyContent: "space-between", alignItems: "center",
        }}>
          <h2 style={{ fontFamily: "Cormorant Garamond, serif", fontSize: 22, fontWeight: 400 }}>
            {editing ? "Edit Treatment" : "Add Treatment"}
          </h2>
          <button onClick={onClose} style={{
            background: "none", border: "1px solid #E8E2D9",
            width: 32, height: 32, cursor: "pointer", fontSize: 14, color: "#8A8278",
          }}>✕</button>
        </div>

        {/* Form */}
        <div style={{ padding: "24px 28px", display: "flex", flexDirection: "column", gap: 18 }}>
          <div>
            <label style={labelStyle}>Treatment Name *</label>
            <input value={form.name} onChange={e => set("name", e.target.value)}
              placeholder="Root Canal Treatment" style={inputStyle} />
          </div>

          <div>
            <label style={labelStyle}>Category</label>
            <select
              value={form.category}
              onChange={e => set("category", e.target.value)}
              style={{ ...inputStyle, cursor: "pointer" }}
            >
              <option value="">Select category…</option>
              {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
            <div>
              <label style={labelStyle}>Duration (minutes) *</label>
              <input
                type="number" min="1" value={form.duration}
                onChange={e => set("duration", e.target.value)}
                placeholder="45" style={inputStyle}
              />
            </div>
            <div>
              <label style={labelStyle}>Price (₹) *</label>
              <input
                type="number" min="0" value={form.price}
                onChange={e => set("price", e.target.value)}
                placeholder="1500" style={inputStyle}
              />
            </div>
          </div>

          <div>
            <label style={labelStyle}>Description</label>
            <textarea
              value={form.description}
              onChange={e => set("description", e.target.value)}
              placeholder="Brief description of the treatment…"
              rows={3}
              style={{ ...inputStyle, resize: "vertical" }}
            />
          </div>

          {/* Active toggle */}
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <label style={{ ...labelStyle, marginBottom: 0 }}>Active</label>
            <button
              onClick={() => set("isActive", !form.isActive)}
              style={{
                width: 44, height: 24, borderRadius: 12, border: "none",
                background: form.isActive ? "#4A6E4E" : "#E8E2D9",
                cursor: "pointer", position: "relative", transition: "background 0.2s",
              }}
            >
              <span style={{
                position: "absolute", top: 2,
                left: form.isActive ? 22 : 2,
                width: 20, height: 20, borderRadius: "50%",
                background: "#fff", transition: "left 0.2s",
              }} />
            </button>
            <span style={{ fontSize: 13, color: "#8A8278" }}>
              {form.isActive ? "Visible to patients" : "Hidden from patients"}
            </span>
          </div>
        </div>

        {/* Footer */}
        <div style={{
          padding: "16px 28px", borderTop: "1px solid #E8E2D9",
          display: "flex", gap: 12, justifyContent: "flex-end",
        }}>
          <button onClick={onClose} style={{
            padding: "10px 24px", fontSize: 13,
            border: "1px solid #E8E2D9", background: "transparent", cursor: "pointer",
          }}>
            Cancel
          </button>
          <button
            onClick={() => onSave(form)}
            disabled={!valid || saving}
            style={{
              padding: "10px 28px", fontSize: 13,
              background: "#1C2B3A", color: "#fff", border: "none",
              cursor: (!valid || saving) ? "not-allowed" : "pointer",
              opacity: (!valid || saving) ? 0.5 : 1,
            }}
          >
            {saving ? "Saving…" : editing ? "Save Changes" : "Add Treatment"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Skeleton row ──────────────────────────────────────────────
function SkeletonRow() {
  return (
    <tr style={{ borderBottom: "1px solid #F0EBE3" }}>
      {[200, 100, 80, 80, 80, 100].map((w, i) => (
        <td key={i} style={{ padding: "16px 20px" }}>
          <div style={{
            height: 14, width: w, borderRadius: 2,
            background: "linear-gradient(90deg,#E8E2D9 25%,#F0EBE3 50%,#E8E2D9 75%)",
            backgroundSize: "200% 100%", animation: "shimmer 1.4s infinite",
          }} />
        </td>
      ))}
    </tr>
  );
}

// ── Page ──────────────────────────────────────────────────────
export default function TreatmentsPage() {
  const [treatments, setTreatments] = useState<Treatment[]>([]);
  const [loading,    setLoading]    = useState(true);
  const [error,      setError]      = useState("");
  const [modal,      setModal]      = useState<"add" | "edit" | null>(null);
  const [editing,    setEditing]    = useState<Treatment | null>(null);
  const [saving,     setSaving]     = useState(false);
  const [toDelete,   setToDelete]   = useState<Treatment | null>(null);
  const [deleting,   setDeleting]   = useState(false);
  const [filter,     setFilter]     = useState<"all" | "active" | "inactive">("all");

  const load = () => {
    setLoading(true);
    getTreatments()
      .then(setTreatments)
      .catch(() => setError("Failed to load treatments."))
      .finally(() => setLoading(false));
  };
  useEffect(load, []);

  const visible = treatments.filter(t =>
    filter === "all"      ? true :
    filter === "active"   ? t.isActive :
    !t.isActive
  );

  const openAdd  = () => { setEditing(null); setModal("add"); };
  const openEdit = (t: Treatment) => { setEditing(t); setModal("edit"); };
  const closeModal = () => { setModal(null); setEditing(null); };

  const handleSave = async (form: TreatmentForm) => {
    setSaving(true);
    setError("");
    const payload = {
      name:        form.name.trim(),
      description: form.description.trim() || null,
      category:    form.category.trim() || null,
      duration:    Number(form.duration),
      price:       Number(form.price),
      isActive:    form.isActive,
    };
    try {
      if (editing) {
        const updated = await updateTreatment(editing.id, payload);
        setTreatments(prev => prev.map(t => t.id === editing.id ? updated : t));
      } else {
        const created = await createTreatment(payload);
        setTreatments(prev => [...prev, created]);
      }
      closeModal();
    } catch (e: any) {
      setError(e.message || "Failed to save treatment.");
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (t: Treatment) => {
    try {
      const updated = await updateTreatment(t.id, { isActive: !t.isActive });
      setTreatments(prev => prev.map(x => x.id === t.id ? updated : x));
    } catch {
      setError("Failed to update treatment.");
    }
  };

  const handleDelete = async () => {
    if (!toDelete) return;
    setDeleting(true);
    try {
      await deleteTreatment(toDelete.id);
      setTreatments(prev => prev.filter(t => t.id !== toDelete.id));
      setToDelete(null);
    } catch {
      setError("Failed to delete treatment.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div>
      {/* Header */}
      <div style={{ marginBottom: 28, display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <h1 style={{ fontSize: 28, fontFamily: "Cormorant Garamond, serif", fontWeight: 400 }}>Treatments</h1>
          <p style={{ fontSize: 13, color: "#8A8278", marginTop: 4 }}>
            {loading ? "Loading…" : `${treatments.length} treatment${treatments.length !== 1 ? "s" : ""} · ${treatments.filter(t => t.isActive).length} active`}
          </p>
        </div>
        <button onClick={openAdd} style={{
          padding: "10px 24px", fontSize: 13, letterSpacing: 0.5,
          background: "#1C2B3A", color: "#fff", border: "none", cursor: "pointer",
        }}>
          + Add Treatment
        </button>
      </div>

      {error && (
        <div style={{
          background: "#9E3A3A14", border: "1px solid #9E3A3A44",
          color: "#9E3A3A", padding: "14px 18px", fontSize: 13, marginBottom: 20,
        }}>
          {error}
        </div>
      )}

      {/* Filter tabs */}
      <div style={{
        background: "#fff", padding: "0 24px",
        borderBottom: "1px solid #E8E2D9", marginBottom: 0,
        display: "flex", gap: 0,
      }}>
        {(["all", "active", "inactive"] as const).map(f => (
          <button key={f} onClick={() => setFilter(f)} style={{
            padding: "14px 20px", fontSize: 12, letterSpacing: 0.5,
            background: "transparent", border: "none",
            borderBottom: filter === f ? "2px solid #1C2B3A" : "2px solid transparent",
            color: filter === f ? "#1C2B3A" : "#8A8278",
            cursor: "pointer", textTransform: "capitalize",
          }}>
            {f.charAt(0).toUpperCase() + f.slice(1)}
            {" "}
            <span style={{ fontSize: 11, opacity: 0.7 }}>
              ({f === "all" ? treatments.length : f === "active" ? treatments.filter(t => t.isActive).length : treatments.filter(t => !t.isActive).length})
            </span>
          </button>
        ))}
      </div>

      {/* Table */}
      <div style={{ background: "#fff", overflow: "hidden" }}>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 800 }}>
            <thead>
              <tr style={{ background: "#F8F5F0" }}>
                {["Name", "Category", "Duration", "Price", "Status", "Actions"].map(h => (
                  <th key={h} style={th}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading
                ? [1, 2, 3, 4, 5].map(i => <SkeletonRow key={i} />)
                : visible.length === 0
                  ? (
                    <tr>
                      <td colSpan={6} style={{ padding: "48px 20px", textAlign: "center", color: "#8A8278", fontSize: 14 }}>
                        No {filter !== "all" ? filter : ""} treatments found.
                      </td>
                    </tr>
                  )
                  : visible.map(t => (
                    <tr key={t.id} style={{ borderBottom: "1px solid #F0EBE3" }}>
                      {/* Name + desc */}
                      <td style={td}>
                        <p style={{ fontSize: 15, fontFamily: "Cormorant Garamond, serif", marginBottom: 2 }}>
                          {t.name}
                        </p>
                        {t.description && (
                          <p style={{ fontSize: 12, color: "#8A8278", lineHeight: 1.4 }}>
                            {t.description.length > 70
                              ? t.description.slice(0, 70) + "…"
                              : t.description}
                          </p>
                        )}
                      </td>

                      {/* Category */}
                      <td style={{ ...td, color: "#8A8278" }}>
                        {t.category ? (
                          <span style={{
                            fontSize: 11, padding: "3px 10px",
                            background: "#F0EBE8", color: "#7A4A30",
                          }}>
                            {t.category}
                          </span>
                        ) : "—"}
                      </td>

                      {/* Duration */}
                      <td style={{ ...td, color: "#8A8278" }}>
                        {formatDuration(t.duration)}
                      </td>

                      {/* Price */}
                      <td style={{ ...td, fontFamily: "Cormorant Garamond, serif", fontSize: 18 }}>
                        {formatINR(t.price)}
                      </td>

                      {/* Active toggle */}
                      <td style={td}>
                        <button
                          onClick={() => handleToggleActive(t)}
                          style={{
                            padding: "4px 12px", fontSize: 11, letterSpacing: 0.5,
                            border: "none", cursor: "pointer",
                            background: t.isActive ? "#4A6E4E18" : "#E8E2D9",
                            color:      t.isActive ? "#4A6E4E"   : "#8A8278",
                          }}
                        >
                          {t.isActive ? "Active" : "Inactive"}
                        </button>
                      </td>

                      {/* Actions */}
                      <td style={td}>
                        <div style={{ display: "flex", gap: 8 }}>
                          <button onClick={() => openEdit(t)} style={{
                            padding: "6px 14px", fontSize: 12,
                            border: "1px solid #E8E2D9", background: "transparent",
                            cursor: "pointer",
                          }}>
                            Edit
                          </button>
                          <button onClick={() => setToDelete(t)} style={{
                            padding: "6px 14px", fontSize: 12,
                            border: "1px solid #E8E2D9", background: "transparent",
                            color: "#9E3A3A", cursor: "pointer",
                          }}>
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
              }
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {modal && (
        <TreatmentModal
          editing={editing}
          onSave={handleSave}
          onClose={closeModal}
          saving={saving}
        />
      )}

      {/* Delete confirm */}
      {toDelete && (
        <div style={{
          position: "fixed", inset: 0, zIndex: 200,
          background: "rgba(0,0,0,0.45)",
          display: "flex", alignItems: "center", justifyContent: "center", padding: 24,
        }}>
          <div style={{ background: "#fff", padding: "36px 40px", maxWidth: 400, width: "100%" }}>
            <h3 style={{ fontFamily: "Cormorant Garamond, serif", fontSize: 22, marginBottom: 12 }}>
              Delete Treatment?
            </h3>
            <p style={{ fontSize: 14, color: "#8A8278", marginBottom: 6 }}>
              This will permanently remove:
            </p>
            <p style={{ fontSize: 15, fontWeight: 500, marginBottom: 4 }}>{toDelete.name}</p>
            <p style={{ fontSize: 13, color: "#8A8278", marginBottom: 28 }}>
              {formatINR(toDelete.price)} · {formatDuration(toDelete.duration)}
            </p>
            <div style={{ display: "flex", gap: 12, justifyContent: "flex-end" }}>
              <button onClick={() => setToDelete(null)} style={{
                padding: "10px 24px", fontSize: 13,
                border: "1px solid #E8E2D9", background: "transparent", cursor: "pointer",
              }}>Cancel</button>
              <button onClick={handleDelete} disabled={deleting} style={{
                padding: "10px 24px", fontSize: 13,
                background: "#9E3A3A", color: "#fff", border: "none",
                cursor: "pointer", opacity: deleting ? 0.6 : 1,
              }}>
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
