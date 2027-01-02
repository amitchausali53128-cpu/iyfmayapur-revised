import { useEffect, useState } from "react";
import { events as defaultEvents } from "../data/events";
import { getValidToken, isAdminSession } from "../pages/sadhna/utils/authSession";

const CMS_STORAGE_KEY = "iyf_site_cms_v1";
const CMS_CHANGE_EVENT = "iyf-cms-change";
const SADHNA_API_URL = import.meta.env.VITE_SADHNA_API_URL || "http://localhost:4000";

export function getDefaultCmsContent() {
  return {
    announcement: {
      enabled: false,
      badge: "Announcement",
      message: "Welcome to IYF Sridham Mayapur — explore our free courses and upcoming gatherings.",
      linkLabel: "Explore Courses",
      linkUrl: "/lms",
    },
    home: {
      heroEyebrow: "Youth for a Brighter Tomorrow",
      heroSubtitle: "Building a generation of kind, conscious and capable leaders for a better world.",
      heroTagline: "Inspire • Connect • Serve",
      ctaEyebrow: "Your journey can begin today.",
      ctaTitleLine1: "Come as you are.",
      ctaTitleLine2: "Grow into who you can be.",
      ctaButtonLabel: "Meet the community",
      ctaButtonLink: "/events",
    },
    events: defaultEvents.map((event) => ({
      ...event,
      highlights: Array.isArray(event.highlights) ? [...event.highlights] : [],
    })),
    updatedAt: null,
  };
}

function normalizeCmsContent(raw) {
  const defaults = getDefaultCmsContent();
  if (!raw || typeof raw !== "object") return defaults;

  return {
    announcement: {
      ...defaults.announcement,
      ...(raw.announcement && typeof raw.announcement === "object" ? raw.announcement : {}),
    },
    home: {
      ...defaults.home,
      ...(raw.home && typeof raw.home === "object" ? raw.home : {}),
    },
    events:
      Array.isArray(raw.events) && raw.events.length > 0
        ? raw.events.map((event) => ({
            ...event,
            highlights: Array.isArray(event.highlights) ? event.highlights : [],
          }))
        : defaults.events,
    updatedAt: raw.updatedAt || null,
  };
}

export function getCmsContent() {
  try {
    const raw = localStorage.getItem(CMS_STORAGE_KEY);
    if (!raw) return getDefaultCmsContent();
    return normalizeCmsContent(JSON.parse(raw));
  } catch {
    return getDefaultCmsContent();
  }
}

export function setLocalCmsContent(content) {
  const normalized = normalizeCmsContent({
    ...content,
    updatedAt: new Date().toISOString(),
  });
  try {
    localStorage.setItem(CMS_STORAGE_KEY, JSON.stringify(normalized));
  } catch {
    // Ignore storage quota errors
  }
  window.dispatchEvent(new Event(CMS_CHANGE_EVENT));
  return normalized;
}

export function resetCmsContentLocal() {
  try {
    localStorage.removeItem(CMS_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
  const defaults = getDefaultCmsContent();
  window.dispatchEvent(new Event(CMS_CHANGE_EVENT));
  return defaults;
}

export async function fetchCmsContentRemote() {
  try {
    const response = await fetch(`${SADHNA_API_URL}/api/cms`, {
      headers: { "x-skip-loader": "true" },
    });
    if (!response.ok) return null;
    const data = await response.json();
    const content = data?.content || data;
    if (!content || typeof content !== "object") return null;
    const normalized = setLocalCmsContent(content);
    return normalized;
  } catch {
    return null;
  }
}

export async function saveCmsContent(content) {
  const token = getValidToken();
  if (!token || !isAdminSession()) {
    const error = new Error("Admin access is required to save CMS changes.");
    error.status = 403;
    throw error;
  }

  const normalized = normalizeCmsContent({
    ...content,
    updatedAt: new Date().toISOString(),
  });

  let syncedRemote = false;

  try {
    const response = await fetch(`${SADHNA_API_URL}/api/cms`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        "x-skip-loader": "true",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ content: normalized }),
    });

    if (response.ok) {
      syncedRemote = true;
    } else if (response.status === 404 || response.status === 405) {
      syncedRemote = false;
    } else {
      const data = await response.json().catch(() => ({}));
      const error = new Error(data.message || "Unable to save CMS content.");
      error.status = response.status;
      throw error;
    }
  } catch (err) {
    if (err.status) throw err;
    syncedRemote = false;
  }

  const saved = setLocalCmsContent(normalized);
  return { content: saved, syncedRemote };
}

export function slugifyEventTitle(title) {
  return String(title || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export function useCmsContent() {
  const [content, setContent] = useState(getCmsContent);

  useEffect(() => {
    const sync = () => setContent(getCmsContent());
    window.addEventListener(CMS_CHANGE_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(CMS_CHANGE_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  return content;
}
