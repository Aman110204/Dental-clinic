"use client";
import Link from "next/link";

const LINKS = [
  { label: "Treatments", href: "/treatments" },
  { label: "Doctors",    href: "/doctors"    },
  { label: "About us",   href: "/about"      },
  { label: "Contact us", href: "/contact"    },
];

export default function Nav() {
  return (
    <nav style={{
      position: "fixed", top: 0, left: 0, right: 0, zIndex: 100,
      background: "rgba(255,255,255,0.95)", backdropFilter: "blur(12px)",
      borderBottom: "1px solid #E2E8F0",
      display: "flex", alignItems: "center", justifyContent: "space-between",
      padding: "0 5vw", height: 68,
      boxShadow: "0 1px 8px rgba(14,165,233,0.06)",
    }}>
      {/* Logo */}
      <Link href="/" style={{
        fontFamily: "Playfair Display, serif", fontSize: 22,
        fontWeight: 600, letterSpacing: 0.5, textDecoration: "none", color: "#0F172A",
      }}>
        Dental<span style={{ color: "#0EA5E9" }}>Hub</span>
      </Link>

      {/* Links */}
      <div style={{ display: "flex", gap: 36, alignItems: "center" }}>
        {LINKS.map(l => (
          <Link key={l.href} href={l.href} className="navLink" style={{
            fontSize: 14, fontWeight: 500,
            color: "#475569", textDecoration: "none",
            transition: "color 0.15s",
          }}>
            {l.label}
          </Link>
        ))}
        <Link href="/book" style={{
          background: "#0EA5E9", color: "#fff",
          padding: "10px 24px", fontSize: 14, fontWeight: 500,
          borderRadius: "8px", textDecoration: "none",
          boxShadow: "0 2px 8px rgba(14,165,233,0.3)",
          transition: "background 0.2s, transform 0.15s",
        }}>
          Book Appointment
        </Link>
      </div>

      <style>{`
        .navLink:hover {
          color: #0EA5E9 !important;
        }
      `}</style>
    </nav>
  );
}
