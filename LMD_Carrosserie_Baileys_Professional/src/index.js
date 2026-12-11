import { pathToFileURL } from "node:url";
import makeWASocket, {
  DisconnectReason, useMultiFileAuthState, fetchLatestWaWebVersion, Browsers
} from "@whiskeysockets/baileys";
import qrcode from "qrcode-terminal";
import { config } from "./config.js";
import { logger } from "./logger.js";
import { BUSINESS } from "./business.js";
import { generateReply } from "./ai.js";
import { extractText, commandReply } from "./message-utils.js";

const histories = new Map();
const seen = new Map();
const processing = new Set();
let reconnectAttempt = 0;
let stopped = false;

function boundedHistory(jid) {
  const history = histories.get(jid) || [];
  histories.set(jid, history.slice(-config.historyMessages * 2));
  return histories.get(jid);
}

async function handleMessages(sock, batch) {
  for (const item of batch.messages || []) {
    const jid = item.key?.remoteJid;
    const id = item.key?.id;
    if (!jid || !id || item.key?.fromMe || item.messageStubType) continue;
    if (config.ignoreGroups && jid.endsWith("@g.us")) continue;
    if (item.key?.remoteJid === "status@broadcast") continue;
    if (seen.has(id) || processing.has(id)) continue;
    const text = extractText(item.message);
    if (!text) continue;
    seen.set(id, Date.now());
    processing.add(id);
    try {
      const cmd = commandReply(text);
      if (cmd) {
        await sock.sendMessage(jid, { text: cmd });
        continue;
      }
      const history = boundedHistory(jid);
      const answer = await generateReply(history, text, logger);
      history.push({ role: "user", content: text.slice(0, config.maxIncomingChars) });
      history.push({ role: "assistant", content: answer });
      histories.set(jid, history.slice(-config.historyMessages * 2));
      await sock.sendMessage(jid, { text: answer });
    } catch (error) {
      logger.error({ category: error.category || "processing", status: error.status, jid }, "Message processing failed");
      const fallback = error.category === "configuration"
        ? "Notre assistant est momentanément indisponible. Pour toute demande, contactez-nous via https://lmdcarrosserie.com/devis ou WhatsApp +212 636 874 245."
        : "Désolé, je rencontre un souci temporaire. Vous pouvez contacter notre équipe sur WhatsApp +212 636 874 245.";
      try { await sock.sendMessage(jid, { text: fallback }); }
      catch (sendError) { logger.error({ category: "send_failure", jid }, "Fallback message send failed"); }
    } finally {
      processing.delete(id);
    }
  }
  if (seen.size > 5000) {
    const cutoff = Date.now() - 24 * 60 * 60 * 1000;
    for (const [key, time] of seen) if (time < cutoff) seen.delete(key);
  }
}

async function startSocket() {
  const { state, saveCreds } = await useMultiFileAuthState(config.authDir);
  let version;
  if (config.fetchLiveVersion) {
    try {
      const result = await fetchLatestWaWebVersion();
      if (result?.version?.length === 3) {
        version = result.version;
        logger.info({ version }, "Retrieved live WhatsApp Web protocol version");
      } else logger.warn("Live WhatsApp version unavailable; using Baileys bundled default");
    } catch (error) {
      logger.warn({ category: "version_lookup" }, "Live WhatsApp version lookup failed; using bundled default");
    }
  }

  const sock = makeWASocket({
    auth: state,
    ...(version ? { version } : {}),
    browser: Browsers.windows("Chrome"),
    printQRInTerminal: false,
    markOnlineOnConnect: false,
    connectTimeoutMs: 30000,
    defaultQueryTimeoutMs: 60000,
    keepAliveIntervalMs: 15000,
    logger: logger.child({ component: "baileys" })
  });

  sock.ev.on("creds.update", saveCreds);
  sock.ev.on("messages.upsert", batch => {
    if (batch.type === "notify") void handleMessages(sock, batch);
  });
  sock.ev.on("connection.update", update => {
    if (update.qr) {
      logger.info("Scan this QR with WhatsApp > Linked devices > Link a device");
      qrcode.generate(update.qr, { small: true });
    }
    if (update.connection === "open") {
      reconnectAttempt = 0;
      logger.info("WhatsApp connection opened");
    }
    if (update.connection === "close") {
      const error = update.lastDisconnect?.error;
      const status = error?.output?.statusCode;
      if (status === DisconnectReason.loggedOut) {
        logger.error("WhatsApp logged out. Auth data was preserved; inspect and pair again if necessary.");
        return;
      }
      if (status === 405) logger.error("WhatsApp returned HTTP 405. Backoff applied; check protocol version/network. Auth folder will NOT be deleted.");
      if (status === DisconnectReason.badSession) logger.error("WhatsApp reported bad session/encryption state. Auth folder preserved; back it up before manual recovery.");
      if (stopped) return;
      reconnectAttempt++;
      const delay = Math.min(config.reconnectBaseMs * (2 ** Math.min(reconnectAttempt - 1, 8)), config.reconnectMaxMs);
      logger.warn({ status, attempt: reconnectAttempt, delayMs: delay }, "Connection closed; reconnect scheduled");
      setTimeout(() => { if (!stopped) void startSocket().catch(err => logger.error({ category: "startup" }, "Reconnect startup failed")); }, delay);
    }
  });
  return sock;
}

process.on("SIGINT", () => { stopped = true; logger.info("Stopping; auth folder retained."); process.exit(0); });
process.on("SIGTERM", () => { stopped = true; logger.info("Stopping; auth folder retained."); process.exit(0); });

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  logger.info("Starting LMD Carrosserie WhatsApp Assistant");
  startSocket().catch(error => {
    logger.error({ category: "startup" }, "Startup failed; check configuration and network");
    process.exitCode = 1;
  });
}
