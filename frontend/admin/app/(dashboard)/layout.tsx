"use client";
import Link      from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect }              from "react";
import { useAuth }                from "../../context/AuthContext";

const NAV = [
  { label: "Dashboard",   href: "/dashboard",   icon: "⊞" },
  { label: "Appointment", href: "/appointments", icon: "📅" },
  { label: "Patient",     href: "/patients",     icon: "👤" },
  { label: "Doctor",      href: "/doctors",      icon: "🩺" },
  { label: "Treatment",   href: "/treatments",   icon: "💊" },
  { label: "CMS",         href: "/cms",          icon: "📝" },
  { label: "Payments",    href: "/payments",     icon: "₹"  },
  { label: "Analytics",   href: "/analytics",    icon: "📊" },
  { label: "Settings",    href: "/settings",     icon: "⚙"  },
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname              = usePathname();
  const { user, loading, logout } = useAuth();
  const router                = useRouter();

  useEffect(() => {
    if (!loading && !user) router.replace("/login");
  }, [loading, user, router]);

  if (loading || !user) return null;

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "#F4F6F8", fontFamily: "DM Sans, sans-serif" }}>

      {/* ── Sidebar ── */}
      <aside style={{
        width: 220, background: "#1C2B3A", color: "#fff",
        display: "flex", flexDirection: "column",
        position: "fixed", top: 0, left: 0, bottom: 0, zIndex: 50,
      }}>
        {/* Logo */}
        <div style={{ padding: "28px 24px", borderBottom: "1px solid #FFFFFF10" }}>
          <span style={{ fontFamily: "Cormorant Garamond, serif", fontSize: 20, fontWeight: 600 }}>
            Dental<span style={{ color: "#7A9E7E" }}>Hub</span>
          </span>
          <p style={{ fontSize: 11, color: "#FFFFFF44", marginTop: 4, letterSpacing: 1 }}>Admin Panel</p>
        </div>

        {/* Nav */}
        <nav style={{ flex: 1, padding: "16px 0", overflowY: "auto" }}>
          {NAV.map(item => {
            const active = pathname.startsWith(item.href);
            return (
              <Link key={item.href} href={item.href} style={{
                display: "flex", alignItems: "center", gap: 12,
                padding: "11px 24px", textDecoration: "none",
                background:  active ? "#FFFFFF10" : "transparent",
                color:       active ? "#fff"      : "#FFFFFF66",
                fontSize: 13, letterSpacing: 0.3,
                borderLeft:  active ? "2px solid #7A9E7E" : "2px solid transparent",
                transition: "all 0.15s",
              }}>
                <span style={{ fontSize: 15 }}>{item.icon}</span>
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Footer */}
        <div style={{ padding: "20px 24px", borderTop: "1px solid #FFFFFF10" }}>
          <p style={{ fontSize: 13, color: "#fff", fontWeight: 400, marginBottom: 2, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
            {user.name}
          </p>
          <p style={{ fontSize: 11, color: "#FFFFFF44", marginBottom: 14 }}>Clinic Admin</p>
          <button
            onClick={logout}
            className="signOutBtn"
            style={{
              width: "100%", padding: "8px 0",
              background: "transparent", border: "1px solid #FFFFFF20",
              color: "#FFFFFF66", fontSize: 12, letterSpacing: 1,
              textTransform: "uppercase", cursor: "pointer", transition: "all 0.15s",
            }}
          >
            Sign Out
          </button>
        </div>
      </aside>

      <style>{`
        .signOutBtn:hover {
          background: #FFFFFF10 !important;
          color: #fff !important;
        }
      `}</style>

      {/* ── Main ── */}
      <main style={{ marginLeft: 220, flex: 1, padding: "32px" }}>
        {children}
      </main>
    </div>
  );
}
