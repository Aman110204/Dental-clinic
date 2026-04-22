import Link       from "next/link";
import Nav        from "../../components/Nav";
import Footer     from "../../components/Footer";
import { getDoctors } from "../../lib/api";
import type { Doctor } from "../../lib/types";
import DoctorCard from "./DoctorCard";

export default async function DoctorsPage() {
  let doctors: Doctor[] = [];
  let error = "";

  try { doctors = await getDoctors(); }
  catch { error = "Unable to load doctors. Please try again later."; }

  const specializations = Array.from(new Set(doctors.map(d => d.specialization).filter(Boolean)));

  return (
    <div style={{ background: "#fff", minHeight: "100vh" }}>
      <Nav />

      {/* Hero */}
      <section style={{
        background: "linear-gradient(135deg, #EFF6FF 0%, #E0F2FE 60%, #F0F9FF 100%)",
        padding: "140px 5vw 80px",
      }}>
        <div style={{ display: "inline-flex", alignItems: "center", gap: 8, background: "#E0F2FE", borderRadius: 100, padding: "6px 16px", marginBottom: 24 }}>
          <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#0EA5E9" }} />
          <span style={{ fontSize: 13, fontWeight: 500, color: "#0369A1" }}>Our Team</span>
        </div>
        <h1 style={{ fontSize: "clamp(36px, 5vw, 64px)", marginBottom: 20, maxWidth: 600, color: "#0F172A" }}>
          Expert Professionals<br />
          <span style={{ color: "#0EA5E9" }}>Dedicated to Your Care</span>
        </h1>
        <p style={{ fontSize: 17, color: "#475569", maxWidth: 480, lineHeight: 1.8 }}>
          Our team combines years of clinical expertise with a genuine commitment to making every visit comfortable and effective.
        </p>
      </section>

      {/* Filter */}
      {specializations.length > 0 && (
        <section style={{
          padding: "24px 5vw", background: "#F8FAFC",
          borderBottom: "1px solid #E2E8F0",
          display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center",
        }}>
          <span style={{ fontSize: 13, color: "#64748B", fontWeight: 500, marginRight: 4 }}>Specialization:</span>
          <a href="#all" style={{ padding: "6px 18px", fontSize: 13, fontWeight: 500, borderRadius: 8, background: "#0EA5E9", color: "#fff", textDecoration: "none" }}>All</a>
          {specializations.map(s => (
            <a key={s} href={`#${s.toLowerCase().replace(/\s+/g, "-")}`} style={{
              padding: "6px 18px", fontSize: 13, fontWeight: 500, borderRadius: 8,
              border: "1px solid #E2E8F0", color: "#0F172A",
              textDecoration: "none", background: "#fff",
            }}>
              {s}
            </a>
          ))}
        </section>
      )}

      {/* Grid */}
      <section id="all" style={{ padding: "80px 5vw 100px", background: "#F8FAFC" }}>
        {error ? (
          <div style={{ padding: "48px", textAlign: "center", borderRadius: 16, border: "1px solid #E2E8F0", background: "#fff" }}>
            <p style={{ fontSize: 16, color: "#64748B" }}>{error}</p>
          </div>
        ) : doctors.length === 0 ? (
          <p style={{ fontSize: 16, color: "#64748B" }}>No doctors found.</p>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))", gap: 24 }}>
            {doctors.map((d, i) => <DoctorCard key={d.id} doctor={d} index={i} />)}
          </div>
        )}
      </section>

      {/* CTA */}
      <section style={{ padding: "80px 5vw", textAlign: "center", background: "linear-gradient(135deg, #0EA5E9 0%, #0369A1 100%)" }}>
        <h2 style={{ fontSize: "clamp(28px, 4vw, 48px)", marginBottom: 16, color: "#fff" }}>
          Ready to meet your dentist?
        </h2>
        <p style={{ fontSize: 16, color: "rgba(255,255,255,0.8)", marginBottom: 40 }}>
          Book an appointment with any of our specialists today.
        </p>
        <Link href="/book" style={{
          background: "#fff", color: "#0369A1", padding: "14px 40px",
          fontSize: 15, fontWeight: 700, borderRadius: "10px",
          textDecoration: "none", display: "inline-block",
          boxShadow: "0 4px 20px rgba(0,0,0,0.15)",
        }}>
          Book an Appointment →
        </Link>
      </section>

      <Footer />
    </div>
  );
}
