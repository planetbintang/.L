import test from "node:test";
import assert from "node:assert/strict";
import { createIRCPermissionPolicy } from "../reic/irc/policy.mjs";
test("menegakkan batas kanal dan hook otorisasi", () => {
  const p = createIRCPermissionPolicy({ maxChannelsPerUser: 1, canSend: () => false });
  assert.equal(p.canJoin("A", "#one", 0).allowed, true);
  assert.equal(p.canJoin("A", "#two", 1).allowed, false);
  assert.equal(p.canSend("A", "#one", {}).allowed, false);
});
