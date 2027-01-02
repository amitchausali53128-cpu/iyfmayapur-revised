import {
  clearAuthSession,
  getStoredUser,
  getValidToken,
  updateStoredUser,
} from "../utils/authSession";

const API_BASE_URL =
  import.meta.env.VITE_SADHNA_API_URL || "http://localhost:4000";

const apiRequest = async (url, options = {}) => {
  const { skipLoader = false, headers: customHeaders = {}, ...fetchOptions } = options;
  const token = getValidToken();

  const response = await fetch(`${API_BASE_URL}${url}`, {
    ...fetchOptions,

    headers: {
      "Content-Type": "application/json",
      ...(skipLoader ? { "x-skip-loader": "true" } : {}),
      ...(token
        ? {
            Authorization: `Bearer ${token}`,
          }
        : {}),
      ...customHeaders,
    },
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    if (response.status === 401) {
      clearAuthSession();
    }
    const error = new Error(data.message || "Something went wrong");
    error.status = response.status;
    throw error;
  }

  return data;
};


// Get sadhana for a particular date
export const getSadhanaByDate = async (date, { skipLoader = false } = {}) => {
  return apiRequest(`/api/sadhana/${date}`, { skipLoader });
};


// Create sadhana
export const createSadhana = async (data) => {
  return apiRequest("/api/sadhana", {
    method: "POST",
    body: JSON.stringify(data),
  });
};


// Update sadhana
export const updateSadhana = async (date, data) => {
  return apiRequest(`/api/sadhana/${date}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
};


// Get all marks for graph
export const getMarksGraph = async ({ skipLoader = false } = {}) => {
  return apiRequest("/api/reports/marks-graph", { skipLoader });
};


// Get marks summary
export const getMarksSummary = async ({ skipLoader = false } = {}) => {
  return apiRequest("/api/reports/marks-summary", { skipLoader });
};

//Get all admins
export const getAllAdmins = async () => {
  return apiRequest("/api/user/admins");
}

//connect to an admin
export const connectToAdmin = async (adminId, studentIds) => {
  return apiRequest(`/api/relations/`, {
    method: "POST",
    body: JSON.stringify({ adminId, studentIds }),
  });
}

//get my connected admins
export const getMyConnectedAdmins = async (userId) => {
  return apiRequest(`/api/user/myadmins/${userId}`);
};

// Get linked Telegram details for current user
export const getTelegramLink = async () => {
  return apiRequest("/api/user/telegram");
};

// Link or update Telegram username for current user
export const linkTelegramUsername = async (telegramUsername) => {
  return apiRequest("/api/user/telegram", {
    method: "PUT",
    body: JSON.stringify({ telegramUsername }),
  });
};

// Generate one-time Telegram deep-link token for current user
export const generateTelegramLinkToken = async () => {
  return apiRequest("/api/user/telegram/link-token", {
    method: "POST",
  });
};

// Unlink Telegram account for current user
export const unlinkTelegram = async () => {
  return apiRequest("/api/user/telegram", {
    method: "DELETE",
  });
};

// Get Sadhu portal chatbot conversation history
export const getSadhuChatHistory = async () => {
  return apiRequest("/api/chat/sadhu", { skipLoader: true });
};

// Update current user's display name / username across Sadhna, LMS & Sadhu AI
export const updateUsername = async (rawName) => {
  const trimmed = String(rawName || "").trim().replace(/\s+/g, " ");
  if (trimmed.length < 2) {
    throw new Error("Username must be at least 2 characters.");
  }
  if (trimmed.length > 50) {
    throw new Error("Username must be 50 characters or fewer.");
  }

  const token = getValidToken();
  if (!token) {
    throw new Error("Please sign in to update your username.");
  }

  let syncedRemote = false;
  let remoteUser = null;

  try {
    const response = await fetch(`${API_BASE_URL}/api/user/profile`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        "x-skip-loader": "true",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ name: trimmed, username: trimmed }),
    });

    const data = await response.json().catch(() => ({}));

    if (response.ok) {
      syncedRemote = true;
      remoteUser = data?.user || null;
    } else if (response.status === 404 || response.status === 405) {
      // Backend endpoint not yet deployed — persist locally so all portals stay in sync
      syncedRemote = false;
    } else {
      if (response.status === 401) {
        clearAuthSession();
      }
      const error = new Error(data.message || "Unable to update username.");
      error.status = response.status;
      throw error;
    }
  } catch (err) {
    // Re-throw explicit API errors (400/401/403/409/etc.); fall back locally only on network failure
    if (err.status) {
      throw err;
    }
    syncedRemote = false;
  }

  const nextUser = updateStoredUser({
    ...(remoteUser || {}),
    name: remoteUser?.username || remoteUser?.name || trimmed,
    username: remoteUser?.username || remoteUser?.name || trimmed,
  });

  return {
    user: nextUser,
    syncedRemote,
  };
};

// Send a message to Sadhu in the Sadhna portal
export const sendSadhuChatMessage = async (message, selectedDate = null, userName = null) => {
  const stored = getStoredUser();
  const candidates = [stored?.username, userName, stored?.name];
  const preferredName =
    candidates
      .map((value) => String(value || "").trim())
      .find((value) => value && value.toLowerCase() !== "devotee") || "";

  return apiRequest("/api/chat/sadhu", {
    method: "POST",
    skipLoader: true,
    body: JSON.stringify({
      message,
      ...(selectedDate ? { selectedDate } : {}),
      ...(preferredName ? { userName: preferredName } : {}),
    }),
  });
};

// Clear Sadhu portal chatbot conversation history
export const clearSadhuChatHistory = async () => {
  return apiRequest("/api/chat/sadhu", {
    method: "DELETE",
    skipLoader: true,
  });
};