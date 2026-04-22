"use client";
import { useState, useEffect } from "react";
import {
  getDoctors, createDoctor, updateDoctor, deleteDoctor,
  Doctor,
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

type DoctorForm = {
  name: string; specialization: string; experience: string;
  bio: string; phone: string; email: string; isActive: boolean;
};

const EMPTY_FORM: DoctorForm = {
  name: "", specialization: "", experience: "",
  bio: "", phone: "", email: "", isActive: true,
};

// ── Avatar initials ───────────────────────────────────────────
const GRADIENTS = [
  "linear-gradient(135deg,#B8D4BB,#7A9E7E)",
  "linear-gradient(135deg,#BBD4C8,#7A9E90)",
  "linear-gradient(135deg,#C4D4BB,#9E9E7E)",
  "linear-gradient(135deg,#D4C4BB,#9E877A)",
];
function initials(name: string) {
  return name.split(" ").map(w => w[0]).slice(0, 2).join("").toUpperCase();
}

// ── Doctor modal ──────────────────────────────────────────────
function DoctorModal({
  editing, onSave, onClose, saving,
}: {
  editing: Doctor | null;
  onSave: (form: DoctorForm) => void;
  onClose: () => void;
  saving: boolean;
}) {
  const [form, setForm] = useState<DoctorForm>(
    editing
      ? {
          name:           editing.name,
          specialization: editing.specialization,
          experience:     String(editing.experience),
          bio:            editing.bio ?? "",
          phone:          editing.phone ?? "",
          email:          editing.email ?? "",
          isActive:       editing.isActive,
        }
      : EMPTY_FORM
  );

  const set = (k: keyof DoctorForm, v: string | boolean) =>
    setForm(f => ({ ...f, [k]: v }));

  const valid = form.name.trim() && form.specialization.trim() && form.experience.trim();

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
        {/* Modal header */}
        <div style={{
          padding: "24px 28px", borderBottom: "1px solid #E8E2D9",
          display: "flex", justifyContent: "space-between", alignItems: "center",
        }}>
          <h2 style={{ fontFamily: "Cormorant Garamond, serif", fontSize: 22, fontWeight: 400 }}>
            {editing ? "Edit Doctor" : "Add Doctor"}
          </h2>
          <button onClick={onClose} style={{
            background: "none", border: "1px solid #E8E2D9",
            width: 32, height: 32, cursor: "pointer", fontSize: 14, color: "#8A8278",
          }}>✕</button>
        </div>

        {/* Form */}
        <div style={{ padding: "24px 28px", display: "flex", flexDirection: "column", gap: 18 }}>
          <div>
            <label style={labelStyle}>Full Name *</label>
            <input value={form.name} onChange={e => set("name", e.target.value)}
              placeholder="Dr. Priya Sharma" style={inputStyle} />
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
            <div>
              <label style={labelStyle}>Specialization *</label>
              <input value={form.specialization} onChange={e => set("specialization", e.target.value)}
                placeholder="General Dentistry" style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>Experience (years) *</label>
              <input type="number" min="0" value={form.experience}
                onChange={e => set("experience", e.target.value)}
                placeholder="12" style={inputStyle} />
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
            <div>
              <label style={labelStyle}>Phone</label>
              <input value={form.phone} onChange={e => set("phone", e.target.value)}
                placeholder="+91 9999999999" style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>Email</label>
              <input type="email" value={form.email} onChange={e => set("email", e.target.value)}
                placeholder="doctor@clinic.com" style={inputStyle} />
            </div>
          </div>

          <div>
            <label style={labelStyle}>Bio</label>
            <textarea value={form.bio} onChange={e => set("bio", e.target.value)}
              placeholder="Short professional bio…" rows={3}
              style={{ ...inputStyle, resize: "vertical" }} />
          </div>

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
              {form.isActive ? "Active" : "Inactive"}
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
            {saving ? "Saving…" : editing ? "Save Changes" : "Add Doctor"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Page ──────────────────────────────────────────────────────
export default function DoctorsPage() {
  const [doctors,  setDoctors]  = useState<Doctor[]>([]);
  const [loading,  setLoading]  = useState(true);
  const [error,    setError]    = useState("");
  const [modal,    setModal]    = useState<"add" | "edit" | null>(null);
  const [editing,  setEditing]  = useState<Doctor | null>(null);
  const [saving,   setSaving]   = useState(false);
  const [toDelete, setToDelete] = useState<Doctor | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = () => {
    setLoading(true);
    getDoctors()
      .then(setDoctors)
      .catch(() => setError("Failed to load doctors."))
      .finally(() => setLoading(false));
  };
  useEffect(load, []);

  const openAdd  = () => { setEditing(null);  setModal("add"); };
  const openEdit = (d: Doctor) => { setEditing(d); setModal("edit"); };
  const closeModal = () => { setModal(null); setEditing(null); };

  const handleSave = async (form: DoctorForm) => {
    setSaving(true);
    setError("");
    const payload = {
      name:           form.name.trim(),
      specialization: form.specialization.trim(),
      experience:     Number(form.experience),
      bio:            form.bio.trim() || null,
      phone:          form.phone.trim() || null,
      email:          form.email.trim() || null,
      isActive:       form.isActive,
      image:          null,
    };
    try {
      if (editing) {
        const updated = await updateDoctor(editing.id, payload);
        setDoctors(prev => prev.map(d => d.id === editing.id ? updated : d));
      } else {
        const created = await createDoctor(payload);
        setDoctors(prev => [...prev, created]);
      }
      closeModal();
    } catch (e: any) {
      setError(e.message || "Failed to save doctor.");
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (d: Doctor) => {
    try {
      const updated = await updateDoctor(d.id, { isActive: !d.isActive });
      setDoctors(prev => prev.map(x => x.id === d.id ? updated : x));
    } catch {
      setError("Failed to update doctor status.");
    }
  };

  const handleDelete = async () => {
    if (!toDelete) return;
    setDeleting(true);
    try {
      await deleteDoctor(toDelete.id);
      setDoctors(prev => prev.filter(d => d.id !== toDelete.id));
      setToDelete(null);
    } catch {
      setError("Failed to delete doctor.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div>
      {/* Header */}
      <div style={{ marginBottom: 28, display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <h1 style={{ fontSize: 28, fontFamily: "Cormorant Garamond, serif", fontWeight: 400 }}>Doctors</h1>
          <p style={{ fontSize: 13, color: "#8A8278", marginTop: 4 }}>
            {loading ? "Loading…" : `${doctors.length} doctor${doctors.length !== 1 ? "s" : ""}`}
          </p>
        </div>
        <button onClick={openAdd} style={{
          padding: "10px 24px", fontSize: 13, letterSpacing: 0.5,
          background: "#1C2B3A", color: "#fff", border: "none", cursor: "pointer",
        }}>
          + Add Doctor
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

      {/* Cards */}
      {loading ? (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(260px,1fr))", gap: 20 }}>
          {[1, 2, 3, 4].map(i => (
            <div key={i} style={{ background: "#fff", padding: "24px" }}>
              <div style={{ width: 72, height: 72, borderRadius: "50%", background: "#E8E2D9", marginBottom: 16 }} />
              <div style={{ height: 14, background: "#E8E2D9", marginBottom: 8, borderRadius: 2 }} />
              <div style={{ height: 12, background: "#F0EBE3", width: "60%", borderRadius: 2 }} />
            </div>
          ))}
        </div>
      ) : doctors.length === 0 ? (
        <div style={{ padding: "60px", textAlign: "center", background: "#fff" }}>
          <p style={{ fontSize: 15, color: "#8A8278", marginBottom: 20 }}>No doctors added yet.</p>
          <button onClick={openAdd} style={{
            padding: "12px 28px", background: "#1C2B3A", color: "#fff",
            border: "none", cursor: "pointer", fontSize: 14,
          }}>Add First Doctor</button>
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(260px,1fr))", gap: 20 }}>
          {doctors.map((d, i) => (
            <div key={d.id} style={{
              background: "#fff", padding: "24px",
              borderTop: `3px solid ${d.isActive ? "#7A9E7E" : "#E8E2D9"}`,
              display: "flex", flexDirection: "column",
            }}>
              {/* Avatar + active badge */}
              <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 16 }}>
                <div style={{
                  width: 56, height: 56, borderRadius: "50%",
                  background: d.image ? `url(${d.image}) center/cover` : GRADIENTS[i % GRADIENTS.length],
                  display: "flex", alignItems: "center", justifyContent: "center",
                  flexShrink: 0,
                }}>
                  {!d.image && (
                    <span style={{ fontSize: 18, color: "#fff", fontFamily: "Cormorant Garamond, serif" }}>
                      {initials(d.name)}
                    </span>
                  )}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ fontSize: 16, fontFamily: "Cormorant Garamond, serif", fontWeight: 400, marginBottom: 2, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {d.name}
                  </p>
                  <p style={{ fontSize: 12, color: "#8A8278" }}>{d.specialization}</p>
                </div>
              </div>

              {/* Details */}
              <div style={{ display: "flex", gap: 20, marginBottom: 14 }}>
                <div>
                  <p style={{ fontSize: 10, letterSpacing: 1, textTransform: "uppercase", color: "#8A8278", marginBottom: 2 }}>Exp</p>
                  <p style={{ fontSize: 14, fontFamily: "Cormorant Garamond, serif" }}>{d.experience} yrs</p>
                </div>
                {d.phone && (
                  <div>
                    <p style={{ fontSize: 10, letterSpacing: 1, textTransform: "uppercase", color: "#8A8278", marginBottom: 2 }}>Phone</p>
                    <p style={{ fontSize: 13 }}>{d.phone}</p>
                  </div>
                )}
              </div>

              {d.bio && (
                <p style={{ fontSize: 12, color: "#8A8278", lineHeight: 1.6, marginBottom: 16, flex: 1 }}>
                  {d.bio.length > 100 ? d.bio.slice(0, 100) + "…" : d.bio}
                </p>
              )}

              {/* Actions */}
              <div style={{ display: "flex", gap: 8, marginTop: "auto", paddingTop: 16, borderTop: "1px solid #F0EBE3" }}>
                <button onClick={() => openEdit(d)} style={{
                  flex: 1, padding: "8px", fontSize: 12,
                  border: "1px solid #E8E2D9", background: "transparent",
                  cursor: "pointer", letterSpacing: 0.5,
                }}>
                  Edit
                </button>
                <button onClick={() => handleToggleActive(d)} style={{
                  flex: 1, padding: "8px", fontSize: 12,
                  border: "1px solid #E8E2D9", background: "transparent",
                  cursor: "pointer", letterSpacing: 0.5,
                  color: d.isActive ? "#B07030" : "#4A6E4E",
                }}>
                  {d.isActive ? "Deactivate" : "Activate"}
                </button>
                <button onClick={() => setToDelete(d)} style={{
                  padding: "8px 14px", fontSize: 12,
                  border: "1px solid #E8E2D9", background: "transparent",
                  color: "#9E3A3A", cursor: "pointer",
                }}>
                  ✕
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add/Edit modal */}
      {modal && (
        <DoctorModal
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
            <h3 style={{ fontFamily: "Cormorant Garamond, serif", fontSize: 22, marginBottom: 12 }}>Remove Doctor?</h3>
            <p style={{ fontSize: 14, color: "#8A8278", marginBottom: 6 }}>
              This will permanently remove:
            </p>
            <p style={{ fontSize: 15, fontWeight: 500, marginBottom: 4 }}>{toDelete.name}</p>
            <p style={{ fontSize: 13, color: "#8A8278", marginBottom: 28 }}>{toDelete.specialization}</p>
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
                {deleting ? "Removing…" : "Remove"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
