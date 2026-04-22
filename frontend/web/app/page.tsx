import Link     from "next/link";
import Nav      from "../components/Nav";
import Footer   from "../components/Footer";
import { HomeTreatmentCards, HomeDoctorCards, HomeReviews } from "../components/HomeCards";
import { getTreatments, getDoctors, getCmsPage, getApprovedReviews } from "../lib/api";
import { Treatment, Doctor, PatientReview } from "../lib/types";


// ── Fallbacks ─────────────────────────────────────────────────
const FALLBACK_TREATMENTS: Treatment[] = [
  { id: "", clinicId: "", name: "Teeth Whitening",           description: "Brighten your smile with professional-grade whitening treatments for lasting results.", category: "Cosmetic",    duration: 60, price: 2500,  isActive: true, createdAt: "", updatedAt: "" },
  { id: "", clinicId: "", name: "Root Canal Treatment",       description: "Pain-free root canal procedures using the latest technology and gentle techniques.",      category: "Endodontics", duration: 90, price: 12000, isActive: true, createdAt: "", updatedAt: "" },
  { id: "", clinicId: "", name: "Dental Check-up & Cleaning", description: "Comprehensive oral examination and professional cleaning for optimal dental health.",      category: "Preventive",  duration: 45, price: 1500,  isActive: true, createdAt: "", updatedAt: "" },
];
const FALLBACK_DOCTORS: Doctor[] = [
  { id: "", clinicId: "", name: "Dr. Priya Sharma", specialization: "General Dentistry",  experience: 12, bio: null, image: null, phone: null, email: null, isActive: true, createdAt: "", updatedAt: "" },
  { id: "", clinicId: "", name: "Dr. Arjun Mehta",  specialization: "Orthodontics",       experience: 9,  bio: null, image: null, phone: null, email: null, isActive: true, createdAt: "", updatedAt: "" },
  { id: "", clinicId: "", name: "Dr. Sneha Kapoor", specialization: "Cosmetic Dentistry", experience: 7,  bio: null, image: null, phone: null, email: null, isActive: true, createdAt: "", updatedAt: "" },
  { id: "", clinicId: "", name: "Dr. Ravi Kumar",   specialization: "Oral Surgery",       experience: 15, bio: null, image: null, phone: null, email: null, isActive: true, createdAt: "", updatedAt: "" },
];
const FALLBACK_REVIEWS: PatientReview[] = [
  { id: "1", name: "Akash Sharma",  text: "The team made me feel completely at ease. Best dental experience I've ever had — thorough, gentle, and professional.", rating: 5, approved: true, createdAt: "" },
  { id: "2", name: "Priya Mehta",   text: "Dr. Sharma is exceptional. My root canal was completely painless and the follow-up care was outstanding.",              rating: 5, approved: true, createdAt: "" },
  { id: "3", name: "Rahul Verma",   text: "Spotless clinic, warm staff, and transparent pricing. I finally don't dread going to the dentist!",                    rating: 5, approved: true, createdAt: "" },
];

const STATS = [
  { value: "15+",   label: "Years Experience" },
  { value: "5000+", label: "Patients Treated" },
  { value: "4.9★",  label: "Average Rating"   },
  { value: "12",    label: "Specialists"       },
];
export default async function HomePage() {
  const [treatments, doctors, cms, reviews] = await Promise.all([
    getTreatments().catch(() => FALLBACK_TREATMENTS),
    getDoctors().catch(() => FALLBACK_DOCTORS),
    getCmsPage("home").catch(() => ({})),
    getApprovedReviews().catch(() => FALLBACK_REVIEWS),
  ]);

  const heroTreatments = treatments.slice(0, 3);
  const heroDoctors    = doctors.slice(0, 4);
  // Use live approved reviews; fall back to hardcoded if none exist yet
  const displayReviews = reviews.length > 0 ? reviews.slice(0, 3) : FALLBACK_REVIEWS;

  // CMS-driven text with sensible fallbacks
  const heroTitle        = cms.heroTitle        || "A Smile Worth Remembering";
  const heroSubtitle     = cms.heroSubtitle     || "Experience dentistry that blends precision with warmth. From routine care to complete smile transformations.";
  const ctaText          = cms.ctaText          || "Book Appointment";
  const treatHeading     = cms.treatmentsHeading || "Treatments Tailored to Your Needs";
  const doctorsHeading   = cms.doctorsHeading    || "Expert Professionals Dedicated to Your Care";
  const footerTagline    = cms.footerTagline     || "";

  return (
    <div style={{ background: "#fff", minHeight: "100vh" }}>
      <Nav />

      {/* ── HERO ── */}
      <section style={{
        minHeight: "100vh", display: "flex", alignItems: "center",
        padding: "120px 5vw 80px",
        background: "linear-gradient(135deg, #EFF6FF 0%, #E0F2FE 40%, #F0F9FF 100%)",
        position: "relative", overflow: "hidden",
      }}>
        <div style={{ position: "absolute", right: "5vw", top: "50%", transform: "translateY(-50%)", width: 480, height: 480, borderRadius: "50%", background: "radial-gradient(circle, rgba(14,165,233,0.15) 0%, transparent 70%)", pointerEvents: "none" }} />
        <div style={{ maxWidth: 640, opacity: 0, animation: "fadeUp 0.9s ease 0.1s forwards" }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 8, background: "#E0F2FE", borderRadius: 100, padding: "6px 16px", marginBottom: 28 }}>
            <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#0EA5E9" }} />
            <span style={{ fontSize: 13, fontWeight: 500, color: "#0369A1" }}>Expert Dental Care · Bangalore</span>
          </div>
          <h1 style={{ fontSize: "clamp(44px, 6vw, 80px)", marginBottom: 24, color: "#0F172A", lineHeight: 1.1 }}>
            {heroTitle}
          </h1>
          <p style={{ fontSize: 17, color: "#475569", maxWidth: 480, marginBottom: 48, lineHeight: 1.8 }}>
            {heroSubtitle}
          </p>
          <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
            <Link href="/book" style={{ background: "#0EA5E9", color: "#fff", padding: "14px 36px", borderRadius: "8px", fontSize: 15, fontWeight: 600, textDecoration: "none", display: "inline-block", boxShadow: "0 4px 16px rgba(14,165,233,0.35)" }}>
              {ctaText} →
            </Link>
            <Link href="/treatments" style={{ background: "#fff", color: "#0369A1", padding: "14px 36px", borderRadius: "8px", fontSize: 15, fontWeight: 500, textDecoration: "none", display: "inline-block", border: "2px solid #0EA5E9" }}>
              Our Treatments
            </Link>
          </div>
        </div>
      </section>

      {/* ── STATS ── */}
      <section style={{ background: "#0EA5E9", padding: "40px 5vw" }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 24 }}>
          {STATS.map((s, i) => (
            <div key={i} style={{ textAlign: "center" }}>
              <p style={{ fontFamily: "Playfair Display, serif", fontSize: 36, fontWeight: 600, color: "#fff", marginBottom: 4 }}>{s.value}</p>
              <p style={{ fontSize: 13, color: "#BAE6FD", fontWeight: 500, letterSpacing: 0.5 }}>{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── TREATMENTS ── */}
      <HomeTreatmentCards treatments={heroTreatments} heading={treatHeading} />

      {/* ── DOCTORS ── */}
      <HomeDoctorCards doctors={heroDoctors} heading={doctorsHeading} />

      {/* ── REVIEWS (live from DB) ── */}
      <HomeReviews reviews={displayReviews} />

      {/* ── CTA ── */}
      <section style={{ padding: "100px 5vw", textAlign: "center", background: "linear-gradient(135deg, #0EA5E9 0%, #0369A1 100%)" }}>
        <p style={{ fontSize: 13, fontWeight: 600, letterSpacing: 2, color: "#BAE6FD", textTransform: "uppercase", marginBottom: 20 }}>Get Started Today</p>
        <h2 style={{ fontSize: "clamp(32px, 5vw, 60px)", marginBottom: 20, color: "#fff" }}>Ready for a Brighter Smile?</h2>
        <p style={{ fontSize: 17, color: "rgba(255,255,255,0.8)", maxWidth: 480, margin: "0 auto 48px" }}>
          Book your appointment today and experience the best dental care in Bangalore.
        </p>
        <div style={{ display: "flex", gap: 16, justifyContent: "center", flexWrap: "wrap" }}>
          <Link href="/book" style={{ background: "#fff", color: "#0369A1", padding: "16px 48px", fontSize: 16, fontWeight: 700, borderRadius: "10px", textDecoration: "none", display: "inline-block" }}>
            Book Now →
          </Link>
          <Link href="/contact" style={{ background: "transparent", color: "#fff", padding: "16px 48px", fontSize: 16, fontWeight: 600, borderRadius: "10px", textDecoration: "none", display: "inline-block", border: "2px solid rgba(255,255,255,0.6)" }}>
            Contact Us
          </Link>
        </div>
      </section>

      <Footer />
    </div>
  );
}
