import Link       from "next/link";
import Nav        from "../../components/Nav";
import Footer     from "../../components/Footer";
import ContactForm from "./ContactForm";
import { getCmsPage } from "../../lib/api";

// Pure server component — no 'use client', no useState
export default async function ContactPage() {
  const cms = await getCmsPage("contact");

  const pageTitle  = (cms.pageTitle   as string | undefined) || "We'd Love to Hear From You";
  const pageSub    = (cms.pageSubtitle as string | undefined) || "Have a question? Reach out and our team will get back to you promptly.";
  const phone      = (cms.phone       as string | undefined) || "+91 9990001234";
  const email      = (cms.email       as string | undefined) || "contact@dentalhub.com";
  const location   = (cms.location    as string | undefined) || "Bangalore, Karnataka";
  const hours      = (cms.workingHours as string | undefined) || "Mon–Sat, 9am–6pm";
  const mapUrl     = (cms.mapEmbedUrl  as string | undefined) || "";
  const instagram  = (cms.instagram    as string | undefined) || "";
  const facebook   = (cms.facebook     as string | undefined) || "";

  const details = [
    { label: "Phone",    value: phone,    icon: "📞" },
    { label: "Email",    value: email,    icon: "✉️" },
    { label: "Location", value: location, icon: "📍" },
    { label: "Hours",    value: hours,    icon: "🕐" },
  ];

  const titleWords = pageTitle.trim().split(" ");
  const titleEnd   = titleWords.slice(-3).join(" ");
  const titleStart = titleWords.slice(0, -3).join(" ");

  return (
    <div style={{ background: "#fff", minHeight: "100vh" }}>
      <Nav />

      {/* Hero */}
      <section style={{ background: "linear-gradient(135deg, #EFF6FF 0%, #E0F2FE 60%, #F0F9FF 100%)", padding: "140px 5vw 80px" }}>
        <div style={{ display: "inline-flex", alignItems: "center", gap: 8, background: "#E0F2FE", borderRadius: 100, padding: "6px 16px", marginBottom: 24 }}>
          <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#0EA5E9" }} />
          <span style={{ fontSize: 13, fontWeight: 500, color: "#0369A1" }}>Get In Touch</span>
        </div>
        <h1 style={{ fontSize: "clamp(32px, 5vw, 60px)", marginBottom: 16, color: "#0F172A" }}>
          {titleStart && <>{titleStart} </>}
          <span style={{ color: "#0EA5E9" }}>{titleEnd}</span>
        </h1>
        <p style={{ fontSize: 16, color: "#475569", maxWidth: 480, lineHeight: 1.8 }}>{pageSub}</p>
      </section>

      {/* Main content */}
      <section style={{ padding: "80px 5vw", display: "grid", gridTemplateColumns: "1fr 1.4fr", gap: 60, alignItems: "start" }}>

        {/* Contact details */}
        <div>
          <h2 style={{ fontSize: 26, marginBottom: 32, color: "#0F172A", fontFamily: "Playfair Display, serif" }}>Contact Details</h2>
          {details.map((d, i) => (
            <div key={i} style={{ display: "flex", gap: 16, marginBottom: 16, padding: "18px", background: "#F8FAFC", borderRadius: 12, border: "1px solid #E2E8F0" }}>
              <div style={{ width: 44, height: 44, borderRadius: 10, background: "#EFF6FF", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, flexShrink: 0 }}>
                {d.icon}
              </div>
              <div>
                <p style={{ fontSize: 11, letterSpacing: 2, textTransform: "uppercase", color: "#0EA5E9", fontWeight: 600, marginBottom: 4 }}>{d.label}</p>
                <p style={{ fontSize: 16, color: "#0F172A" }}>{d.value}</p>
              </div>
            </div>
          ))}

          {(instagram || facebook) && (
            <div style={{ marginTop: 24 }}>
              <p style={{ fontSize: 13, fontWeight: 600, color: "#0F172A", marginBottom: 12 }}>Follow Us</p>
              <div style={{ display: "flex", gap: 10 }}>
                {instagram && <a href={instagram} target="_blank" rel="noreferrer" style={{ padding: "8px 16px", background: "#F8FAFC", borderRadius: 8, border: "1px solid #E2E8F0", fontSize: 13, color: "#0369A1", textDecoration: "none", fontWeight: 500 }}>Instagram</a>}
                {facebook  && <a href={facebook}  target="_blank" rel="noreferrer" style={{ padding: "8px 16px", background: "#F8FAFC", borderRadius: 8, border: "1px solid #E2E8F0", fontSize: 13, color: "#0369A1", textDecoration: "none", fontWeight: 500 }}>Facebook</a>}
              </div>
            </div>
          )}

          {mapUrl && (
            <div style={{ marginTop: 28, borderRadius: 12, overflow: "hidden", border: "1px solid #E2E8F0" }}>
              <iframe src={mapUrl} width="100%" height="220" style={{ border: 0, display: "block" }} loading="lazy" allowFullScreen referrerPolicy="no-referrer-when-downgrade" />
            </div>
          )}
        </div>

        {/* Client-side contact form */}
        <ContactForm />
      </section>

      {/* Review CTA */}
      <section style={{ padding: "60px 5vw", background: "#EFF6FF", textAlign: "center" }}>
        <h2 style={{ fontSize: 26, color: "#0F172A", marginBottom: 12 }}>Had a great experience?</h2>
        <p style={{ fontSize: 15, color: "#475569", marginBottom: 24 }}>Share your story and help other patients make informed decisions.</p>
        <Link href="/reviews" style={{ background: "#0EA5E9", color: "#fff", padding: "12px 32px", fontSize: 15, fontWeight: 600, borderRadius: "8px", textDecoration: "none", display: "inline-block" }}>
          Leave a Review →
        </Link>
      </section>

      <Footer />
    </div>
  );
}
