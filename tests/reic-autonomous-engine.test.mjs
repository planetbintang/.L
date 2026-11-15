import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
const source = fs.readFileSync(new URL("../reic-autonomous-engine.reicjs", import.meta.url), "utf8");
const { createREICAutonomousEngine } = await import("data:text/javascript;base64," + Buffer.from(source).toString("base64"));

function harness() {
  const values = new Map();
  const storage = { getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) };
  let now = 1_800_000_000_000;
  let id = 0;
  return { storage, clock: () => now, advance: ms => { now += ms; },
    engine: createREICAutonomousEngine({ storage, clock: () => now, idFactory: () => "id-" + (++id), leaseMs: 1000 }) };
}

test("menyimpan tugas dan riwayat setelah engine dibuat ulang", () => {
  const h = harness();
  const task = h.engine.enqueue({ type: "build.validate", payload: { path: "index.html" } });
  const restored = createREICAutonomousEngine({ storage: h.storage, clock: h.clock, idFactory: () => "next" });
  assert.equal(restored.list()[0].id, task.id);
  assert.equal(restored.inspect().counts.queued, 1);
  assert.equal(restored.history().length, 1);
});

test("menahan tugas sampai dependensi berhasil dan mengurutkan prioritas", () => {
  const h = harness();
  const first = h.engine.enqueue({ type: "core.prepare" });
  const blocked = h.engine.enqueue({ type: "core.integrate", dependsOn: [first.id], priority: 100 });
  const low = h.engine.enqueue({ type: "docs.check", priority: 1 });
  assert.equal(h.engine.claimNext().id, low.id);
  h.engine.complete(low.id, { passed: true });
  assert.equal(h.engine.claimNext(), null);
  const running = h.engine.claimNext();
  assert.equal(running.id, first.id);
  h.engine.complete(first.id, { ready: true });
  assert.equal(h.engine.claimNext().id, blocked.id);
});

test("mengulang tugas setelah lease worker kedaluwarsa", () => {
  const h = harness();
  const task = h.engine.enqueue({ type: "worker.task", maxAttempts: 2 });
  h.engine.claimNext("worker-a");
  h.advance(1500);
  const reclaimed = h.engine.claimNext("worker-b");
  assert.equal(reclaimed.id, task.id);
  assert.equal(reclaimed.attempts, 2);
});

test("menerapkan kebijakan retry dan kegagalan terminal", () => {
  const h = harness();
  const task = h.engine.enqueue({ type: "retry.task", maxAttempts: 1 });
  h.engine.claimNext();
  const failed = h.engine.fail(task.id, "unit test", true);
  assert.equal(failed.status, "failed");
  assert.equal(h.engine.inspect().counts.failed, 1);
});

test("menolak input invalid dan membatasi payload", () => {
  const h = harness();
  assert.throws(() => h.engine.enqueue({ type: "INVALID TYPE" }), /type/);
  assert.throws(() => h.engine.enqueue({ type: "valid.task", payload: { data: "x".repeat(70_000) } }), /64 KiB/);
  assert.throws(() => h.engine.enqueue({ type: "valid.task", dependsOn: ["missing"] }), /dependensi/);
});

test("menerbitkan event perubahan tanpa membiarkan listener merusak transaksi", () => {
  const h = harness();
  let calls = 0;
  h.engine.subscribe(() => { calls++; throw new Error("listener error"); });
  h.engine.enqueue({ type: "audit.event" });
  assert.equal(calls, 1);
  assert.equal(h.engine.history()[0].type, "task.queued");
});

test("menolak data tersimpan dengan skema tidak dikenal", () => {
  const values = new Map([["planetbintang.reic.autonomous-engine.v1", JSON.stringify({ schemaVersion: 99, tasks: [], events: [] })]]);
  const storage = { getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) };
  assert.throws(() => createREICAutonomousEngine({ storage }), /skema/);
});
