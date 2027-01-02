import { jwtDecode } from "jwt-decode";

export function isTokenValid(token) {
  if (!token || typeof token !== "string") {
    return false;
  }

  try {
    const decoded = jwtDecode(token);
    if (typeof decoded?.exp === "number" && decoded.exp * 1000 <= Date.now()) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

export function getStoredUser() {
  try {
    const raw = localStorage.getItem("user");
    const parsed = raw ? JSON.parse(raw) : null;
    return parsed && typeof parsed === "object" ? parsed : null;
  } catch {
    return null;
  }
}

export function updateStoredUser(patch = {}) {
  const existing = getStoredUser() || {};
  const next = { ...existing, ...patch };
  try {
    localStorage.setItem("user", JSON.stringify(next));
  } catch {
    // Ignore storage errors
  }
  window.dispatchEvent(new Event("auth-change"));
  return next;
}

export function clearAuthSession() {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  window.dispatchEvent(new Event("auth-change"));
}

export function getValidToken() {
  const token = localStorage.getItem("token");
  if (!token) return null;

  if (!isTokenValid(token)) {
    clearAuthSession();
    return null;
  }

  return token;
}

export function getUserRole() {
  const token = getValidToken();
  if (!token) return null;

  try {
    const decoded = jwtDecode(token);
    if (decoded?.role) {
      return String(decoded.role).toLowerCase();
    }
  } catch {
    return null;
  }

  const stored = getStoredUser();
  return stored?.role ? String(stored.role).toLowerCase() : null;
}

export function isAdminSession() {
  return getUserRole() === "admin";
}
