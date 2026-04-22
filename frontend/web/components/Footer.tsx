import Link from "next/link";

const LINKS = [
  { label: "Treatments", href: "/treatments" },
  { label: "Doctors",    href: "/doctors"    },
  { label: "About us",   href: "/about"      },
  { label: "Contact us", href: "/contact"    },
];

export default function Footer() {
  return (
    <footer style={{
      background: "#0F172A", color: "#fff",
      padding: "56px 5vw 36px",
    }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 32, marginBottom: 40 }}>
        {/* Brand */}
        <div>
          <Link href="/" style={{
            fontFamily: "Playfair Display, serif", fontSize: 22,
            fontWeight: 600, textDecoration: "none", color: "#fff",
            display: "block", marginBottom: 12,
          }}>
            Dental<span style={{ color: "#0EA5E9" }}>Hub</span>
          </Link>
          <p style={{ fontSize: 14, color: "#94A3B8", maxWidth: 240, lineHeight: 1.7 }}>
            Premium dental care with precision, warmth, and modern technology.
          </p>
        </div>

        {/* Links */}
        <div>
          <p style={{ fontSize: 12, fontWeight: 600, letterSpacing: 1.5, textTransform: "uppercase", color: "#64748B", marginBottom: 16 }}>
            Pages
          </p>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {LINKS.map(l => (
              <Link key={l.href} href={l.href} style={{
                fontSize: 14, color: "#94A3B8", textDecoration: "none", transition: "color 0.15s",
              }}>
                {l.label}
              </Link>
            ))}
          </div>
        </div>

        {/* Contact */}
        <div>
          <p style={{ fontSize: 12, fontWeight: 600, letterSpacing: 1.5, textTransform: "uppercase", color: "#64748B", marginBottom: 16 }}>
            Contact
          </p>
          <p style={{ fontSize: 14, color: "#94A3B8", marginBottom: 6 }}>+91 9990001234</p>
          <p style={{ fontSize: 14, color: "#94A3B8", marginBottom: 6 }}>contact@dentalhub.com</p>
          <p style={{ fontSize: 14, color: "#94A3B8" }}>Bangalore, Karnataka</p>
        </div>
      </div>

      <div style={{ borderTop: "1px solid #1E293B", paddingTop: 24, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
        <p style={{ fontSize: 13, color: "#475569" }}>© 2026 DentalHub. All rights reserved.</p>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#22C55E" }} />
          <span style={{ fontSize: 13, color: "#475569" }}>All systems operational</span>
        </div>
      </div>
    </footer>
  );
}
