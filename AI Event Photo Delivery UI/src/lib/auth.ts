export interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: "admin" | "photographer";
  logoUrl?: string;
}

export function saveAuth(token: string, user: AuthUser) {
  localStorage.setItem("auth_token", token);
  localStorage.setItem("auth_user", JSON.stringify(user));
}

export function clearAuth() {
  localStorage.removeItem("auth_token");
  localStorage.removeItem("auth_user");
}

export function getToken(): string | null {
  return localStorage.getItem("auth_token");
}

export function getUser(): AuthUser | null {
  const raw = localStorage.getItem("auth_user");
  if (!raw) return null;
  try { return JSON.parse(raw); } catch { return null; }
}

export function isAuthenticated(role?: string): boolean {
  const token = getToken();
  const user = getUser();
  if (!token || !user) return false;
  if (role && user.role !== role) return false;
  return true;
}
