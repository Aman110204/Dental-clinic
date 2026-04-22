const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

// ── Token helpers ─────────────────────────────────────────────
export const getAccessToken  = () =>
  typeof window !== "undefined" ? localStorage.getItem("accessToken")  : null;
export const getRefreshToken = () =>
  typeof window !== "undefined" ? localStorage.getItem("refreshToken") : null;

export const setTokens = (access: string, refresh: string) => {
  localStorage.setItem("accessToken",  access);
  localStorage.setItem("refreshToken", refresh);
  // Mirror to cookie so Next.js middleware (edge runtime) can read it
  document.cookie = `accessToken=${access}; path=/; max-age=${60 * 60 * 24 * 7}; SameSite=Lax`;
};

export const clearTokens = () => {
  localStorage.removeItem("accessToken");
  localStorage.removeItem("refreshToken");
  localStorage.removeItem("clinic");
  document.cookie = "accessToken=; path=/; max-age=0";
};

// ── Silent refresh (deduped) ──────────────────────────────────
let refreshing: Promise<string | null> | null = null;

const silentRefresh = async (): Promise<string | null> => {
  if (refreshing) return refreshing;
  refreshing = (async () => {
    const rt = getRefreshToken();
    if (!rt) return null;
    try {
      const res = await fetch(`${API_BASE}/api/auth/refresh`, {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({ refreshToken: rt }),
      });
      if (!res.ok) { clearTokens(); return null; }
      const { accessToken } = await res.json();
      localStorage.setItem("accessToken", accessToken);
      document.cookie = `accessToken=${accessToken}; path=/; max-age=${60 * 60 * 24 * 7}; SameSite=Lax`;
      return accessToken as string;
    } catch {
      clearTokens();
      return null;
    } finally {
      refreshing = null;
    }
  })();
  return refreshing;
};

// ── Core fetch wrapper ────────────────────────────────────────
interface ApiOptions extends RequestInit {
  skipAuth?: boolean;
}

export async function apiFetch<T = unknown>(
  path: string,
  options: ApiOptions = {}
): Promise<T> {
  const { skipAuth = false, ...rest } = options;
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(rest.headers as Record<string, string>),
  };

  if (!skipAuth) {
    const token = getAccessToken();
    if (token) headers["Authorization"] = `Bearer ${token}`;
  }

  let res = await fetch(`${API_BASE}${path}`, { ...rest, headers });

  // Try refresh once on 401
  if (res.status === 401 && !skipAuth) {
    const newToken = await silentRefresh();
    if (newToken) {
      headers["Authorization"] = `Bearer ${newToken}`;
      res = await fetch(`${API_BASE}${path}`, { ...rest, headers });
    }
  }

  // Still 401 after refresh → boot to login
  if (res.status === 401) {
    clearTokens();
    window.location.href = "/login";
    throw new Error("Session expired");
  }

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error((body as any).error || `Request failed: ${res.status}`);
  }

  return res.json() as Promise<T>;
}
