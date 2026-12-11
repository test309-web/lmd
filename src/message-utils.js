import { BUSINESS } from "./business.js";

function unwrapMessage(message) {
  let m = message;
  for (const key of ["ephemeralMessage", "viewOnceMessage", "viewOnceMessageV2", "documentWithCaptionMessage"]) {
    if (m?.[key]?.message) m = m[key].message;
  }
  return m || {};
}

export function extractText(message) {
  const m = unwrapMessage(message);
  return (m.conversation || m.extendedTextMessage?.text ||
    m.imageMessage?.caption || m.videoMessage?.caption ||
    m.documentMessage?.caption || "").trim();
}

export function commandReply(text) {
  const cmd = text.trim().toLowerCase();
  if (cmd === "/help") return `Je suis l’assistant virtuel de ${BUSINESS.name}. Pour un devis: ${BUSINESS.quoteUrl}. Pour parler à une personne: WhatsApp ${BUSINESS.whatsapp}.`;
  if (cmd === "/human") return `Pour joindre notre équipe, contactez-nous sur WhatsApp: ${BUSINESS.whatsapp} ou par téléphone ${BUSINESS.telephone}.`;
  return null;
}
