import test from "node:test";
import assert from "node:assert/strict";
import { createChannelRegistry } from "../reic/irc/channel-registry.mjs";
test("mengelola keanggotaan kanal tanpa duplikasi case-insensitive", () => {
  const r = createChannelRegistry();
  r.join("#general", "Bintang");
  r.join("#general", "bintang");
  assert.deepEqual(r.members("#general"), ["bintang"]);
  assert.equal(r.has("#general", "BINTANG"), true);
  r.leave("#general", "bintang");
  assert.deepEqual(r.snapshot(), []);
});
