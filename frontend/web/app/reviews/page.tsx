"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import Nav    from "../../components/Nav";
import Footer from "../../components/Footer";
import { getApprovedReviews, submitReview, PatientReview } from "../../lib/api";

export default function ReviewsPage() {
  const [reviews, setReviews]   = useState<PatientReview[]>([]);
  const [loading, setLoading]   = useState(true);
  const [form,    setForm]      = useState({ name: "", text: "", rating: 5 });
  const [sending, setSending]   = useState(false);
  const [sent,    setSent]      = useState(false);
  const [error,   setError]     = useState("");

  useEffect(() => {
    getApprovedReviews()
      .then(setReviews)
      .finally(() => setLoading(false));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.text.trim()) return;
    setSending(true);
    setError("");
    try {
      await submitReview({ name: form.name.trim(), text: form.text.trim(), rating: form.rating });
      setSent(true);
    } catch (err: any) {
      setError(err.message || "Failed to submit. Please try again.");
    } finally {
      setSending(false);
    }
  };

  const inputStyle: React.CSSProperties = {
    width: "100%", padding: "12px 16px", fontSize: 14,
    border: "1px solid #E2E8F0", borderRadius: 8, outline: "none",
    fontFamily: "Inter, sans-serif", background: "#fff", color: "#0F172A",
  };

  return (
    <div style={{ background: "#fff", minHeight: "100vh" }}>
      <Nav />

      {/* Hero */}
      <section style={{ background: "linear-gradient(135deg, #EFF6FF 0%, #E0F2FE 60%, #F0F9FF 100%)", padding: "140px 5vw 60px" }}>
        <div style={{ display: "inline-flex", alignItems: "center", gap: 8, background: "#E0F2FE", borderRadius: 100, padding: "6px 16px", marginBottom: 24 }}>
          <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#0EA5E9" }} />
          <span style={{ fontSize: 13, fontWeight: 500, color: "#0369A1" }}>Patient Reviews</span>
        </div>
        <h1 style={{ fontSize: "clamp(32px, 5vw, 60px)", color: "#0F172A", marginBottom: 16 }}>
          Real Stories from<br /><span style={{ color: "#0EA5E9" }}>Real Patients</span>
        </h1>
        <p style={{ fontSize: 16, color: "#475569", maxWidth: 480, lineHeight: 1.8 }}>
          Your experience matters. Share your story to help others make informed decisions about their dental health.
        </p>
      </section>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1.4fr", gap: 60, padding: "80px 5vw", alignItems: "start" }}>

        {/* ── Submit form ── */}
        <div style={{ position: "sticky", top: 88 }}>
          {sent ? (
            <div style={{ background: "#F0FDF4", border: "1px solid #BBF7D0", borderRadius: 16, padding: "48px 36px", textAlign: "center" }}>
              <div style={{ width: 64, height: 64, borderRadius: "50%", background: "#22C55E", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 28, color: "#fff", margin: "0 auto 20px" }}>✓</div>
              <h3 style={{ fontSize: 22, color: "#0F172A", marginBottom: 10 }}>Thank You!</h3>
              <p style={{ fontSize: 15, color: "#475569", lineHeight: 1.7, marginBottom: 24 }}>
                Your review has been submitted and is pending approval. It will appear once our team reviews it.
              </p>
              <button onClick={() => { setSent(false); setForm({ name: "", text: "", rating: 5 }); }} style={{
                background: "#0EA5E9", color: "#fff", padding: "10px 24px",
                fontSize: 14, fontWeight: 500, border: "none", borderRadius: 8, cursor: "pointer",
              }}>
                Submit Another
              </button>
            </div>
          ) : (
            <div style={{ background: "#F8FAFC", border: "1px solid #E2E8F0", borderRadius: 16, padding: "36px 32px" }}>
              <h2 style={{ fontSize: 22, color: "#0F172A", marginBottom: 6 }}>Share Your Experience</h2>
              <p style={{ fontSize: 14, color: "#64748B", marginBottom: 28 }}>
                Reviews are verified by our team before publishing.
              </p>

              {error && (
                <div style={{ background: "#FEE2E2", border: "1px solid #FECACA", color: "#991B1B", padding: "12px 16px", borderRadius: 8, fontSize: 14, marginBottom: 20 }}>
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 18 }}>
                <div>
                  <label style={{ fontSize: 12, fontWeight: 600, color: "#475569", display: "block", marginBottom: 6 }}>Your Name *</label>
                  <input required value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                    placeholder="Akash Sharma" style={inputStyle} />
                </div>

                {/* Star rating selector */}
                <div>
                  <label style={{ fontSize: 12, fontWeight: 600, color: "#475569", display: "block", marginBottom: 10 }}>
                    Your Rating *
                  </label>
                  <div style={{ display: "flex", gap: 8 }}>
                    {[1,2,3,4,5].map(star => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setForm(f => ({ ...f, rating: star }))}
                        style={{
                          fontSize: 32, background: "none", border: "none", cursor: "pointer",
                          color: star <= form.rating ? "#F59E0B" : "#E2E8F0",
                          transition: "color 0.15s, transform 0.1s",
                          padding: 0, lineHeight: 1,
                        }}
                        className="starBtn"
                        /
                      >
                        ★
                      </button>
                    ))}
                    <span style={{ fontSize: 14, color: "#64748B", alignSelf: "center", marginLeft: 8 }}>
                      {["", "Poor", "Fair", "Good", "Very Good", "Excellent"][form.rating]}
                    </span>
                  </div>
                </div>

                <div>
                  <label style={{ fontSize: 12, fontWeight: 600, color: "#475569", display: "block", marginBottom: 6 }}>Your Review *</label>
                  <textarea required rows={5} value={form.text}
                    onChange={e => setForm(f => ({ ...f, text: e.target.value }))}
                    placeholder="Tell us about your experience at DentalHub…"
                    style={{ ...inputStyle, resize: "vertical" }}
                    maxLength={600}
                  />
                  <p style={{ fontSize: 11, color: "#94A3B8", marginTop: 4, textAlign: "right" }}>{form.text.length}/600</p>
                </div>

                <button type="submit" disabled={sending} style={{
                  background: "#0EA5E9", color: "#fff", padding: "14px 28px",
                  fontSize: 15, fontWeight: 600, border: "none", borderRadius: 8,
                  cursor: sending ? "not-allowed" : "pointer",
                  opacity: sending ? 0.7 : 1,
                  boxShadow: "0 4px 14px rgba(14,165,233,0.3)",
                }}>
                  {sending ? "Submitting…" : "Submit Review →"}
                </button>

                <p style={{ fontSize: 12, color: "#94A3B8", textAlign: "center" }}>
                  Your review will appear after approval (usually within 24h).
                </p>
              </form>
            </div>
          )}
        </div>

        {/* ── Approved reviews list ── */}
        <div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 28 }}>
            <h2 style={{ fontSize: 22, color: "#0F172A" }}>
              {loading ? "Loading…" : `${reviews.length} Patient Review${reviews.length !== 1 ? "s" : ""}`}
            </h2>
          </div>

          {loading ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              {[1,2,3].map(i => (
                <div key={i} style={{ height: 140, background: "#F1F5F9", borderRadius: 16, animation: "shimmer 1.4s infinite", backgroundSize: "200% 100%",
                  backgroundImage: "linear-gradient(90deg, #F1F5F9 25%, #E2E8F0 50%, #F1F5F9 75%)" }} />
              ))}
              <style>{`@keyframes shimmer{0%{background-position:200% 0}100%{background-position:-200% 0}}`}</style>
            </div>
          ) : reviews.length === 0 ? (
            <div style={{ padding: "48px", textAlign: "center", background: "#F8FAFC", borderRadius: 16, border: "1px solid #E2E8F0" }}>
              <p style={{ fontSize: 16, color: "#64748B", marginBottom: 8 }}>No reviews yet.</p>
              <p style={{ fontSize: 14, color: "#94A3B8" }}>Be the first to share your experience!</p>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
              {reviews.map((r, i) => (
                <div key={r.id || i} style={{ background: "#F8FAFC", borderRadius: 16, padding: "28px 28px", border: "1px solid #E2E8F0" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                      <div style={{ width: 44, height: 44, borderRadius: "50%", background: "#0EA5E9", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, fontWeight: 700, color: "#fff" }}>
                        {r.name.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <p style={{ fontSize: 15, fontWeight: 600, color: "#0F172A" }}>{r.name}</p>
                        <p style={{ fontSize: 12, color: "#94A3B8" }}>
                          {r.createdAt ? new Date(r.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "Verified Patient"}
                        </p>
                      </div>
                    </div>
                    <div style={{ display: "flex", gap: 2 }}>
                      {[1,2,3,4,5].map(s => (
                        <span key={s} style={{ color: s <= r.rating ? "#F59E0B" : "#E2E8F0", fontSize: 16 }}>★</span>
                      ))}
                    </div>
                  </div>
                  <p style={{ fontSize: 15, color: "#475569", lineHeight: 1.8, fontStyle: "italic" }}>
                    "{r.text}"
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>


      <style>{`
        .starBtn:hover {
          transform: scale(1.2);
        }
      `}</style>

      <Footer />
    </div>
  );
}
