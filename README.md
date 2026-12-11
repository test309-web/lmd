# LMD Carrosserie — WhatsApp AI Assistant

Node.js WhatsApp customer-service bot with Baileys 7.2.0 and OpenRouter. It is a community, unofficial WhatsApp Web integration; use responsibly and comply with WhatsApp terms. Never use it for unsolicited bulk messages.

## What's included
- Multilingual text support (French, Moroccan Darija, Arabic, English) via model prompt.
- Business info and quote redirect: https://lmdcarrosserie.com/devis
- `/help` and `/human` commands.
- Private chats only by default; group chats ignored; outgoing/self messages ignored.
- Per-customer bounded context, duplicate event guard, timeout, model fallback list, structured diagnostic logs.
- Reconnect exponential backoff, auth data retained, optional live WA Web version retrieval.
- Windows batch setup/run/check and Node built-in unit tests.

## Requirements
Node.js 20+ and npm. Node 26 is acceptable. OpenRouter account/API key needed for AI responses; the model `openrouter/free` may be unavailable or rate-limited and is not guaranteed free/available continuously.

## Windows installation
1. Extract the ZIP to a folder, e.g. `C:\\Users\\pc\\Desktop\\LMD_Carrosserie_Baileys_Professional`.
2. Double-click `SETUP_WINDOWS.bat`.
3. Open `.env` in Notepad and paste your key into `OPENROUTER_API_KEY=...`. Get a key at https://openrouter.ai/keys. Keep `.env` private. The bot can start without a key but cannot answer AI prompts.
4. Run `RUN.bat`.
5. In WhatsApp on your phone, open **Settings > Linked devices > Link a device** and scan the QR displayed in terminal.
6. Send a private message to the linked WhatsApp account from another account to test. Try `/help` and `/human`.
7. Diagnostics appear in the terminal. For verbose logs, set `LOG_LEVEL=debug` in `.env`.

## Model configuration
`OPENROUTER_MODEL=openrouter/free` is attempted first. Optionally set comma-separated IDs in `OPENROUTER_FALLBACK_MODELS` (e.g. model identifiers copied from OpenRouter's model page). Requests try each configured model once. Check provider availability, credits, limits and routing on https://openrouter.ai/models.

## Auth/session safety
Credentials live in `.auth_info_baileys/`, excluded from this ZIP and Git. **Never delete this folder automatically.** Before updating or testing on an already-linked computer, stop the bot and make a copy of `.auth_info_baileys` to a secure offline backup location. This folder contains sensitive authentication data; do not share it.
If authentication/encryption errors occur: stop the app; make a backup; inspect logs; verify network/system clock and Baileys version. Try reconnecting after a delay. If WhatsApp explicitly logged out or the session cannot recover, use WhatsApp Linked devices to unlink/re-pair; retain backup until pairing works. Re-pairing may be needed when major Baileys changes occur. Do not repeatedly delete keys or loop restarts.

## 405 notes
The package is pinned to the stable npm Baileys 7.2.0 (published Dec 9, 2026; checked during project generation). This is a major-version change from 6.7.24. The implementation calls `fetchLatestWaWebVersion()` dynamically when enabled, with the package's bundled default as fallback. Live version fetch can itself be affected by network/WhatsApp rollout conditions; HTTP 405 is logged distinctly and reconnection backoff is applied. This is not a guarantee that WhatsApp will accept a connection, and no live pairing test was performed during packaging.

## Limitations
- Bot only uses text and message captions. It does not download/analyze images or videos.
- No scheduling, quote calculation, repair booking, CRM, bulk messaging, or human-agent takeover workflow.
- OpenRouter key, model availability and WhatsApp QR pairing are user-side requirements.
- Baileys is unofficial and may change when WhatsApp changes its protocol.

## Developer checks
`npm run check` and `npm test`. Dependencies may be installed with `npm install`. See batch files.
