// apps/web/app/doctors/[slug]/page.tsx
import Link               from "next/link";
import { notFound }       from "next/navigation";
import Nav                from "../../../components/Nav";
import Footer             from "../../../components/Footer";
import { getDoctorById, getDoctors } from "../../../lib/api";

// ── Static params ─────────────────────────────────────────────
export async function generateStaticParams() {
  try {
    const doctors = await getDoctors();
    return doctors.map(d => ({ slug: d.id }));
  } catch {
    return [];
  }
}

// ── Page ──────────────────────────────────────────────────────
export default async function DoctorDetailPage({
  params,
}: {
  params: { slug: string };
}) {
  const doctor = await getDoctorById(params.slug);
  if (!doctor) notFound();

  const initials = doctor.name
    .split(" ")
    .map(w => w.charAt(0))
    .slice(0, 2)
    .join("");

  return (
    <div style={{ background: "#fff", minHeight: "100vh" }}>
      <Nav />

      {/* ── Hero ── */}
      <section style={{
        background: "linear-gradient(135deg, #EFF6FF 0%, #E0F2FE 60%, #F0F9FF 100%)",
        padding: "140px 5vw 80px",
      }}>
        {/* Breadcrumb */}
        <p style={{ fontSize: 12, color: "#64748B", marginBottom: 40, letterSpacing: 0.5 }}>
          <Link href="/doctors" style={{ color: "#64748B", textDecoration: "none" }}>
            Doctors
          </Link>
          {" "}/ {doctor.name}
        </p>

        <div style={{ display: "flex", gap: "6vw", alignItems: "flex-start", flexWrap: "wrap" }}>
          {/* Avatar */}
          <div style={{
            flex: "0 0 auto", width: "min(280px, 40vw)",
            aspectRatio: "3/4",
            background: doctor.image
              ? `url(${doctor.image}) center/cover`
              : "linear-gradient(160deg, #DBEAFE 0%, #E0F2FE 100%)",
            display: "flex", alignItems: "center", justifyContent: "center",
          }}>
            {!doctor.image && (
              <span style={{
                fontFamily: "Playfair Display, serif",
                fontSize: 80, color: "#0EA5E9", fontWeight: 300,
              }}>
                {initials}
              </span>
            )}
          </div>

          {/* Info */}
          <div style={{ flex: "1 1 320px", paddingTop: 8 }}>
            <p style={{ fontSize: 13, color: "#0EA5E9", letterSpacing: 1, marginBottom: 16 }}>
              {doctor.specialization}
            </p>
            <h1 style={{ fontSize: "clamp(36px, 4vw, 60px)", marginBottom: 20, lineHeight: 1.1 }}>
              {doctor.name}
            </h1>
            <p style={{ fontSize: 14, color: "#64748B", marginBottom: 36, lineHeight: 1.9, maxWidth: 520 }}>
              {doctor.bio ??
                `${doctor.name} is a dedicated dental professional with ${doctor.experience} years of experience in ${doctor.specialization}.`}
            </p>

            {/* Stats row */}
            <div style={{ display: "flex", gap: 40, marginBottom: 44, flexWrap: "wrap" }}>
              <div style={{ borderTop: "2px solid #0EA5E9", paddingTop: 16 }}>
                <p style={{
                  fontFamily: "Playfair Display, serif",
                  fontSize: 40, fontWeight: 300, lineHeight: 1,
                }}>
                  {doctor.experience}
                </p>
                <p style={{ fontSize: 11, letterSpacing: 2, textTransform: "uppercase", color: "#64748B", marginTop: 6 }}>
                  Years Experience
                </p>
              </div>
              <div style={{ borderTop: "2px solid #0EA5E9", paddingTop: 16 }}>
                <p style={{
                  fontFamily: "Playfair Display, serif",
                  fontSize: 40, fontWeight: 300, lineHeight: 1,
                }}>
                  {doctor.specialization.split(" ").length > 2
                    ? doctor.specialization.split(" ").slice(0, 2).join(" ")
                    : doctor.specialization}
                </p>
                <p style={{ fontSize: 11, letterSpacing: 2, textTransform: "uppercase", color: "#64748B", marginTop: 6 }}>
                  Specialization
                </p>
              </div>
            </div>

            {/* CTAs */}
            <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
              <Link href={`/book?doctorId=${doctor.id}`} style={{
                background: "#0EA5E9", color: "#fff",
                padding: "14px 36px", fontSize: 13, letterSpacing: 1,
                textTransform: "uppercase", textDecoration: "none",
              }}>
                Book with {doctor.name.split(" ")[1] ?? doctor.name}
              </Link>
              <Link href="/doctors" style={{
                border: "1px solid #E2E8F0", color: "#64748B",
                padding: "13px 28px", fontSize: 13, letterSpacing: 0.5,
                textDecoration: "none",
              }}>
                ← All Doctors
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ── Contact info (if available) ── */}
      {(doctor.email || doctor.phone) && (
        <section style={{
          padding: "60px 5vw", background: "#F8FAFC",
          borderTop: "1px solid #E2E8F0",
        }}>
          <h2 style={{ fontSize: 28, marginBottom: 32 }}>Get in Touch</h2>
          <div style={{ display: "flex", gap: 40, flexWrap: "wrap" }}>
            {doctor.email && (
              <div>
                <p style={{ fontSize: 11, letterSpacing: 2, textTransform: "uppercase", color: "#64748B", marginBottom: 8 }}>Email</p>
                <a href={`mailto:${doctor.email}`} style={{ fontSize: 15, color: "#0EA5E9", textDecoration: "none" }}>
                  {doctor.email}
                </a>
              </div>
            )}
            {doctor.phone && (
              <div>
                <p style={{ fontSize: 11, letterSpacing: 2, textTransform: "uppercase", color: "#64748B", marginBottom: 8 }}>Phone</p>
                <a href={`tel:${doctor.phone}`} style={{ fontSize: 15, color: "#0EA5E9", textDecoration: "none" }}>
                  {doctor.phone}
                </a>
              </div>
            )}
          </div>
        </section>
      )}

      {/* ── Bottom CTA strip ── */}
      <section style={{
        padding: "60px 5vw", background: "#0F172A", color: "#fff",
        display: "flex", alignItems: "center", justifyContent: "space-between",
        flexWrap: "wrap", gap: 24,
      }}>
        <div>
          <p style={{ fontSize: 11, letterSpacing: 3, textTransform: "uppercase", opacity: 0.5, marginBottom: 8 }}>
            Book a Session
          </p>
          <h2 style={{ fontSize: "clamp(24px, 3vw, 40px)", color: "#fff" }}>
            Ready to get started<br />with {doctor.name.split(" ")[1] ?? doctor.name}?
          </h2>
        </div>
        <Link href={`/book?doctorId=${doctor.id}`} style={{
          background: "#0EA5E9", color: "#fff",
          padding: "16px 40px", fontSize: 13, letterSpacing: 1,
          textTransform: "uppercase", textDecoration: "none",
        }}>
          Book Appointment
        </Link>
      </section>

      <Footer />
    </div>
  );
}
