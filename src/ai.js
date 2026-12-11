import { config } from "./config.js";
import { SYSTEM_PROMPT } from "./business.js";

const ENDPOINT = "https://openrouter.ai/api/v1/chat/completions";
const CATEGORY = (status) => {
  if (status === 401) return "auth";
  if (status === 402) return "payment_or_credits";
  if (status === 403) return "forbidden";
  if (status === 429) return "rate_limit";
  if ([500, 502, 503].includes(status)) return "provider_unavailable";
  return `http_${status}`;
};

export async function requestModel(messages, model, fetchImpl = fetch) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), config.timeoutMs);
  try {
    const response = await fetchImpl(ENDPOINT, {
      method: "POST",
      signal: controller.signal,
      headers: {
        "Authorization": `Bearer ${config.apiKey}`,
        "Content-Type": "application/json",
        "HTTP-Referer": "https://lmdcarrosserie.com",
        "X-Title": "LMD Carrosserie WhatsApp Assistant"
      },
      body: JSON.stringify({
        model,
        messages,
        max_tokens: config.maxTokens,
        temperature: 0.35
      })
    });
    const body = await response.json().catch(() => ({}));
    if (!response.ok) {
      const error = new Error(`OpenRouter ${CATEGORY(response.status)}: ${safeMessage(body)}`);
      error.category = CATEGORY(response.status);
      error.status = response.status;
      throw error;
    }
    const content = body?.choices?.[0]?.message?.content;
    if (typeof content !== "string" || !content.trim()) {
      const error = new Error("OpenRouter returned an empty or unusable response");
      error.category = "empty_response";
      throw error;
    }
    return content.trim();
  } finally {
    clearTimeout(timer);
  }
}

function safeMessage(body) {
  const msg = body?.error?.message;
  return typeof msg === "string" ? msg.slice(0, 240).replace(/(key|token|secret)\s*[:=]\s*\S+/ig, "$1=[REDACTED]") : "request failed";
}

export async function generateReply(history, userText, logger = console, fetchImpl = fetch) {
  if (!config.apiKey) throw Object.assign(new Error("OPENROUTER_API_KEY is not configured"), { category: "configuration" });
  const messages = [
    { role: "system", content: SYSTEM_PROMPT },
    ...history.slice(-config.historyMessages * 2).map(({ role, content }) => ({ role, content })),
    { role: "user", content: userText.slice(0, config.maxIncomingChars) }
  ];
  const models = [...new Set([config.model, ...config.fallbackModels])];
  let lastError;
  for (const model of models) {
    try {
      return await requestModel(messages, model, fetchImpl);
    } catch (error) {
      lastError = error;
      logger.warn?.({ model, category: error.category || "network", status: error.status }, "OpenRouter request failed; trying configured fallback if available");
      if (error.category === "configuration") throw error;
    }
  }
  throw lastError || new Error("No configured model could provide a response");
}
