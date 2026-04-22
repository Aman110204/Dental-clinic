const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

export const getAccessToken  = () =>
  typeof window !== "undefined" ? localStorage.getItem("sa_accessToken")  : null;
export const getRefreshToken = () =>
  typeof window !== "undefined" ? localStorage.getItem("sa_refreshToken") : null;

export const setTokens = (access: string, refresh: string) => {
  localStorage.setItem("sa_accessToken",  access);
  localStorage.setItem("sa_refreshToken", refresh);
  document.cookie = `sa_accessToken=${access}; path=/; max-age=${60 * 60 * 24 * 7}; SameSite=Lax`;
};

export const clearTokens = () => {
  localStorage.removeItem("sa_accessToken");
  localStorage.removeItem("sa_refreshToken");
  localStorage.removeItem("sa_user");
  document.cookie = "sa_accessToken=; path=/; max-age=0";
};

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
      localStorage.setItem("sa_accessToken", accessToken);
      document.cookie = `sa_accessToken=${accessToken}; path=/; max-age=${60 * 60 * 24 * 7}; SameSite=Lax`;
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

interface ApiOptions extends RequestInit { skipAuth?: boolean; }

export async function apiFetch<T = unknown>(path: string, options: ApiOptions = {}): Promise<T> {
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

  if (res.status === 401 && !skipAuth) {
    const newToken = await silentRefresh();
    if (newToken) {
      headers["Authorization"] = `Bearer ${newToken}`;
      res = await fetch(`${API_BASE}${path}`, { ...rest, headers });
    }
  }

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
