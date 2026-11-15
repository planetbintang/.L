import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

async function importLocal(path) {
  const source = fs.readFileSync(new URL(path, import.meta.url), "utf8");
  return import("data:text/javascript;base64," + Buffer.from(source).toString("base64"));
}
const { createREICAutonomousEngine } = await importLocal("../reic-autonomous-engine.reicjs");
const { createREICDevelopmentOrchestrator } = await importLocal("../reic-development-orchestrator.reicjs");

function setup() {
  const data = new Map();
  const storage = { getItem: key => data.get(key) ?? null, setItem: (key, value) => data.set(key, value) };
  let id = 0;
  const engine = createREICAutonomousEngine({ storage, idFactory: () => "task-" + (++id) });
  return { engine, orchestrator: createREICDevelopmentOrchestrator({ engine, queueLimit: 500 }) };
}

test("memvalidasi DAG dan mengirim tugas dalam urutan topologis", () => {
  const { engine, orchestrator } = setup();
  const result = orchestrator.submit([
    { key: "publish", type: "site.publish", dependsOn: ["test"], payload: { target: "pages" } },
    { key: "test", type: "site.test", dependsOn: ["build"] },
    { key: "build", type: "site.build" }
  ], { planId: "release-1" });
  assert.deepEqual(result.order, ["build", "test", "publish"]);
  const tasks = engine.list();
  assert.equal(tasks.length, 3);
  assert.equal(tasks[2].dependsOn[0], tasks[1].id);
  assert.equal(tasks[1].dependsOn[0], tasks[0].id);
});

test("menolak siklus sebelum menambah tugas apa pun", () => {
  const { engine, orchestrator } = setup();
  assert.throws(() => orchestrator.submit([
    { key: "a", type: "task.alpha", dependsOn: ["b"] },
    { key: "b", type: "task.beta", dependsOn: ["a"] }
  ]), /Siklus/);
  assert.equal(engine.inspect().total, 0);
});

test("menolak dependensi hilang, key duplikat, dan tipe tidak valid", () => {
  const { orchestrator } = setup();
  assert.throws(() => orchestrator.validate([{ key: "a", type: "task.alpha", dependsOn: ["missing"] }]), /tidak ditemukan/);
  assert.throws(() => orchestrator.validate([
    { key: "a", type: "task.alpha" }, { key: "a", type: "task.beta" }
  ]), /duplikat/);
  assert.throws(() => orchestrator.validate([{ key: "a", type: "INVALID" }]), /type/);
});

test("preflight kapasitas mencegah pengiriman plan yang terlalu besar", () => {
  const { engine } = setup();
  const orchestrator = createREICDevelopmentOrchestrator({ engine, queueLimit: 1 });
  assert.throws(() => orchestrator.submit([
    { key: "one", type: "task.one" }, { key: "two", type: "task.two" }
  ]), /Kapasitas/);
  assert.equal(engine.inspect().total, 0);
});

test("menginspeksi status antrean dan progres tugas", () => {
  const { engine, orchestrator } = setup();
  const result = orchestrator.submit([
    { key: "prepare", type: "release.prepare" },
    { key: "deploy", type: "release.deploy", dependsOn: ["prepare"] }
  ], { planId: "release-2" });
  const snapshot = orchestrator.inspect();
  assert.equal(snapshot.total, 2);
  assert.equal(snapshot.counts.queued, 1);
  assert.equal(snapshot.counts.blocked, 1);
  const first = engine.claimNext();
  engine.complete(first.id, { ready: true });
  assert.equal(orchestrator.inspect().counts.queued, 1);
  assert.equal(result.submitted, 2);
});
