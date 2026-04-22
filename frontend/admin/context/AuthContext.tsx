"use client";
import {
  createContext, useContext, useState,
  useEffect, useCallback, ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import { apiFetch, setTokens, clearTokens } from "../lib/api";
import { ClinicSession, saveSession, loadSession, clearSession } from "../lib/auth";

interface AuthState {
  user:    ClinicSession | null;
  loading: boolean;
  login:   (email: string, password: string) => Promise<void>;
  logout:  () => void;
}

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user,    setUser]    = useState<ClinicSession | null>(null);
  const [loading, setLoading] = useState(true);
  const router                = useRouter();

  // Hydrate from localStorage on mount
  useEffect(() => {
    setUser(loadSession());
    setLoading(false);
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const res = await apiFetch<{
      accessToken:  string;
      refreshToken: string;
      clinic: { id: string; name: string; email: string };
    }>("/api/auth/login", {
      method:   "POST",
      body:     JSON.stringify({ email, password }),
      skipAuth: true,
    });

    setTokens(res.accessToken, res.refreshToken);

    const session: ClinicSession = {
      id:    res.clinic.id,
      name:  res.clinic.name,
      email: res.clinic.email,
      role:  "CLINIC_ADMIN",
    };
    saveSession(session);
    setUser(session);
    router.push("/dashboard");
  }, [router]);

  const logout = useCallback(() => {
    clearTokens();
    clearSession();
    setUser(null);
    router.push("/login");
  }, [router]);

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
