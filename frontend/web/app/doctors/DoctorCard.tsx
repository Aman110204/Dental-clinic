"use client";
import Link from "next/link";
import { Doctor } from "../../lib/types";

const AVATAR_BG = ["#DBEAFE", "#E0F2FE", "#EFF6FF", "#F0F9FF"];

export default function DoctorCard({ doctor, index }: { doctor: Doctor; index: number }) {
  return (
    <Link href={`/doctors/${doctor.id}`} style={{ textDecoration: "none", color: "inherit" }}>
      <div className="doctorCard" style={{
        background: "#fff", borderRadius: 16, overflow: "hidden",
        border: "1px solid #E2E8F0",
        boxShadow: "0 2px 12px rgba(0,0,0,0.04)",
        transition: "transform 0.2s, box-shadow 0.2s", cursor: "pointer",
      }}>
        {/* Avatar area */}
        <div style={{
          width: "100%", aspectRatio: "4/3", position: "relative",
          background: doctor.image ? `url(${doctor.image}) center/cover` : AVATAR_BG[index % AVATAR_BG.length],
          display: "flex", alignItems: "center", justifyContent: "center",
        }}>
          {/* Blue top accent */}
          <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 4, background: "#0EA5E9" }} />
          {!doctor.image && (
            <span style={{ fontFamily: "Playfair Display, serif", fontSize: 64, color: "#0EA5E9", opacity: 0.4, fontWeight: 600 }}>
              {doctor.name.split(" ").pop()?.charAt(0)}
            </span>
          )}
          {/* Experience badge */}
          <div style={{
            position: "absolute", bottom: 14, right: 14,
            background: "#0EA5E9", borderRadius: 100,
            padding: "4px 12px", fontSize: 12, fontWeight: 600, color: "#fff",
            boxShadow: "0 2px 8px rgba(14,165,233,0.4)",
          }}>
            {doctor.experience} yrs
          </div>
        </div>

        {/* Info */}
        <div style={{ padding: "20px 24px 24px" }}>
          <h3 style={{ fontSize: 18, fontWeight: 600, color: "#0F172A", marginBottom: 4 }}>
            {doctor.name}
          </h3>
          <p style={{ fontSize: 13, color: "#0EA5E9", fontWeight: 600, marginBottom: 12 }}>
            {doctor.specialization}
          </p>
          <div style={{ display: "flex", gap: 2, marginBottom: 16 }}>
            {[1,2,3,4,5].map(s => <span key={s} style={{ color: "#F59E0B", fontSize: 13 }}>★</span>)}
          </div>
          <div style={{
            padding: "8px 14px", background: "#EFF6FF", borderRadius: 8,
            fontSize: 13, fontWeight: 600, color: "#0369A1", textAlign: "center",
          }}>
            View Profile →
          </div>
        </div>
      </div>

      <style>{`
        .doctorCard:hover {
          transform: translateY(-6px);
          box-shadow: 0 12px 40px rgba(14,165,233,0.16);
        }
      `}</style>
    </Link>
  );
}
