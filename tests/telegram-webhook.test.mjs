import test from "node:test";
import assert from "node:assert/strict";
import handler, { __resetCooldownForTests } from "../api/telegram/webhook.js";

function createMockRes() {
  return {
    statusCode: 200,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.body = payload;
      return this;
    },
  };
}

test("warm backend forwards immediately without wake-up message", async () => {
  __resetCooldownForTests();
  process.env.SADHNA_BACKEND_URL = "https://sadhna-backend.example.com";
  process.env.TELEGRAM_BOT_TOKEN = "fake-bot-token";
  process.env.TELEGRAM_WEBHOOK_SECRET = "secret-123";

  const origFetch = global.fetch;
  const calls = [];
  global.fetch = async (url, opts) => {
    calls.push({ url: String(url), method: opts?.method || "GET" });
    if (String(url).endsWith("/health")) {
      return { ok: true, status: 200 };
    }
    if (String(url).endsWith("/api/telegram/webhook")) {
      return { ok: true, status: 200 };
    }
    throw new Error(`Unexpected URL: ${url}`);
  };

  try {
    const res = createMockRes();
    await handler(
      {
        method: "POST",
        headers: { "x-telegram-bot-api-secret-token": "secret-123" },
        body: {
          update_id: 1,
          message: { chat: { id: 42, type: "private" }, from: { is_bot: false }, text: "Hi" },
        },
      },
      res
    );

    assert.equal(res.statusCode, 200);
    assert.equal(res.body.mode, "warm");
    assert.equal(calls.length, 2);
    assert.ok(!calls.some((c) => c.url.includes("api.telegram.org")));
  } finally {
    global.fetch = origFetch;
    delete process.env.SADHNA_BACKEND_URL;
    delete process.env.TELEGRAM_BOT_TOKEN;
    delete process.env.TELEGRAM_WEBHOOK_SECRET;
  }
});

test("sleeping backend sends wake-up message once, wakes backend, and returns 503 for retry", async () => {
  __resetCooldownForTests();
  process.env.SADHNA_BACKEND_URL = "https://sadhna-backend.example.com";
  process.env.TELEGRAM_BOT_TOKEN = "fake-bot-token";
  process.env.TELEGRAM_WEBHOOK_SECRET = "secret-123";

  const origFetch = global.fetch;
  const telegramCalls = [];
  const backendWebhookCalls = [];

  global.fetch = async (url, opts) => {
    if (String(url).endsWith("/health")) {
      return { ok: false, status: 503 };
    }
    if (String(url).includes("api.telegram.org")) {
      telegramCalls.push(JSON.parse(opts.body));
      return { ok: true, status: 200 };
    }
    if (String(url).endsWith("/api/telegram/webhook")) {
      backendWebhookCalls.push(JSON.parse(opts.body));
      return { ok: false, status: 503 };
    }
    throw new Error(`Unexpected URL: ${url}`);
  };

  try {
    const req = {
      method: "POST",
      headers: { "x-telegram-bot-api-secret-token": "secret-123" },
      body: {
        update_id: 2,
        message: { chat: { id: 99, type: "private" }, from: { is_bot: false }, text: "Hare Krishna" },
      },
    };

    const res1 = createMockRes();
    await handler(req, res1);
    assert.equal(res1.statusCode, 503);
    assert.equal(telegramCalls.length, 1);
    assert.equal(telegramCalls[0].chat_id, 99);
    assert.match(telegramCalls[0].text, /Starting the server/i);
    assert.equal(backendWebhookCalls.length, 1);

    // Simulated Telegram retry while backend is still booting: no duplicate wake-up message
    const res2 = createMockRes();
    await handler(req, res2);
    assert.equal(res2.statusCode, 503);
    assert.equal(telegramCalls.length, 1);
    assert.equal(backendWebhookCalls.length, 2);
  } finally {
    global.fetch = origFetch;
    delete process.env.SADHNA_BACKEND_URL;
    delete process.env.TELEGRAM_BOT_TOKEN;
    delete process.env.TELEGRAM_WEBHOOK_SECRET;
  }
});

test("rejects requests with invalid webhook secret", async () => {
  process.env.TELEGRAM_WEBHOOK_SECRET = "secret-123";
  try {
    const res = createMockRes();
    await handler(
      {
        method: "POST",
        headers: { "x-telegram-bot-api-secret-token": "wrong" },
        body: {},
      },
      res
    );
    assert.equal(res.statusCode, 403);
  } finally {
    delete process.env.TELEGRAM_WEBHOOK_SECRET;
  }
});
