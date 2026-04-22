"use client";
import { useState, FormEvent } from "react";
import { useAuth } from "../../../context/AuthContext";

export default function SuperLoginPage() {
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
    } catch (err: any) {
      setError(err.message || "Invalid credentials");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: "100vh",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      background: "linear-gradient(135deg, #0F1923 0%, #1A2A3A 50%, #0F1923 100%)",
    }}>
      {/* Card */}
      <div style={{
        width: "100%", maxWidth: 440,
        background: "#FFFFFF08",
        border: "1px solid #FFFFFF12",
        padding: "52px 48px",
      }}>

        {/* Logo */}
        <div style={{ textAlign: "center", marginBottom: 48 }}>
          <div style={{
            display: "inline-flex", alignItems: "center", justifyContent: "center",
            width: 52, height: 52, borderRadius: "50%",
            background: "linear-gradient(135deg, #C9A84C, #E8C97A)",
            marginBottom: 20,
          }}>
            <span style={{ fontSize: 22, color: "#0F1923" }}>✦</span>
          </div>
          <div>
            <span style={{ fontFamily: "Cormorant Garamond, serif", fontSize: 26, fontWeight: 600, color: "#fff" }}>
              Dental<span style={{ color: "#C9A84C" }}>Hub</span>
            </span>
            <p style={{ fontSize: 10, color: "#FFFFFF44", marginTop: 4, letterSpacing: 3, textTransform: "uppercase" }}>
              Super Admin Portal
            </p>
          </div>
        </div>

        <h1 style={{
          fontFamily: "Cormorant Garamond, serif",
          fontSize: 32, fontWeight: 300, color: "#fff",
          textAlign: "center", marginBottom: 6,
        }}>
          Platform Access
        </h1>
        <p style={{ fontSize: 13, color: "#FFFFFF44", textAlign: "center", marginBottom: 36 }}>
          Restricted to authorised administrators only
        </p>

        {/* Error */}
        {error && (
          <div style={{
            background: "#7A1F1F22", border: "1px solid #C0404066",
            color: "#ffaaaa", fontSize: 13, padding: "12px 16px",
            marginBottom: 24,
          }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div>
            <label style={{
              fontSize: 10, letterSpacing: 2, textTransform: "uppercase",
              color: "#FFFFFF55", display: "block", marginBottom: 8,
            }}>
              Admin Email
            </label>
            <input
              type="email" value={email} required disabled={loading}
              onChange={e => setEmail(e.target.value)}
              placeholder="super@dentalhub.com"
              style={{
                width: "100%", padding: "13px 16px",
                background: "#FFFFFF0A", border: "1px solid #FFFFFF18",
                color: "#fff", fontSize: 14, outline: "none",
                opacity: loading ? 0.6 : 1,
              }}
            />
          </div>

          <div>
            <label style={{
              fontSize: 10, letterSpacing: 2, textTransform: "uppercase",
              color: "#FFFFFF55", display: "block", marginBottom: 8,
            }}>
              Password
            </label>
            <input
              type="password" value={password} required disabled={loading}
              onChange={e => setPassword(e.target.value)}
              placeholder="••••••••••••"
              style={{
                width: "100%", padding: "13px 16px",
                background: "#FFFFFF0A", border: "1px solid #FFFFFF18",
                color: "#fff", fontSize: 14, outline: "none",
                opacity: loading ? 0.6 : 1,
              }}
            />
          </div>

          <button
            type="submit" disabled={loading}
            style={{
              marginTop: 8, padding: "14px",
              background: loading
                ? "linear-gradient(135deg, #9A7830, #B89040)"
                : "linear-gradient(135deg, #C9A84C, #E8C97A)",
              border: "none", color: "#0F1923",
              fontSize: 13, fontWeight: 500, letterSpacing: 1.5,
              textTransform: "uppercase",
              cursor: loading ? "not-allowed" : "pointer",
              transition: "opacity 0.2s",
            }}
          >
            {loading ? "Authenticating…" : "Access Platform"}
          </button>
        </form>

        <p style={{ fontSize: 11, color: "#FFFFFF22", textAlign: "center", marginTop: 32 }}>
          Unauthorised access attempts are logged and monitored.
        </p>
      </div>
    </div>
  );
}
