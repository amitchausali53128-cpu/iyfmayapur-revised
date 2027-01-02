const STORAGE_KEY = "color-scheme";
const MEDIA_QUERY = "(prefers-color-scheme: dark)";

function getMetaTag() {
  if (typeof document === "undefined") return null;
  return document.querySelector('meta[name="color-scheme"]');
}

export function getStoredScheme() {
  try {
    const value = window.localStorage.getItem(STORAGE_KEY);
    return value === "light" || value === "dark" ? value : null;
  } catch {
    return null;
  }
}

export function getSystemScheme() {
  if (typeof window === "undefined" || !window.matchMedia) return "light";
  return window.matchMedia(MEDIA_QUERY).matches ? "dark" : "light";
}

export function getEffectiveScheme() {
  const stored = getStoredScheme();
  return stored ?? getSystemScheme();
}

export function applyMetaScheme(stored) {
  const meta = getMetaTag();
  if (!meta) return;
  meta.content = stored === "light" || stored === "dark" ? stored : "light dark";
}

export function toggleColorScheme() {
  const system = getSystemScheme();
  const current = getEffectiveScheme();
  const target = current === "dark" ? "light" : "dark";
  const nextStored = target === system ? null : target;

  try {
    if (nextStored) {
      window.localStorage.setItem(STORAGE_KEY, nextStored);
    } else {
      window.localStorage.removeItem(STORAGE_KEY);
    }
  } catch {
    // Still apply for the current session when storage is unavailable
  }

  applyMetaScheme(nextStored);
  window.dispatchEvent(new Event("color-scheme-change"));
  return nextStored ?? system;
}

export function subscribeColorScheme(callback) {
  if (typeof window === "undefined") return () => {};

  const handleStorage = (event) => {
    if (event.key === STORAGE_KEY || event.key === null) {
      applyMetaScheme(getStoredScheme());
      callback(getEffectiveScheme());
    }
  };

  const media = window.matchMedia?.(MEDIA_QUERY);
  const handleMediaChange = () => {
    // Never remove a stored override when system preference changes to match it.
    callback(getEffectiveScheme());
  };

  const handleLocalChange = () => {
    callback(getEffectiveScheme());
  };

  window.addEventListener("storage", handleStorage);
  window.addEventListener("color-scheme-change", handleLocalChange);
  media?.addEventListener?.("change", handleMediaChange);

  return () => {
    window.removeEventListener("storage", handleStorage);
    window.removeEventListener("color-scheme-change", handleLocalChange);
    media?.removeEventListener?.("change", handleMediaChange);
  };
}
