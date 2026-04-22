"use client";
import Link from "next/link";
import { Treatment } from "../../lib/types";

function formatPrice(p: number) { return `₹${p.toLocaleString("en-IN")}`; }
function formatDuration(mins: number) {
  if (mins < 60) return `${mins} min`;
  const h = Math.floor(mins / 60), m = mins % 60;
  return m ? `${h}h ${m}min` : `${h}h`;
}

const CATEGORY_BADGE: Record<string, { bg: string; text: string }> = {
  "Preventive":   { bg: "#DCFCE7", text: "#166534" },
  "Cosmetic":     { bg: "#FEF3C7", text: "#92400E" },
  "Endodontics":  { bg: "#EDE9FE", text: "#5B21B6" },
  "Orthodontics": { bg: "#E0F2FE", text: "#0369A1" },
  "Oral Surgery": { bg: "#FFE4E6", text: "#9F1239" },
};
const DEFAULT_BADGE = { bg: "#F1F5F9", text: "#475569" };

export default function TreatmentCard({ t, featured }: { t: Treatment; featured: boolean }) {
  const badge = CATEGORY_BADGE[t.category ?? ""] ?? DEFAULT_BADGE;

  return (
    <Link href={`/treatments/${t.id}`} style={{ textDecoration: "none" }}>
      <div className={featured ? "treatmentCard featured" : "treatmentCard"} style={{
        background: featured ? "linear-gradient(135deg, #0EA5E9 0%, #0369A1 100%)" : "#fff",
        borderRadius: 16,
        padding: "36px 32px",
        height: "100%", display: "flex", flexDirection: "column",
        border: featured ? "none" : "1px solid #E2E8F0",
        boxShadow: featured
          ? "0 8px 32px rgba(14,165,233,0.30)"
          : "0 2px 12px rgba(0,0,0,0.04)",
        transition: "transform 0.2s, box-shadow 0.2s",
        cursor: "pointer",
      }}>
        {t.category && (
          <span style={{
            display: "inline-block", alignSelf: "flex-start",
            padding: "4px 12px", fontSize: 11, fontWeight: 600, letterSpacing: 1.5,
            textTransform: "uppercase", marginBottom: 20, borderRadius: 100,
            background: featured ? "rgba(255,255,255,0.2)" : badge.bg,
            color: featured ? "#fff" : badge.text,
          }}>
            {t.category}
          </span>
        )}

        <p style={{ fontSize: 12, letterSpacing: 1, textTransform: "uppercase", marginBottom: 14,
          color: featured ? "rgba(255,255,255,0.7)" : "#64748B" }}>
          {formatDuration(t.duration)}
        </p>

        <h3 style={{ fontSize: 22, marginBottom: 12, fontWeight: 600, lineHeight: 1.25,
          color: featured ? "#fff" : "#0F172A" }}>
          {t.name}
        </h3>

        <p style={{ fontSize: 14, lineHeight: 1.8, marginBottom: 28, flex: 1,
          color: featured ? "rgba(255,255,255,0.85)" : "#475569" }}>
          {t.description}
        </p>

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingTop: 20,
          borderTop: `1px solid ${featured ? "rgba(255,255,255,0.2)" : "#F1F5F9"}` }}>
          <span style={{ fontFamily: "Playfair Display, serif", fontSize: 28, fontWeight: 600,
            color: featured ? "#fff" : "#0EA5E9" }}>
            {formatPrice(t.price)}
          </span>
          <span style={{ fontSize: 13, fontWeight: 600,
            color: featured ? "rgba(255,255,255,0.9)" : "#0EA5E9",
            background: featured ? "rgba(255,255,255,0.15)" : "#EFF6FF",
            padding: "6px 14px", borderRadius: 8 }}>
            Book Now →
          </span>
        </div>
      </div>

      <style>{`
        .treatmentCard:hover {
          transform: translateY(-6px);
          box-shadow: 0 8px 32px rgba(14,165,233,0.12);
        }
        .treatmentCard.featured:hover {
          box-shadow: 0 16px 48px rgba(14,165,233,0.40);
        }
      `}</style>
    </Link>
  );
}
