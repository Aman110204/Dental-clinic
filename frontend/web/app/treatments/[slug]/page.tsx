// apps/web/app/treatments/[slug]/page.tsx
import Link               from "next/link";
import { notFound }       from "next/navigation";
import Nav                from "../../../components/Nav";
import Footer             from "../../../components/Footer";
import { getTreatmentById, getTreatments } from "../../../lib/api";
import { Treatment }      from "../../../lib/types";

// ── Static params for ISR ─────────────────────────────────────
export async function generateStaticParams() {
  try {
    const treatments = await getTreatments();
    return treatments.map(t => ({ slug: t.id }));
  } catch {
    return [];
  }
}

// ── Helpers ───────────────────────────────────────────────────
function formatPrice(p: number) { return `₹${p.toLocaleString("en-IN")}`; }
function formatDuration(mins: number) {
  if (mins < 60) return `${mins} min`;
  const h = Math.floor(mins / 60), m = mins % 60;
  return m ? `${h}h ${m}min` : `${h}h`;
}

// ── Page ──────────────────────────────────────────────────────
export default async function TreatmentDetailPage({
  params,
}: {
  params: { slug: string };
}) {
  const treatment = await getTreatmentById(params.slug);
  if (!treatment) notFound();

  return (
    <div style={{ background: "#fff", minHeight: "100vh" }}>
      <Nav />

      {/* ── Hero ── */}
      <section style={{
        background: "linear-gradient(135deg, #EFF6FF 0%, #E0F2FE 60%, #F0F9FF 100%)",
        padding: "140px 5vw 80px",
      }}>
        {/* Breadcrumb */}
        <p style={{ fontSize: 12, color: "#64748B", marginBottom: 32, letterSpacing: 0.5 }}>
          <Link href="/treatments" style={{ color: "#64748B", textDecoration: "none" }}>
            Treatments
          </Link>
          {" "}/ {treatment.name}
        </p>

        <div style={{ display: "flex", gap: "8vw", alignItems: "flex-start", flexWrap: "wrap" }}>
          {/* Left — title + desc */}
          <div style={{ flex: "1 1 400px", maxWidth: 620 }}>
            {treatment.category && (
              <span style={{
                display: "inline-block", padding: "4px 12px",
                fontSize: 10, letterSpacing: 2, textTransform: "uppercase",
                background: "#E0F2FE", color: "#0EA5E9",
                marginBottom: 24,
              }}>
                {treatment.category}
              </span>
            )}
            <h1 style={{ fontSize: "clamp(40px, 5vw, 68px)", marginBottom: 24, lineHeight: 1.1 }}>
              {treatment.name}
            </h1>
            <p style={{ fontSize: 17, color: "#64748B", lineHeight: 1.9, maxWidth: 520 }}>
              {treatment.description ??
                "A professional dental procedure carried out by our experienced team with the highest standards of care."}
            </p>
          </div>

          {/* Right — price card */}
          <div style={{
            flex: "0 0 auto", minWidth: 260,
            background: "#fff",
            border: "1px solid #E2E8F0",
            padding: "36px 32px",
          }}>
            <p style={{ fontSize: 11, letterSpacing: 2, textTransform: "uppercase", color: "#64748B", marginBottom: 12 }}>
              Starting from
            </p>
            <p style={{
              fontFamily: "Playfair Display, serif",
              fontSize: 52, fontWeight: 300, color: "#0F172A",
              marginBottom: 4, lineHeight: 1,
            }}>
              {formatPrice(treatment.price)}
            </p>
            <p style={{ fontSize: 13, color: "#64748B", marginBottom: 32 }}>
              Duration: {formatDuration(treatment.duration)}
            </p>

            <Link href={`/book?treatmentId=${treatment.id}`} style={{
              display: "block", textAlign: "center",
              background: "#0EA5E9", color: "#fff",
              padding: "14px 24px", fontSize: 13, letterSpacing: 1,
              textTransform: "uppercase", textDecoration: "none",
              marginBottom: 12,
            }}>
              Book This Treatment
            </Link>
            <Link href="/treatments" style={{
              display: "block", textAlign: "center",
              border: "1px solid #E2E8F0", color: "#64748B",
              padding: "13px 24px", fontSize: 13, letterSpacing: 0.5,
              textDecoration: "none",
            }}>
              ← Back to Treatments
            </Link>
          </div>
        </div>
      </section>

      {/* ── What to expect ── */}
      <section style={{ padding: "80px 5vw", background: "#F8FAFC" }}>
        <div style={{ maxWidth: 800 }}>
          <p style={{ fontSize: 11, letterSpacing: 4, color: "#0EA5E9", textTransform: "uppercase", marginBottom: 12 }}>
            The Procedure
          </p>
          <h2 style={{ fontSize: "clamp(28px, 3vw, 44px)", marginBottom: 40 }}>
            What to Expect
          </h2>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 32 }}>
            {[
              { step: "01", title: "Consultation",   desc: "We begin with a thorough assessment of your dental health and discuss your goals." },
              { step: "02", title: "Treatment Plan",  desc: "A personalised plan is created tailored to your needs and budget." },
              { step: "03", title: "The Procedure",   desc: `Your ${treatment.name} is performed by our expert team with precision and care.` },
              { step: "04", title: "Aftercare",       desc: "We guide you through recovery and are available for any follow-up needs." },
            ].map(s => (
              <div key={s.step} style={{ borderTop: "2px solid #0EA5E9", paddingTop: 24 }}>
                <p style={{ fontSize: 11, letterSpacing: 3, color: "#0EA5E9", marginBottom: 12 }}>{s.step}</p>
                <h3 style={{ fontSize: 20, marginBottom: 12 }}>{s.title}</h3>
                <p style={{ fontSize: 14, color: "#64748B", lineHeight: 1.7 }}>{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Summary strip ── */}
      <section style={{
        padding: "60px 5vw",
        background: "#0EA5E9", color: "#fff",
        display: "flex", gap: 48, flexWrap: "wrap", alignItems: "center",
        justifyContent: "space-between",
      }}>
        <div>
          <p style={{ fontSize: 11, letterSpacing: 3, textTransform: "uppercase", opacity: 0.7, marginBottom: 8 }}>Treatment</p>
          <p style={{ fontFamily: "Playfair Display, serif", fontSize: 24 }}>{treatment.name}</p>
        </div>
        <div>
          <p style={{ fontSize: 11, letterSpacing: 3, textTransform: "uppercase", opacity: 0.7, marginBottom: 8 }}>Duration</p>
          <p style={{ fontFamily: "Playfair Display, serif", fontSize: 24 }}>{formatDuration(treatment.duration)}</p>
        </div>
        <div>
          <p style={{ fontSize: 11, letterSpacing: 3, textTransform: "uppercase", opacity: 0.7, marginBottom: 8 }}>Starting from</p>
          <p style={{ fontFamily: "Playfair Display, serif", fontSize: 24 }}>{formatPrice(treatment.price)}</p>
        </div>
        <Link href={`/book?treatmentId=${treatment.id}`} style={{
          background: "#fff", color: "#0EA5E9",
          padding: "14px 36px", fontSize: 13, letterSpacing: 1,
          textTransform: "uppercase", textDecoration: "none", fontWeight: 500,
        }}>
          Book Now
        </Link>
      </section>

      <Footer />
    </div>
  );
}
