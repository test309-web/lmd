import "dotenv/config";
import path from "node:path";

const num = (value, fallback, min = 1) => {
  const n = Number(value);
  return Number.isFinite(n) && n >= min ? n : fallback;
};

export const config = Object.freeze({
  apiKey: process.env.OPENROUTER_API_KEY?.trim() || "",
  model: process.env.OPENROUTER_MODEL?.trim() || "openrouter/free",
  fallbackModels: (process.env.OPENROUTER_FALLBACK_MODELS || "")
    .split(",").map(s => s.trim()).filter(Boolean),
  timeoutMs: num(process.env.OPENROUTER_TIMEOUT_MS, 30000, 1000),
  maxTokens: num(process.env.OPENROUTER_MAX_TOKENS, 450, 50),
  authDir: path.resolve(process.env.AUTH_DIR || ".auth_info_baileys"),
  ignoreGroups: process.env.IGNORE_GROUPS !== "false",
  historyMessages: num(process.env.HISTORY_MESSAGES, 8, 1),
  maxIncomingChars: num(process.env.MAX_INCOMING_CHARS, 4000, 100),
  reconnectBaseMs: num(process.env.RECONNECT_BASE_MS, 3000, 500),
  reconnectMaxMs: num(process.env.RECONNECT_MAX_MS, 60000, 1000),
  fetchLiveVersion: process.env.FETCH_LIVE_WA_VERSION !== "false",
  logLevel: process.env.LOG_LEVEL || "info"
});
