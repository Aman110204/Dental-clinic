export interface ClinicSession {
  id:    string;
  name:  string;
  email: string;
  role:  "CLINIC_ADMIN";
}

export const saveSession = (s: ClinicSession) =>
  localStorage.setItem("clinic", JSON.stringify(s));

export const loadSession = (): ClinicSession | null => {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem("clinic");
    return raw ? (JSON.parse(raw) as ClinicSession) : null;
  } catch { return null; }
};

export const clearSession = () => localStorage.removeItem("clinic");
