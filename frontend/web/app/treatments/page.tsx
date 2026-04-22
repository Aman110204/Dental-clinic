import Link      from "next/link";
import Nav       from "../../components/Nav";
import Footer    from "../../components/Footer";
import { getTreatments } from "../../lib/api";
import type { Treatment } from "../../lib/types";
import TreatmentCard from "./TreatmentCard";

export default async function TreatmentsPage() {
  let treatments: Treatment[] = [];
  let error = "";

  try { treatments = await getTreatments(); }
  catch { error = "Unable to load treatments. Please try again later."; }

  const categories = Array.from(new Set(treatments.map(t => t.category).filter(Boolean))) as string[];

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
          <span style={{ fontSize: 13, fontWeight: 500, color: "#0369A1" }}>What We Offer</span>
        </div>
        <h1 style={{ fontSize: "clamp(36px, 5vw, 64px)", marginBottom: 20, maxWidth: 560, color: "#0F172A" }}>
          Treatments Tailored<br />
          <span style={{ color: "#0EA5E9" }}>to Your Needs</span>
        </h1>
        <p style={{ fontSize: 17, color: "#475569", maxWidth: 500, lineHeight: 1.8 }}>
          From routine check-ups to complete smile transformations — every procedure is carried out with the highest standards of care.
        </p>
      </section>

      {/* Filter pills */}
      {categories.length > 0 && (
        <section style={{
          padding: "24px 5vw", background: "#F8FAFC",
          borderBottom: "1px solid #E2E8F0",
          display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center",
        }}>
          <span style={{ fontSize: 13, color: "#64748B", fontWeight: 500, marginRight: 4 }}>Filter:</span>
          <a href="#all" style={{
            padding: "6px 18px", fontSize: 13, fontWeight: 500, borderRadius: 8,
            background: "#0EA5E9", color: "#fff", textDecoration: "none",
          }}>All</a>
          {categories.map(cat => (
            <a key={cat} href={`#${cat.toLowerCase().replace(/\s+/g, "-")}`} style={{
              padding: "6px 18px", fontSize: 13, fontWeight: 500, borderRadius: 8,
              border: "1px solid #E2E8F0", color: "#0F172A",
              textDecoration: "none", background: "#fff",
              transition: "all 0.15s",
            }}>
              {cat}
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
        ) : treatments.length === 0 ? (
          <p style={{ fontSize: 16, color: "#64748B" }}>No treatments found.</p>
        ) : (
          <>
            {categories.length > 0 ? categories.map(cat => {
              const group = treatments.filter(t => t.category === cat);
              return (
                <div key={cat} id={cat.toLowerCase().replace(/\s+/g, "-")} style={{ marginBottom: 80 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 32, paddingBottom: 16, borderBottom: "2px solid #E0F2FE" }}>
                    <h2 style={{ fontSize: 26, fontWeight: 600, color: "#0F172A" }}>{cat}</h2>
                    <span style={{ fontSize: 13, color: "#0EA5E9", fontWeight: 500, background: "#E0F2FE", padding: "3px 10px", borderRadius: 100 }}>
                      {group.length}
                    </span>
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: 24 }}>
                    {group.map((t, i) => <TreatmentCard key={t.id} t={t} featured={i === 0 && cat === categories[0]} />)}
                  </div>
                </div>
              );
            }) : (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: 24 }}>
                {treatments.map((t, i) => <TreatmentCard key={t.id} t={t} featured={i === 1} />)}
              </div>
            )}
          </>
        )}
      </section>

      {/* CTA */}
      <section style={{ padding: "80px 5vw", textAlign: "center", background: "linear-gradient(135deg, #0EA5E9 0%, #0369A1 100%)" }}>
        <h2 style={{ fontSize: "clamp(28px, 4vw, 48px)", marginBottom: 16, color: "#fff" }}>
          Not sure which treatment you need?
        </h2>
        <p style={{ fontSize: 16, color: "rgba(255,255,255,0.8)", marginBottom: 40 }}>
          Book a check-up and our team will guide you to the right care.
        </p>
        <Link href="/book" style={{
          background: "#fff", color: "#0369A1", padding: "14px 40px",
          fontSize: 15, fontWeight: 700, borderRadius: "10px",
          textDecoration: "none", display: "inline-block",
          boxShadow: "0 4px 20px rgba(0,0,0,0.15)",
        }}>
          Book a Consultation →
        </Link>
      </section>

      <Footer />
    </div>
  );
}
