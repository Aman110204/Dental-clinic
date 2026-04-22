export interface SuperAdminSession {
  id:    string;
  name:  string;
  email: string;
  role:  "SUPER_ADMIN";
}

export const saveSession = (s: SuperAdminSession) =>
  localStorage.setItem("sa_user", JSON.stringify(s));

export const loadSession = (): SuperAdminSession | null => {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem("sa_user");
    return raw ? (JSON.parse(raw) as SuperAdminSession) : null;
  } catch { return null; }
};

export const clearSession = () => localStorage.removeItem("sa_user");
