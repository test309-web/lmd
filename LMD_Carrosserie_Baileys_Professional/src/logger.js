import pino from "pino";
import { config } from "./config.js";

export const logger = pino({ level: config.logLevel, redact: {
  paths: ["*.apiKey", "*.authorization", "headers.authorization"],
  censor: "[REDACTED]"
}});
