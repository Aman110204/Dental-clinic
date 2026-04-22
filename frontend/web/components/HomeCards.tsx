"use client";
import Link from "next/link";
import { Treatment, Doctor, PatientReview } from "../lib/types";

const DOCTOR_COLORS = ["#DBEAFE", "#E0F2FE", "#EFF6FF", "#F0F9FF"];

function formatPrice(p: number) { return `₹${p.toLocaleString("en-IN")}`; }
function formatDuration(mins: number) {
  if (mins < 60) return `${mins} min`;
  const h = Math.floor(mins / 60), m = mins % 60;
  return m ? `${h}h ${m}min` : `${h}h`;
}

export function HomeTreatmentCards({ treatments, heading }: { treatments: Treatment[]; heading: string }) {
  return (
    <section style={{ padding: "100px 5vw", background: "#F8FAFC" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 56, flexWrap: "wrap", gap: 16 }}>
        <div>
          <p style={{ fontSize: 13, fontWeight: 600, letterSpacing: 2, color: "#0EA5E9", textTransform: "uppercase", marginBottom: 12 }}>What We Offer</p>
          <h2 style={{ fontSize: "clamp(32px, 4vw, 52px)", color: "#0F172A" }}>{heading}</h2>
        </div>
        <Link href="/treatments" style={{ fontSize: 14, fontWeight: 500, color: "#0EA5E9", textDecoration: "none", border: "1px solid #0EA5E9", padding: "8px 20px", borderRadius: "8px" }}>
          View All →
        </Link>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 24 }}>
        {treatments.map((t, i) => (
          <Link key={t.id || i} href={t.id ? `/treatments/${t.id}` : "/treatments"} style={{ textDecoration: "none" }}>
            <div className="hoverCard" style={{
              background: i === 1 ? "linear-gradient(135deg, #0EA5E9 0%, #0369A1 100%)" : "#fff",
              borderRadius: 16, padding: "40px 32px", height: "100%", display: "flex", flexDirection: "column",
              border: i === 1 ? "none" : "1px solid #E2E8F0",
              boxShadow: i === 1 ? "0 8px 32px rgba(14,165,233,0.30)" : "0 2px 12px rgba(0,0,0,0.04)",
              transition: "transform 0.2s, box-shadow 0.2s", cursor: "pointer",
            }}>
              <div style={{ display: "inline-flex", padding: "6px 12px", borderRadius: 100, background: i === 1 ? "rgba(255,255,255,0.2)" : "#E0F2FE", fontSize: 11, fontWeight: 600, letterSpacing: 1.5, textTransform: "uppercase", marginBottom: 20, color: i === 1 ? "#fff" : "#0369A1", alignSelf: "flex-start" }}>
                {t.category || "Treatment"}
              </div>
              <p style={{ fontSize: 12, letterSpacing: 1, textTransform: "uppercase", opacity: 0.7, marginBottom: 14, color: i === 1 ? "#fff" : "#64748B" }}>{formatDuration(t.duration)}</p>
              <h3 style={{ fontSize: 24, marginBottom: 12, fontWeight: 600, lineHeight: 1.25, color: i === 1 ? "#fff" : "#0F172A" }}>{t.name}</h3>
              <p style={{ fontSize: 14, lineHeight: 1.8, marginBottom: 28, flex: 1, color: i === 1 ? "rgba(255,255,255,0.85)" : "#475569" }}>{t.description}</p>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "auto" }}>
                <span style={{ fontFamily: "Playfair Display, serif", fontSize: 26, fontWeight: 600, color: i === 1 ? "#fff" : "#0EA5E9" }}>{formatPrice(t.price)}</span>
                <span style={{ fontSize: 13, fontWeight: 500, color: i === 1 ? "#fff" : "#0EA5E9" }}>Book Now →</span>
              </div>
            </div>
          </Link>
        ))}
      </div>
      <style>{`
        .hoverCard:hover {
          transform: translateY(-6px);
        }
      `}</style>
    </section>
  );
}

export function HomeDoctorCards({ doctors, heading }: { doctors: Doctor[]; heading: string }) {
  return (
    <section style={{ padding: "100px 5vw", background: "#fff" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 56, flexWrap: "wrap", gap: 16 }}>
        <div>
          <p style={{ fontSize: 13, fontWeight: 600, letterSpacing: 2, color: "#0EA5E9", textTransform: "uppercase", marginBottom: 12 }}>Our Team</p>
          <h2 style={{ fontSize: "clamp(32px, 4vw, 52px)", color: "#0F172A" }}>{heading}</h2>
        </div>
        <Link href="/doctors" style={{ fontSize: 14, fontWeight: 500, color: "#0EA5E9", textDecoration: "none", border: "1px solid #0EA5E9", padding: "8px 20px", borderRadius: "8px" }}>
          Meet All Doctors →
        </Link>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 24 }}>
        {doctors.map((d, i) => (
          <Link key={d.id || i} href={d.id ? `/doctors/${d.id}` : "/doctors"} style={{ textDecoration: "none", color: "inherit" }}>
            <div className="doctorCard" style={{ background: "#fff", borderRadius: 16, border: "1px solid #E2E8F0", overflow: "hidden", boxShadow: "0 2px 12px rgba(0,0,0,0.04)", transition: "transform 0.2s, box-shadow 0.2s", cursor: "pointer" }}>
              <div style={{ width: "100%", aspectRatio: "4/3", background: d.image ? `url(${d.image}) center/cover` : DOCTOR_COLORS[i % DOCTOR_COLORS.length], display: "flex", alignItems: "center", justifyContent: "center", position: "relative" }}>
                {!d.image && <span style={{ fontFamily: "Playfair Display, serif", fontSize: 56, color: "#0EA5E9", opacity: 0.4, fontWeight: 600 }}>{d.name.split(" ").pop()?.charAt(0)}</span>}
                <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 4, background: "#0EA5E9" }} />
              </div>
              <div style={{ padding: "20px 24px" }}>
                <h3 style={{ fontSize: 18, marginBottom: 4, color: "#0F172A", fontWeight: 600 }}>{d.name}</h3>
                <p style={{ fontSize: 13, color: "#0EA5E9", fontWeight: 500, marginBottom: 6 }}>{d.specialization}</p>
                <p style={{ fontSize: 12, color: "#64748B", marginBottom: 16 }}>{d.experience} years experience</p>
                <div style={{ padding: "8px 14px", background: "#EFF6FF", borderRadius: 8, fontSize: 12, fontWeight: 600, color: "#0369A1", textAlign: "center" }}>
                  View Profile →
                </div>
              </div>
            </div>
          </Link>
        ))}
      </div>
      <style>{`
        .doctorCard:hover {
          transform: translateY(-6px);
          box-shadow: 0 12px 36px rgba(14,165,233,0.15);
        }
      `}</style>
    </section>
  );
}

export function HomeReviews({ reviews }: { reviews: PatientReview[] }) {
  return (
    <section style={{ padding: "100px 5vw", background: "#0F172A" }}>
      <div style={{ textAlign: "center", marginBottom: 64 }}>
        <p style={{ fontSize: 13, fontWeight: 600, letterSpacing: 2, color: "#0EA5E9", textTransform: "uppercase", marginBottom: 12 }}>Patient Stories</p>
        <h2 style={{ fontSize: "clamp(32px, 4vw, 52px)", color: "#fff" }}>What Our Patients Say</h2>
        <p style={{ fontSize: 15, color: "#94A3B8", marginTop: 12 }}>
          Real experiences from real patients.{" "}
          <Link href="/reviews" style={{ color: "#0EA5E9", textDecoration: "none", fontWeight: 500 }}>
            Share yours →
          </Link>
        </p>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 24 }}>
        {reviews.map((t, i) => (
          <div key={t.id || i} style={{ background: "#1E293B", borderRadius: 16, padding: "36px 32px", border: "1px solid #334155" }}>
            <div style={{ display: "flex", gap: 2, marginBottom: 20 }}>
              {[1,2,3,4,5].map(s => (
                <span key={s} style={{ color: s <= t.rating ? "#F59E0B" : "#334155", fontSize: 16 }}>★</span>
              ))}
            </div>
            <p style={{ fontSize: 16, lineHeight: 1.8, color: "#CBD5E1", marginBottom: 24, fontStyle: "italic" }}>
              &ldquo;{t.text}&rdquo;
            </p>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <div style={{ width: 40, height: 40, borderRadius: "50%", background: "#0EA5E9", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, fontWeight: 700, color: "#fff" }}>
                {t.name.charAt(0).toUpperCase()}
              </div>
              <div>
                <p style={{ fontSize: 14, fontWeight: 600, color: "#fff" }}>{t.name}</p>
                <p style={{ fontSize: 12, color: "#64748B" }}>Verified Patient</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
