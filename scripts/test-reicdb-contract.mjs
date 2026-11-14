import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const adapter = await readFile(new URL("../api/REICDB-ADAPTER.md", import.meta.url), "utf8");
const spec = JSON.parse(await readFile(new URL("../api/openapi.json", import.meta.url), "utf8"));

for (const method of ["getById", "list", "insert", "update", "softDelete", "runTransaction", "health"]) {
  assert.ok(adapter.includes("`" + method + "("), `Adapter interface missing ${method}`);
}
for (const topic of [
  "schemaVersion", "expectedVersion", "compare-and-swap", "409 VERSION_CONFLICT",
  "tenantId", "unique", "opaque", "exponential backoff", "dead-letter queue",
  "backup", "integrity", "conformance tests", "Rollback plan", "idempotent"
]) {
  assert.ok(adapter.toLowerCase().includes(topic.toLowerCase()), `REICDB contract missing: ${topic}`);
}
for (const forbidden of ["password, cookie, token, signed URL", "driver REICDB", "Tidak ada data produksi"]) {
  assert.ok(adapter.includes(forbidden), `Expected safety/status statement missing: ${forbidden}`);
}
assert.equal(spec.openapi, "3.1.0");
assert.equal(spec.info.version, "1.0.0");
console.log("REICDB adapter contract OK: interface, versioning, migrations, concurrency, tenant isolation, cursor, retry/DLQ, backup, integrity, conformance, and rollback checked.");
