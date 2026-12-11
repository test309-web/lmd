import test from "node:test";
import assert from "node:assert/strict";
import { BUSINESS, SYSTEM_PROMPT } from "../src/business.js";

test("business details and quote URL are present", () => {
  assert.equal(BUSINESS.name, "LMD Carrosserie");
  assert.equal(BUSINESS.whatsapp, "+212 636 874 245");
  assert.equal(BUSINESS.quoteUrl, "https://lmdcarrosserie.com/devis");
  assert.match(SYSTEM_PROMPT, /N'invente jamais prix/);
});
