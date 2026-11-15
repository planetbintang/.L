import test from "node:test";
import assert from "node:assert/strict";
import { normalizeNick, normalizeChannel, createMessage } from "../reic/irc/protocol.mjs";
test("memvalidasi identitas, kanal, dan batas pesan", () => {
  assert.equal(normalizeNick("Bintang_01"), "Bintang_01");
  assert.equal(normalizeChannel("#planetbintang"), "#planetbintang");
  assert.throws(() => normalizeNick("bad nick"));
  assert.throws(() => normalizeChannel("planetbintang"));
  assert.throws(() => createMessage({ channel: "#x", sender: "A", text: "x".repeat(2001) }, () => "id", () => 0), /2000/);
});
