/* global process, Buffer */
import { timingSafeEqual } from "node:crypto";

const HEALTH_PROBE_TIMEOUT_MS = 2500;
const WAKE_WAIT_TIMEOUT_MS = 6000;
const NOTIFY_COOLDOWN_MS = 90_000;

// In-memory cooldown in warm serverless instances to avoid duplicate wake-up texts during Telegram retries.
const recentlyNotifiedChats = new Map();

function verifyTelegramSecret(receivedSecret) {
  const expectedSecret = process.env.TELEGRAM_WEBHOOK_SECRET;
  if (!expectedSecret) {
    return true;
  }
  if (!receivedSecret) {
    return false;
  }

  const expectedBuf = Buffer.from(expectedSecret, "utf8");
  const receivedBuf = Buffer.from(String(receivedSecret), "utf8");
  if (expectedBuf.length !== receivedBuf.length) {
    return false;
  }

  return timingSafeEqual(expectedBuf, receivedBuf);
}

function getBackendBaseUrl() {
  const raw =
    process.env.SADHNA_BACKEND_URL || process.env.VITE_SADHNA_API_URL || "";
  return raw.replace(/\/+$/, "");
}

function shouldSendWakeNotice(chatId) {
  if (!chatId) return false;
  const now = Date.now();
  const lastSent = recentlyNotifiedChats.get(String(chatId));
  if (lastSent && now - lastSent < NOTIFY_COOLDOWN_MS) {
    return false;
  }
  recentlyNotifiedChats.set(String(chatId), now);
  return true;
}

async function sendTelegramWakeMessage(chatId) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token || !chatId) return;

  try {
    await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: chatId,
        text: "Starting the server, please wait ~1 min...",
      }),
      signal: AbortSignal.timeout(3000),
    });
  } catch (err) {
    console.warn("Failed to send wake-up Telegram message:", err.message);
  }
}

async function checkBackendAwake(backendUrl) {
  try {
    const res = await fetch(`${backendUrl}/health`, {
      method: "GET",
      signal: AbortSignal.timeout(HEALTH_PROBE_TIMEOUT_MS),
    });
    return res.ok;
  } catch {
    return false;
  }
}

async function forwardWebhookToBackend(backendUrl, update, secretHeader, timeoutMs) {
  const headers = { "Content-Type": "application/json" };
  const tokenToForward = secretHeader || process.env.TELEGRAM_WEBHOOK_SECRET;
  if (tokenToForward) {
    headers["x-telegram-bot-api-secret-token"] = tokenToForward;
  }

  const res = await fetch(`${backendUrl}/api/telegram/webhook`, {
    method: "POST",
    headers,
    body: JSON.stringify(update),
    signal: AbortSignal.timeout(timeoutMs),
  });

  if (!res.ok) {
    throw new Error(`Backend webhook returned ${res.status}`);
  }
}

export default async function handler(request, response) {
  if (request.method !== "POST") {
    return response.status(405).json({ error: "Method not allowed" });
  }

  const secretHeader = request.headers["x-telegram-bot-api-secret-token"];
  if (!verifyTelegramSecret(secretHeader)) {
    return response.status(403).json({ error: "Invalid webhook secret" });
  }

  const backendUrl = getBackendBaseUrl();
  if (!backendUrl) {
    console.error("SADHNA_BACKEND_URL is not configured.");
    return response.status(500).json({ error: "Backend URL not configured" });
  }

  const update = request.body || {};
  const isAwake = await checkBackendAwake(backendUrl);

  if (isAwake) {
    try {
      await forwardWebhookToBackend(backendUrl, update, secretHeader, 7000);
      return response.status(200).json({ ok: true, mode: "warm" });
    } catch (err) {
      console.warn("Warm forward failed, falling back to wake flow:", err.message);
    }
  }

  // Trigger backend wake-up immediately while notifying the user.
  const wakeForwardPromise = forwardWebhookToBackend(
    backendUrl,
    update,
    secretHeader,
    WAKE_WAIT_TIMEOUT_MS
  )
    .then(() => true)
    .catch(() => false);

  const message = update?.message;
  const isPrivateUserMessage =
    message && !message.from?.is_bot && message.chat?.type === "private";
  const chatId = isPrivateUserMessage ? message.chat.id : null;

  if (chatId && shouldSendWakeNotice(chatId)) {
    await sendTelegramWakeMessage(chatId);
  }

  const deliveredDuringWait = await wakeForwardPromise;
  if (deliveredDuringWait) {
    return response.status(200).json({ ok: true, mode: "woke" });
  }

  // Return 503 so Telegram retries the update once Render finishes cold-starting.
  return response.status(503).json({
    ok: false,
    waking: true,
    message: "Backend is waking up; please retry.",
  });
}

export function __resetCooldownForTests() {
  recentlyNotifiedChats.clear();
}
