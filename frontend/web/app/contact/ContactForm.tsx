"use client";
import { useState } from "react";

const inputStyle: React.CSSProperties = {
  width: "100%", padding: "12px 16px", fontSize: 14,
  border: "1px solid #E2E8F0", borderRadius: 8, outline: "none",
  fontFamily: "Inter, sans-serif", background: "#fff", color: "#0F172A",
  transition: "border-color 0.2s",
};
const labelStyle: React.CSSProperties = {
  fontSize: 12, fontWeight: 600, letterSpacing: 0.5,
  color: "#475569", display: "block", marginBottom: 6,
};

export default function ContactForm() {
  const [form, setForm] = useState({ name: "", email: "", phone: "", message: "" });
  const [sent, setSent] = useState(false);

  if (sent) return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "60px 40px", background: "#F0FDF4", borderRadius: 16, border: "1px solid #BBF7D0", textAlign: "center" }}>
      <div style={{ width: 64, height: 64, borderRadius: "50%", background: "#22C55E", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 28, color: "#fff", marginBottom: 20 }}>✓</div>
      <h3 style={{ fontSize: 22, color: "#0F172A", marginBottom: 10 }}>Message Sent!</h3>
      <p style={{ fontSize: 15, color: "#475569" }}>We'll get back to you within 24 hours.</p>
    </div>
  );

  return (
    <div style={{ background: "#F8FAFC", padding: "40px 36px", borderRadius: 16, border: "1px solid #E2E8F0" }}>
      <h2 style={{ fontSize: 24, color: "#0F172A", marginBottom: 8, fontFamily: "Playfair Display, serif" }}>Send a Message</h2>
      <p style={{ fontSize: 14, color: "#64748B", marginBottom: 28 }}>We typically respond within a few hours.</p>
      <form onSubmit={e => { e.preventDefault(); setSent(true); }} style={{ display: "flex", flexDirection: "column", gap: 18 }}>
        <div>
          <label style={labelStyle}>Full Name *</label>
          <input required value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
            placeholder="Akash Sharma" style={inputStyle} />
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
          <div>
            <label style={labelStyle}>Email</label>
            <input type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
              placeholder="you@email.com" style={inputStyle} />
          </div>
          <div>
            <label style={labelStyle}>Phone</label>
            <input value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))}
              placeholder="+91 9999999999" style={inputStyle} />
          </div>
        </div>
        <div>
          <label style={labelStyle}>Message *</label>
          <textarea required rows={5} value={form.message} onChange={e => setForm(f => ({ ...f, message: e.target.value }))}
            placeholder="How can we help you?" style={{ ...inputStyle, resize: "vertical" }} />
        </div>
        <button type="submit" style={{ background: "#0EA5E9", color: "#fff", padding: "14px 28px", fontSize: 15, fontWeight: 600, border: "none", borderRadius: 8, cursor: "pointer", boxShadow: "0 4px 14px rgba(14,165,233,0.3)" }}>
          Send Message →
        </button>
      </form>
    </div>
  );
}
