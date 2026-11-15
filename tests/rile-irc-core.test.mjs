import test from "node:test";
import assert from "node:assert/strict";
import { createRILEIRC } from "../reic/irc/rile-irc-core.mjs";
test("join, send, history, subscription, dan part berjalan terintegrasi", () => {
  let id = 0;
  const irc = createRILEIRC({ idFactory: () => "m" + (++id), clock: () => 0, historyLimit: 2 });
  const received = [];
  const off = irc.subscribe(message => received.push(message));
  irc.join("#umum", "Bintang");
  irc.send({ channel: "#umum", sender: "Bintang", text: "Halo PlanetBintang" });
  irc.send({ channel: "#umum", sender: "Bintang", text: "REIC siap" });
  assert.equal(irc.history("#umum").length, 2);
  assert.equal(received.length, 3);
  assert.deepEqual(irc.members("#umum"), ["Bintang"]);
  off();
  assert.equal(irc.part("#umum", "Bintang"), true);
  assert.deepEqual(irc.members("#umum"), []);
  irc.close();
});
test("menolak pesan dari non-anggota dan kebijakan yang menolak", () => {
  const irc = createRILEIRC({ permissions: { canSend: () => false } });
  irc.join("#umum", "Bintang");
  assert.throws(() => irc.send({ channel: "#umum", sender: "Bintang", text: "uji" }), /ditolak/);
  assert.throws(() => irc.send({ channel: "#umum", sender: "Lain", text: "uji" }), /bergabung/);
  irc.close();
});
