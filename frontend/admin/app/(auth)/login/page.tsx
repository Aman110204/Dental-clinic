"use client";
import { useState, FormEvent } from "react";
import { useAuth } from "../../../context/AuthContext";

export default function LoginPage() {
  const { login }               = useAuth();
  const [email,    setEmail]    = useState("");
  const [password, setPassword] = useState("");
  const [error,    setError]    = useState("");
  const [loading,  setLoading]  = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login(email, password);
      // login() in AuthContext calls setTokens() which sets the cookie,
      // then router.push("/dashboard")
    } catch (err: any) {
      setError(err.message || "Invalid email or password");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: "100vh", display: "flex",
      background: "linear-gradient(135deg, #1C2B3A 0%, #2A3F52 100%)",
    }}>

      {/* ── Left form panel ── */}
      <div style={{ width: "50%", display: "flex", alignItems: "center", justifyContent: "center", padding: 60 }}>
        <div style={{ maxWidth: 400, width: "100%" }}>

          <div style={{ marginBottom: 48 }}>
            <span style={{ fontFamily: "Cormorant Garamond, serif", fontSize: 28, fontWeight: 600, color: "#fff" }}>
              Dental<span style={{ color: "#7A9E7E" }}>Hub</span>
            </span>
            <p style={{ fontSize: 11, color: "#FFFFFF44", marginTop: 4, letterSpacing: 2, textTransform: "uppercase" }}>
              Admin Panel
            </p>
          </div>

          <h1 style={{ fontFamily: "Cormorant Garamond, serif", fontSize: 40, color: "#fff", fontWeight: 300, marginBottom: 8 }}>
            Welcome Back
          </h1>
          <p style={{ fontSize: 14, color: "#FFFFFF66", marginBottom: 40 }}>
            Sign in to manage your clinic.
          </p>

          {/* Error banner */}
          {error && (
            <div style={{
              background: "#9E3A3A22", border: "1px solid #9E3A3A66",
              color: "#ffaaaa", fontSize: 13, padding: "12px 16px",
              marginBottom: 24, borderRadius: 2,
            }}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            <div>
              <label style={{ fontSize: 11, letterSpacing: 2, textTransform: "uppercase", color: "#FFFFFF66", display: "block", marginBottom: 8 }}>
                Email
              </label>
              <input
                type="email" value={email} required disabled={loading}
                onChange={e => setEmail(e.target.value)}
                placeholder="admin@clinic.com"
                style={{ width: "100%", padding: "14px 16px", background: "#FFFFFF10", border: "1px solid #FFFFFF20", color: "#fff", fontSize: 14, outline: "none", opacity: loading ? 0.6 : 1 }}
              />
            </div>

            <div>
              <label style={{ fontSize: 11, letterSpacing: 2, textTransform: "uppercase", color: "#FFFFFF66", display: "block", marginBottom: 8 }}>
                Password
              </label>
              <input
                type="password" value={password} required disabled={loading}
                onChange={e => setPassword(e.target.value)}
                placeholder="••••••••"
                style={{ width: "100%", padding: "14px 16px", background: "#FFFFFF10", border: "1px solid #FFFFFF20", color: "#fff", fontSize: 14, outline: "none", opacity: loading ? 0.6 : 1 }}
              />
            </div>

            <button
              type="submit" disabled={loading}
              style={{
                background: loading ? "#4A6E4E" : "#7A9E7E", color: "#fff",
                padding: "14px", border: "none", fontSize: 14,
                letterSpacing: 1, textTransform: "uppercase", marginTop: 8,
                cursor: loading ? "not-allowed" : "pointer", transition: "background 0.2s",
              }}
            >
              {loading ? "Signing in…" : "Sign In"}
            </button>
          </form>
        </div>
      </div>

      {/* ── Right decorative panel ── */}
      <div style={{
        width: "50%",
        background: "linear-gradient(160deg, #4A6E4E 0%, #7A9E7E 100%)",
        display: "flex", alignItems: "center", justifyContent: "center",
      }}>
        <div style={{ textAlign: "center", color: "#fff" }}>
          <div style={{ fontFamily: "Cormorant Garamond, serif", fontSize: 64, opacity: 0.3 }}>✦</div>
          <p style={{ fontSize: 14, opacity: 0.7, marginTop: 16, letterSpacing: 1 }}>Manage your clinic with ease</p>
        </div>
      </div>
    </div>
  );
}
