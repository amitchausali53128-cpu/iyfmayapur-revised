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
