"use client";
import { useState, useEffect, useCallback } from "react";
import { apiFetch } from "../../../lib/api";

// ── Types ─────────────────────────────────────────────────────
type CmsTab = "home" | "treatment" | "doctor" | "about" | "contact" | "reviews";
type PageContent = Record<string, any>;

interface PatientReview {
  id:        string;
  name:      string;
  text:      string;
  rating:    number;
  approved:  boolean;
  createdAt: string;
}

interface CmsDoc {
  id:      string;
  page:    CmsTab;
  content: PageContent;
}

// ── API helpers ───────────────────────────────────────────────
const loadAll = () =>
  apiFetch<{ data: CmsDoc[] }>("/api/admin/cms").then(r => r.data);

const savePage = (tab: CmsTab, content: PageContent) =>
  apiFetch<{ data: CmsDoc }>(`/api/admin/cms/${tab}`, {
    method: "PUT", body: JSON.stringify(content),
  }).then(r => r.data);

const approveReview = (reviewId: string) =>
  apiFetch<{ data: any }>(`/api/admin/cms/reviews/${reviewId}/approve`, { method: "PATCH" });

const deleteReview = (reviewId: string) =>
  apiFetch<{ message: string }>(`/api/admin/cms/reviews/${reviewId}`, { method: "DELETE" });

// ── Shared input styles ───────────────────────────────────────
const inputStyle: React.CSSProperties = {
  width: "100%", padding: "10px 14px",
  border: "1px solid #E8E2D9", outline: "none",
  fontSize: 13, fontFamily: "DM Sans, sans-serif",
  background: "#fff", color: "#1C1C1C",
};
const textareaStyle: React.CSSProperties = { ...inputStyle, resize: "vertical" as const };
const labelStyle: React.CSSProperties = {
  fontSize: 11, letterSpacing: 1, textTransform: "uppercase",
  color: "#8A8278", display: "block", marginBottom: 6,
};
const sectionTitle: React.CSSProperties = {
  fontSize: 13, fontWeight: 500, color: "#1C2B3A",
  letterSpacing: 0.3, marginBottom: 16, paddingBottom: 10,
  borderBottom: "1px solid #E8E2D9",
};

// ── Field components ──────────────────────────────────────────
function Field({ label, name, value, onChange, multiline = false, rows = 3, placeholder = "" }: {
  label: string; name: string; value: string;
  onChange: (name: string, val: string) => void;
  multiline?: boolean; rows?: number; placeholder?: string;
}) {
  return (
    <div>
      <label style={labelStyle}>{label}</label>
      {multiline
        ? <textarea value={value} rows={rows} placeholder={placeholder} onChange={e => onChange(name, e.target.value)} style={textareaStyle} />
        : <input value={value} placeholder={placeholder} onChange={e => onChange(name, e.target.value)} style={inputStyle} />
      }
    </div>
  );
}

function StatRow({ index, value, label, onChangeValue, onChangeLabel, onRemove }: {
  index: number; value: string; label: string;
  onChangeValue: (i: number, v: string) => void;
  onChangeLabel: (i: number, v: string) => void;
  onRemove: (i: number) => void;
}) {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 32px", gap: 10, alignItems: "end" }}>
      <div>
        {index === 0 && <label style={labelStyle}>Value</label>}
        <input value={value} placeholder="15+" onChange={e => onChangeValue(index, e.target.value)} style={inputStyle} />
      </div>
      <div>
        {index === 0 && <label style={labelStyle}>Label</label>}
        <input value={label} placeholder="Years Experience" onChange={e => onChangeLabel(index, e.target.value)} style={inputStyle} />
      </div>
      <button onClick={() => onRemove(index)} style={{ height: 38, width: 32, border: "1px solid #E8E2D9", background: "transparent", color: "#9E3A3A", cursor: "pointer", fontSize: 14 }}>✕</button>
    </div>
  );
}

function FeatureRow({ index, title, content, onChangeTitle, onChangeContent, onRemove }: {
  index: number; title: string; content: string;
  onChangeTitle: (i: number, v: string) => void;
  onChangeContent: (i: number, v: string) => void;
  onRemove: (i: number) => void;
}) {
  return (
    <div style={{ padding: "16px", border: "1px solid #E8E2D9", background: "#FAFAF8", position: "relative" }}>
      <button onClick={() => onRemove(index)} style={{ position: "absolute", top: 12, right: 12, border: "1px solid #E8E2D9", background: "transparent", color: "#9E3A3A", cursor: "pointer", fontSize: 12, padding: "2px 8px" }}>Remove</button>
      <div style={{ marginBottom: 10 }}>
        <label style={labelStyle}>Feature Title</label>
        <input value={title} placeholder="Quality Assurance" onChange={e => onChangeTitle(index, e.target.value)} style={inputStyle} />
      </div>
      <div>
        <label style={labelStyle}>Description</label>
        <textarea value={content} rows={2} placeholder="Brief description…" onChange={e => onChangeContent(index, e.target.value)} style={textareaStyle} />
      </div>
    </div>
  );
}

// ── Tab editors ───────────────────────────────────────────────
function HomeTab({ data, onChange }: { data: PageContent; onChange: (d: PageContent) => void }) {
  const set = (k: string, v: string) => onChange({ ...data, [k]: v });
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <p style={sectionTitle}>Hero Section</p>
      <Field label="Hero Title"      name="heroTitle"    value={data.heroTitle    ?? ""} onChange={set} placeholder="Your Smile, Our Priority" />
      <Field label="Hero Subtitle"   name="heroSubtitle" value={data.heroSubtitle ?? ""} onChange={set} placeholder="World-class dental care in Bangalore." />
      <Field label="CTA Button Text" name="ctaText"      value={data.ctaText     ?? ""} onChange={set} placeholder="Book Appointment" />
      <p style={{ ...sectionTitle, marginTop: 8 }}>Sections</p>
      <Field label="Treatments Heading" name="treatmentsHeading" value={data.treatmentsHeading ?? ""} onChange={set} placeholder="Treatments Tailored to Your Needs" />
      <Field label="Doctors Heading"    name="doctorsHeading"    value={data.doctorsHeading    ?? ""} onChange={set} placeholder="Expert Professionals Dedicated to Your Care" />
      <p style={{ ...sectionTitle, marginTop: 8 }}>Footer</p>
      <Field label="Footer Tagline" name="footerTagline" value={data.footerTagline ?? ""} onChange={set} placeholder="© 2026 DentalHub. All rights reserved." />
    </div>
  );
}

function TreatmentTab({ data, onChange }: { data: PageContent; onChange: (d: PageContent) => void }) {
  const set = (k: string, v: string) => onChange({ ...data, [k]: v });
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <p style={sectionTitle}>Treatments Page Banner</p>
      <Field label="Page Title"    name="pageTitle"    value={data.pageTitle    ?? ""} onChange={set} placeholder="Treatments Tailored to Your Needs" />
      <Field label="Page Subtitle" name="pageSubtitle" value={data.pageSubtitle ?? ""} onChange={set} multiline placeholder="From routine check-ups to complete smile transformations…" />
      <p style={{ ...sectionTitle, marginTop: 8 }}>CTA Section</p>
      <Field label="CTA Title"   name="ctaTitle"   value={data.ctaTitle   ?? ""} onChange={set} placeholder="Not sure which treatment you need?" />
      <Field label="CTA Subtitle" name="ctaSubtitle" value={data.ctaSubtitle ?? ""} onChange={set} placeholder="Book a check-up and our team will guide you." />
      <Field label="CTA Button"   name="ctaButton"   value={data.ctaButton   ?? ""} onChange={set} placeholder="Book a Consultation" />
    </div>
  );
}

function DoctorTab({ data, onChange }: { data: PageContent; onChange: (d: PageContent) => void }) {
  const set = (k: string, v: string) => onChange({ ...data, [k]: v });
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <p style={sectionTitle}>Doctors Page Banner</p>
      <Field label="Page Title"    name="pageTitle"    value={data.pageTitle    ?? ""} onChange={set} placeholder="Expert Professionals Dedicated to Your Care" />
      <Field label="Page Subtitle" name="pageSubtitle" value={data.pageSubtitle ?? ""} onChange={set} multiline placeholder="Our team combines clinical expertise with genuine care…" />
      <p style={{ ...sectionTitle, marginTop: 8 }}>CTA Section</p>
      <Field label="CTA Title"  name="ctaTitle"  value={data.ctaTitle  ?? ""} onChange={set} placeholder="Ready to meet your dentist?" />
      <Field label="CTA Button" name="ctaButton" value={data.ctaButton ?? ""} onChange={set} placeholder="Book an Appointment" />
    </div>
  );
}

function AboutTab({ data, onChange }: { data: PageContent; onChange: (d: PageContent) => void }) {
  const set = (k: string, v: string) => onChange({ ...data, [k]: v });
  const stats: { value: string; label: string }[] = data.stats ?? [
    { value: "15+", label: "Years Experience" },
    { value: "80+", label: "Client Satisfaction" },
    { value: "25",  label: "Team Members" },
    { value: "10+", label: "Specializations" },
  ];
  const features: { title: string; content: string }[] = data.features ?? [
    { title: "Quality Assurance", content: "" },
    { title: "Competitive Pricing", content: "" },
    { title: "24/7 Support", content: "" },
  ];
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <p style={sectionTitle}>Hero Banner</p>
      <Field label="Banner Title"    name="bannerTitle"    value={data.bannerTitle    ?? ""} onChange={set} placeholder="Caring for Smiles Since 2010" />
      <Field label="Banner Subtitle" name="bannerSubtitle" value={data.bannerSubtitle ?? ""} onChange={set} placeholder="Our Story" />
      <p style={{ ...sectionTitle, marginTop: 8 }}>Our Story</p>
      <Field label="Story Heading" name="storyHeading" value={data.storyHeading ?? ""} onChange={set} placeholder="Built on Trust, Driven by Excellence" />
      <Field label="Story Content" name="storyContent" value={data.storyContent ?? ""} onChange={set} multiline rows={5} placeholder="DentalHub was founded with a simple belief…" />
      <Field label="Founder Name"  name="founderName"  value={data.founderName  ?? ""} onChange={set} placeholder="Dr. Priya Sharma, Founder" />
      <p style={{ ...sectionTitle, marginTop: 8 }}>Fast Facts</p>
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {stats.map((s, i) => (
          <StatRow key={i} index={i} value={s.value} label={s.label}
            onChangeValue={(idx, v) => { const n = stats.map((x, j) => j === idx ? { ...x, value: v } : x); onChange({ ...data, stats: n }); }}
            onChangeLabel={(idx, v) => { const n = stats.map((x, j) => j === idx ? { ...x, label: v } : x); onChange({ ...data, stats: n }); }}
            onRemove={idx => onChange({ ...data, stats: stats.filter((_, j) => j !== idx) })}
          />
        ))}
        <button onClick={() => onChange({ ...data, stats: [...stats, { value: "", label: "" }] })}
          style={{ padding: "8px 16px", border: "1px dashed #B0A89E", background: "transparent", cursor: "pointer", fontSize: 12, color: "#8A8278" }}>
          + Add Stat
        </button>
      </div>
      <p style={{ ...sectionTitle, marginTop: 8 }}>Why Choose Us</p>
      <Field label="Section Title" name="whyTitle" value={data.whyTitle ?? ""} onChange={set} placeholder="Why Choose DentalHub?" />
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {features.map((f, i) => (
          <FeatureRow key={i} index={i} title={f.title} content={f.content}
            onChangeTitle={(idx, v) => { const n = features.map((x, j) => j === idx ? { ...x, title: v } : x); onChange({ ...data, features: n }); }}
            onChangeContent={(idx, v) => { const n = features.map((x, j) => j === idx ? { ...x, content: v } : x); onChange({ ...data, features: n }); }}
            onRemove={idx => onChange({ ...data, features: features.filter((_, j) => j !== idx) })}
          />
        ))}
        <button onClick={() => onChange({ ...data, features: [...features, { title: "", content: "" }] })}
          style={{ padding: "8px 16px", border: "1px dashed #B0A89E", background: "transparent", cursor: "pointer", fontSize: 12, color: "#8A8278" }}>
          + Add Feature
        </button>
      </div>
    </div>
  );
}

function ContactTab({ data, onChange }: { data: PageContent; onChange: (d: PageContent) => void }) {
  const set = (k: string, v: string) => onChange({ ...data, [k]: v });
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <p style={sectionTitle}>Hero</p>
      <Field label="Page Title"    name="pageTitle"    value={data.pageTitle    ?? ""} onChange={set} placeholder="We'd Love to Hear From You" />
      <Field label="Page Subtitle" name="pageSubtitle" value={data.pageSubtitle ?? ""} onChange={set} multiline placeholder="Have a question or want to book an appointment?" />
      <p style={{ ...sectionTitle, marginTop: 8 }}>Contact Details</p>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
        <Field label="Phone"         name="phone"        value={data.phone        ?? ""} onChange={set} placeholder="+91 9990001234" />
        <Field label="Email"         name="email"        value={data.email        ?? ""} onChange={set} placeholder="contact@dentalhub.com" />
        <Field label="Location"      name="location"     value={data.location     ?? ""} onChange={set} placeholder="Bangalore, Karnataka" />
        <Field label="Working Hours" name="workingHours" value={data.workingHours ?? ""} onChange={set} placeholder="Mon–Sat, 9am–6pm" />
      </div>
      <p style={{ ...sectionTitle, marginTop: 8 }}>Social Media</p>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
        <Field label="Instagram URL" name="instagram" value={data.instagram ?? ""} onChange={set} placeholder="https://instagram.com/dentalhub" />
        <Field label="Facebook URL"  name="facebook"  value={data.facebook  ?? ""} onChange={set} placeholder="https://facebook.com/dentalhub" />
        <Field label="Twitter URL"   name="twitter"   value={data.twitter   ?? ""} onChange={set} placeholder="https://twitter.com/dentalhub" />
        <Field label="YouTube URL"   name="youtube"   value={data.youtube   ?? ""} onChange={set} placeholder="https://youtube.com/@dentalhub" />
      </div>
      <p style={{ ...sectionTitle, marginTop: 8 }}>Map</p>
      <Field label="Google Maps Embed URL" name="mapEmbedUrl" value={data.mapEmbedUrl ?? ""} onChange={set} placeholder="https://www.google.com/maps/embed?pb=…" />
      <p style={{ fontSize: 12, color: "#8A8278", marginTop: -12 }}>
        Go to Google Maps → Share → Embed a map → copy the src URL only.
      </p>
    </div>
  );
}

// ── Reviews tab — moderation queue ───────────────────────────
// onModerate updates content without marking the tab dirty (used for approve/delete)
function ReviewsTab({
  data, onChange, onModerate,
}: { data: PageContent; onChange: (d: PageContent) => void; onModerate: (d: PageContent) => void }) {
  const set = (k: string, v: string) => onChange({ ...data, [k]: v });

  const allReviews: PatientReview[] = data.reviews ?? [];
  const pending   = allReviews.filter(r => r.approved === false);
  const approved  = allReviews.filter(r => r.approved !== false);

  const [approving, setApproving] = useState<string | null>(null);
  const [deleting,  setDeleting]  = useState<string | null>(null);
  const [modError,  setModError]  = useState("");

  const handleApprove = async (reviewId: string) => {
    setApproving(reviewId);
    setModError("");
    try {
      await approveReview(reviewId);
      // Update local state optimistically
      const updated = allReviews.map(r => r.id === reviewId ? { ...r, approved: true } : r);
      onModerate({ ...data, reviews: updated });  // does NOT set dirty
    } catch { setModError("Failed to approve review."); }
    finally   { setApproving(null); }
  };

  const handleDelete = async (reviewId: string) => {
    setDeleting(reviewId);
    setModError("");
    try {
      await deleteReview(reviewId);
      const updated = allReviews.filter(r => r.id !== reviewId);
      onModerate({ ...data, reviews: updated });  // does NOT set dirty
    } catch { setModError("Failed to delete review."); }
    finally   { setDeleting(null); }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      {/* Section heading fields */}
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <p style={sectionTitle}>Section Heading (shown on homepage)</p>
        <Field label="Section Title"    name="sectionTitle"    value={data.sectionTitle    ?? ""} onChange={set} placeholder="What Our Patients Say" />
        <Field label="Section Subtitle" name="sectionSubtitle" value={data.sectionSubtitle ?? ""} onChange={set} placeholder="Real experiences from real patients." />
      </div>

      {modError && (
        <div style={{ background: "#9E3A3A14", border: "1px solid #9E3A3A44", color: "#9E3A3A", padding: "12px 16px", fontSize: 13, borderRadius: 4 }}>
          {modError}
        </div>
      )}

      {/* Pending reviews */}
      <div>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
          <p style={{ ...sectionTitle, marginBottom: 0, borderBottom: "none" }}>Pending Approval</p>
          {pending.length > 0 && (
            <span style={{ fontSize: 11, padding: "2px 8px", background: "#B0703018", color: "#B07030", borderRadius: 100, fontWeight: 600 }}>
              {pending.length}
            </span>
          )}
        </div>

        {pending.length === 0 ? (
          <div style={{ padding: "24px", background: "#F8F5F0", textAlign: "center", fontSize: 14, color: "#8A8278" }}>
            No pending reviews. New patient submissions will appear here.
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {pending.map(r => (
              <div key={r.id} style={{ padding: "16px 18px", border: "1px solid #E8E2D9", background: "#FFFBF0" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10 }}>
                  <div>
                    <p style={{ fontSize: 14, fontWeight: 500, marginBottom: 2 }}>{r.name}</p>
                    <div style={{ display: "flex", gap: 2 }}>
                      {[1,2,3,4,5].map(s => <span key={s} style={{ color: s <= r.rating ? "#F59E0B" : "#E8E2D9", fontSize: 14 }}>★</span>)}
                    </div>
                    <p style={{ fontSize: 11, color: "#8A8278", marginTop: 4 }}>
                      {r.createdAt ? new Date(r.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : ""}
                    </p>
                  </div>
                  <div style={{ display: "flex", gap: 8 }}>
                    <button onClick={() => handleApprove(r.id)} disabled={approving === r.id}
                      style={{ padding: "6px 14px", fontSize: 12, background: "#4A6E4E", color: "#fff", border: "none", cursor: "pointer", opacity: approving === r.id ? 0.6 : 1 }}>
                      {approving === r.id ? "…" : "Approve"}
                    </button>
                    <button onClick={() => handleDelete(r.id)} disabled={deleting === r.id}
                      style={{ padding: "6px 14px", fontSize: 12, background: "transparent", color: "#9E3A3A", border: "1px solid #E8E2D9", cursor: "pointer", opacity: deleting === r.id ? 0.6 : 1 }}>
                      {deleting === r.id ? "…" : "Delete"}
                    </button>
                  </div>
                </div>
                <p style={{ fontSize: 13, color: "#5A5248", lineHeight: 1.7 }}>"{r.text}"</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Approved reviews */}
      <div>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
          <p style={{ ...sectionTitle, marginBottom: 0, borderBottom: "none" }}>Published Reviews</p>
          <span style={{ fontSize: 11, padding: "2px 8px", background: "#4A6E4E18", color: "#4A6E4E", borderRadius: 100, fontWeight: 600 }}>
            {approved.length}
          </span>
        </div>

        {approved.length === 0 ? (
          <div style={{ padding: "24px", background: "#F8F5F0", textAlign: "center", fontSize: 14, color: "#8A8278" }}>
            No approved reviews yet.
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {approved.map(r => (
              <div key={r.id} style={{ padding: "14px 18px", border: "1px solid #E8E2D9", background: "#FAFAF8", display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 16 }}>
                <div style={{ flex: 1 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                    <p style={{ fontSize: 14, fontWeight: 500 }}>{r.name}</p>
                    <div style={{ display: "flex", gap: 2 }}>
                      {[1,2,3,4,5].map(s => <span key={s} style={{ color: s <= r.rating ? "#F59E0B" : "#E8E2D9", fontSize: 12 }}>★</span>)}
                    </div>
                    <span style={{ fontSize: 11, padding: "2px 6px", background: "#4A6E4E18", color: "#4A6E4E", borderRadius: 4 }}>Published</span>
                  </div>
                  <p style={{ fontSize: 13, color: "#5A5248", lineHeight: 1.6 }}>"{r.text}"</p>
                </div>
                <button onClick={() => handleDelete(r.id)} disabled={deleting === r.id}
                  style={{ padding: "5px 12px", fontSize: 11, background: "transparent", color: "#9E3A3A", border: "1px solid #E8E2D9", cursor: "pointer", flexShrink: 0, opacity: deleting === r.id ? 0.6 : 1 }}>
                  Delete
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Info note */}
      <div style={{ padding: "14px 16px", background: "#E8EDF0", fontSize: 12, color: "#30507A", borderRadius: 4 }}>
        <strong>ℹ️ How patient reviews work:</strong> Patients submit reviews at <code>/reviews</code> on the website. New submissions appear in "Pending Approval" above. Approve to publish them, delete to remove.
      </div>
    </div>
  );
}

// ── Tab config ────────────────────────────────────────────────
const TABS: { key: CmsTab; label: string; description: string }[] = [
  { key: "home",      label: "Home",      description: "Hero, section headings, footer" },
  { key: "treatment", label: "Treatment", description: "Treatments listing page" },
  { key: "doctor",    label: "Doctor",    description: "Doctors listing page" },
  { key: "about",     label: "About",     description: "Story, stats, why us" },
  { key: "contact",   label: "Contact",   description: "Phone, email, social, map" },
  { key: "reviews",   label: "Reviews",   description: "Moderate patient reviews" },
];

// ── Page ──────────────────────────────────────────────────────
export default function CmsPage() {
  const [activeTab, setActiveTab] = useState<CmsTab>("home");
  const [content,   setContent]   = useState<Record<CmsTab, PageContent>>({
    home: {}, treatment: {}, doctor: {}, about: {}, contact: {}, reviews: {},
  });

  const [dirty,     setDirty]     = useState<Record<CmsTab, boolean>>({
    home: false, treatment: false, doctor: false, about: false, contact: false, reviews: false,
  });
  const [loading,   setLoading]   = useState(true);
  const [saving,    setSaving]    = useState(false);
  const [saveMsg,   setSaveMsg]   = useState("");
  const [error,     setError]     = useState("");

  useEffect(() => {
    setLoading(true);
    loadAll()
      .then(docs => {
        const merged: Record<CmsTab, PageContent> = {
          home: {}, treatment: {}, doctor: {}, about: {}, contact: {}, reviews: {},
        };
        docs.forEach(doc => { merged[doc.page] = doc.content ?? {}; });
        setContent(merged);

      })
      .catch(() => setError("Failed to load CMS content."))
      .finally(() => setLoading(false));
  }, []);

  const handleChange = useCallback((data: PageContent) => {
    setContent(prev => ({ ...prev, [activeTab]: data }));
    setDirty(prev => ({ ...prev, [activeTab]: true }));
    setSaveMsg("");
  }, [activeTab]);

  const handleSave = async () => {
    setSaving(true);
    setError("");
    setSaveMsg("");
    try {
      // For reviews tab, save only section meta (sectionTitle, sectionSubtitle)
      // Reviews array is managed via approve/delete endpoints, not PUT
      const dataToSave = activeTab === "reviews"
        ? { sectionTitle: content.reviews.sectionTitle, sectionSubtitle: content.reviews.sectionSubtitle }
        : content[activeTab];

      await savePage(activeTab, dataToSave);
      setDirty(prev => ({ ...prev, [activeTab]: false }));
      setSaveMsg("Saved successfully");
      setTimeout(() => setSaveMsg(""), 3000);
    } catch (e: any) {
      setError(e.message || "Failed to save.");
    } finally {
      setSaving(false);
    }
  };

  const tabIsDirty = dirty[activeTab];
  const anyDirty   = Object.values(dirty).some(Boolean);

  return (
    <div>
      {/* Header */}
      <div style={{ marginBottom: 24, display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <h1 style={{ fontSize: 28, fontFamily: "Cormorant Garamond, serif", fontWeight: 400 }}>Content Management</h1>
          <p style={{ fontSize: 13, color: "#8A8278", marginTop: 4 }}>
            Edit page content for your patient-facing website.
          </p>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          {saveMsg && <span style={{ fontSize: 13, color: "#4A6E4E" }}>✓ {saveMsg}</span>}
          {anyDirty && !saving && !saveMsg && <span style={{ fontSize: 12, color: "#B07030" }}>Unsaved changes</span>}
          {/* Only show Save for non-reviews tabs (reviews uses approve/delete) */}
          {activeTab !== "reviews" && (
            <button onClick={handleSave} disabled={saving || !tabIsDirty} style={{
              padding: "10px 28px", fontSize: 13, letterSpacing: 0.5,
              background: tabIsDirty ? "#1C2B3A" : "#E8E2D9",
              color:      tabIsDirty ? "#fff"    : "#B0A89E",
              border: "none", cursor: (saving || !tabIsDirty) ? "not-allowed" : "pointer",
            }}>
              {saving ? "Saving…" : "Save Changes"}
            </button>
          )}
        </div>
      </div>

      {error && (
        <div style={{ background: "#9E3A3A14", border: "1px solid #9E3A3A44", color: "#9E3A3A", padding: "14px 18px", fontSize: 13, marginBottom: 20 }}>
          {error}
        </div>
      )}

      <div style={{ display: "grid", gridTemplateColumns: "220px 1fr", gap: 20, alignItems: "start" }}>

        {/* Sidebar */}
        <div style={{ background: "#fff", border: "1px solid #E8E2D9" }}>
          {TABS.map(tab => {
            const isActive = activeTab === tab.key;
            const isDirty  = dirty[tab.key];
            // Count pending reviews
            const pendingCount = tab.key === "reviews"
              ? (content.reviews.reviews ?? []).filter((r: any) => r.approved === false).length
              : 0;
            return (
              <button key={tab.key} onClick={() => setActiveTab(tab.key)} style={{
                display: "block", width: "100%", textAlign: "left",
                padding: "16px 18px",
                background: isActive ? "#F8F5F0" : "transparent",
                borderLeft: isActive ? "3px solid #1C2B3A" : "3px solid transparent",
                border: "none", borderBottom: "1px solid #F0EBE3",
                cursor: "pointer", transition: "all 0.12s",
              }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{ fontSize: 13, fontWeight: isActive ? 500 : 400, color: isActive ? "#1C2B3A" : "#5A5248" }}>
                    {tab.label}
                  </span>
                  <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                    {pendingCount > 0 && (
                      <span style={{ fontSize: 10, padding: "1px 6px", background: "#B07030", color: "#fff", borderRadius: 100, fontWeight: 700 }}>
                        {pendingCount}
                      </span>
                    )}
                    {isDirty && <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#B07030", display: "inline-block" }} />}
                  </div>
                </div>
                <span style={{ fontSize: 11, color: "#B0A89E", marginTop: 3, display: "block" }}>{tab.description}</span>
              </button>
            );
          })}
        </div>

        {/* Content panel */}
        <div style={{ background: "#fff", border: "1px solid #E8E2D9", padding: "28px 32px" }}>
          <div style={{ marginBottom: 28, paddingBottom: 18, borderBottom: "1px solid #E8E2D9" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <h2 style={{ fontFamily: "Cormorant Garamond, serif", fontSize: 22, fontWeight: 400 }}>
                  {TABS.find(t => t.key === activeTab)?.label} Page
                </h2>
                <p style={{ fontSize: 12, color: "#8A8278", marginTop: 4 }}>
                  {TABS.find(t => t.key === activeTab)?.description}
                </p>
              </div>
              {tabIsDirty && activeTab !== "reviews" && (
                <span style={{ fontSize: 11, padding: "4px 12px", background: "#B0703018", color: "#B07030", letterSpacing: 0.5 }}>
                  Unsaved
                </span>
              )}
            </div>
          </div>

          {loading ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              {[1, 2, 3, 4].map(i => (
                <div key={i}>
                  <div style={{ height: 11, width: 80, background: "#E8E2D9", borderRadius: 2, marginBottom: 8 }} />
                  <div style={{ height: 38, background: "#F0EBE3", borderRadius: 2 }} />
                </div>
              ))}
            </div>
          ) : (
            <>
              {activeTab === "home"      && <HomeTab      data={content.home}      onChange={handleChange} />}
              {activeTab === "treatment" && <TreatmentTab data={content.treatment} onChange={handleChange} />}
              {activeTab === "doctor"    && <DoctorTab    data={content.doctor}    onChange={handleChange} />}
              {activeTab === "about"     && <AboutTab     data={content.about}     onChange={handleChange} />}
              {activeTab === "contact"   && <ContactTab   data={content.contact}   onChange={handleChange} />}
              {activeTab === "reviews"   && (
                <ReviewsTab
                  data={content.reviews}
                  onChange={handleChange}
                  onModerate={data => setContent(prev => ({ ...prev, reviews: data }))}
                />
              )}
            </>
          )}

          {/* Bottom save bar — not shown for reviews tab */}
          {!loading && activeTab !== "reviews" && (
            <div style={{ marginTop: 36, paddingTop: 20, borderTop: "1px solid #E8E2D9", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <p style={{ fontSize: 12, color: "#8A8278" }}>Changes save only to this tab. Each tab saves independently.</p>
              <button onClick={handleSave} disabled={saving || !tabIsDirty} style={{
                padding: "10px 28px", fontSize: 13,
                background: tabIsDirty ? "#1C2B3A" : "#E8E2D9",
                color:      tabIsDirty ? "#fff"    : "#B0A89E",
                border: "none", cursor: (saving || !tabIsDirty) ? "not-allowed" : "pointer",
              }}>
                {saving ? "Saving…" : "Save Changes"}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
