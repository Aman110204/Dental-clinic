import Link from "next/link";
import Nav  from "../../components/Nav";
import Footer from "../../components/Footer";
import { getCmsPage } from "../../lib/api";

export default async function AboutPage() {
  const cms = await getCmsPage("about");

  // CMS-driven content with fallbacks
  const bannerTitle   = cms.bannerTitle   || "Caring for Smiles Since 2010";
  const bannerSub     = cms.bannerSubtitle || "Our Story";
  const storyHeading  = cms.storyHeading  || "Built on Trust, Driven by Excellence";
  const storyContent  = cms.storyContent  || "DentalHub was founded with a simple belief: everyone deserves access to world-class dental care in a warm, welcoming environment. Over 15 years, we've built a team of passionate professionals committed to your oral health and confidence.";
  const founderName   = cms.founderName   || "Dr. Priya Sharma, Founder";
  const whyTitle      = cms.whyTitle      || "Why Choose DentalHub?";

  const stats: { value: string; label: string }[] = cms.stats?.length ? cms.stats : [
    { value: "15+", label: "Years Experience" },
    { value: "80+", label: "Client Satisfaction" },
    { value: "25",  label: "Team Members" },
    { value: "10+", label: "Specializations" },
  ];

  const features: { title: string; content: string }[] = cms.features?.length ? cms.features : [
    { title: "Quality Assurance",    content: "Every procedure meets the highest clinical standards using certified equipment and sterilization protocols." },
    { title: "Competitive Pricing",  content: "Transparent pricing with no hidden fees. We offer flexible payment options for all treatments." },
    { title: "24/7 Support",         content: "Our care doesn't end at the clinic. Reach us anytime for post-treatment queries and emergencies." },
  ];

  return (
    <div style={{ background: "#fff", minHeight: "100vh" }}>
      <Nav />

      {/* Hero */}
      <section style={{
        minHeight: 360,
        background: "linear-gradient(135deg, #0369A1 0%, #0EA5E9 100%)",
        display: "flex", alignItems: "center", padding: "120px 5vw 80px",
      }}>
        <div>
          <p style={{ fontSize: 11, letterSpacing: 4, color: "#BAE6FD", textTransform: "uppercase", marginBottom: 12 }}>
            {bannerSub}
          </p>
          <h1 style={{ fontSize: "clamp(36px, 6vw, 72px)", color: "#fff", maxWidth: 580 }}>
            {bannerTitle}
          </h1>
        </div>
      </section>

      {/* Story */}
      <section style={{ padding: "80px 5vw", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 80, alignItems: "center" }}>
        <div>
          <h2 style={{ fontSize: "clamp(26px, 3vw, 42px)", marginBottom: 24, color: "#0F172A" }}>
            {storyHeading}
          </h2>
          {storyContent.split("\n").map((para: string, i: number) => (
            <p key={i} style={{ fontSize: 15, color: "#475569", lineHeight: 1.9, marginBottom: 16 }}>
              {para}
            </p>
          ))}
          <p style={{ marginTop: 28, fontSize: 18, color: "#0EA5E9", fontStyle: "italic", fontFamily: "Playfair Display, serif" }}>
            — {founderName}
          </p>
        </div>
        <div style={{ aspectRatio: "4/3", background: "linear-gradient(160deg, #DBEAFE 0%, #E0F2FE 100%)", borderRadius: 16 }} />
      </section>

      {/* Stats */}
      <section style={{ background: "#EFF6FF", padding: "60px 5vw" }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 24, textAlign: "center" }}>
          {stats.map((s, i) => (
            <div key={i} style={{ padding: "28px 20px", background: "#fff", borderRadius: 12, border: "1px solid #E2E8F0" }}>
              <p style={{ fontFamily: "Playfair Display, serif", fontSize: 40, fontWeight: 700, color: "#0EA5E9", marginBottom: 8 }}>{s.value}</p>
              <p style={{ fontSize: 13, color: "#64748B", fontWeight: 500 }}>{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Why */}
      <section style={{ padding: "80px 5vw", background: "#fff" }}>
        <div style={{ textAlign: "center", marginBottom: 56 }}>
          <p style={{ fontSize: 13, fontWeight: 600, letterSpacing: 2, color: "#0EA5E9", textTransform: "uppercase", marginBottom: 12 }}>
            Our Promise
          </p>
          <h2 style={{ fontSize: "clamp(28px, 4vw, 48px)", color: "#0F172A" }}>{whyTitle}</h2>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 24 }}>
          {features.filter(f => f.title).map((f, i) => (
            <div key={i} style={{ padding: "36px 32px", background: "#F8FAFC", borderRadius: 16, border: "1px solid #E2E8F0", borderTop: "4px solid #0EA5E9" }}>
              <h3 style={{ fontSize: 20, marginBottom: 14, color: "#0F172A", fontWeight: 600 }}>{f.title}</h3>
              <p style={{ fontSize: 14, color: "#475569", lineHeight: 1.8 }}>{f.content}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section style={{ padding: "80px 5vw", textAlign: "center", background: "linear-gradient(135deg, #0EA5E9 0%, #0369A1 100%)" }}>
        <h2 style={{ fontSize: "clamp(28px, 4vw, 48px)", marginBottom: 16, color: "#fff" }}>
          Ready to Experience Better Dental Care?
        </h2>
        <p style={{ fontSize: 16, color: "rgba(255,255,255,0.8)", marginBottom: 36 }}>
          Book your appointment today and join thousands of happy patients.
        </p>
        <Link href="/book" style={{ background: "#fff", color: "#0369A1", padding: "14px 40px", fontSize: 15, fontWeight: 700, borderRadius: "10px", textDecoration: "none", display: "inline-block" }}>
          Book Appointment →
        </Link>
      </section>

      <Footer />
    </div>
  );
}
