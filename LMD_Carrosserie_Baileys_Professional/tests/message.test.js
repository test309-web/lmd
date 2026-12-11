import test from "node:test";
import assert from "node:assert/strict";
import { extractText, commandReply } from "../src/message-utils.js";

test("extracts plain, extended, and captions", () => {
  assert.equal(extractText({ conversation: "hello" }), "hello");
  assert.equal(extractText({ extendedTextMessage: { text: "hi" } }), "hi");
  assert.equal(extractText({ imageMessage: { caption: "damage photo" } }), "damage photo");
  assert.equal(extractText({ videoMessage: { caption: "clip" } }), "clip");
  assert.equal(extractText({}), "");
});
test("help and human commands", () => {
  assert.match(commandReply("/help"), /devis/);
  assert.match(commandReply("/human"), /\+212 636 874 245/);
  assert.equal(commandReply("ordinary"), null);
});
