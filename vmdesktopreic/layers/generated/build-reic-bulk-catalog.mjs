#!/usr/bin/env node
/**
 * REIC bulk catalog generator.
 * Produces compact module descriptors and a 2.5M-record JSONL catalog in shards.
 * It intentionally does NOT create 2.5M individual Git files.
 */
import fs from "node:fs";
import path from "node:path";

const args = new Map(process.argv.slice(2).map((v, i, a) => v.startsWith("--") ? [v.slice(2), a[i + 1] && !a[i + 1].startsWith("--") ? a[i + 1] : "true"] : null).filter(Boolean));
const out = path.resolve(args.get("out") || "dist/reic-bulk");
const modulesA = Number(args.get("modules-a") || 510);
const modulesB = Number(args.get("modules-b") || 1000);
const records = Number(args.get("records") || 2500000);
const shardSize = Number(args.get("shard-size") || 10000);
const extensions = [".reicjs",".reic",".reicss",".reicdb",".aeea",".ae",".ea",".ieje",".nz"];
if (![modulesA, modulesB, records, shardSize].every(Number.isSafeInteger) || [modulesA, modulesB, records, shardSize].some(n => n < 0) || shardSize < 1) throw new Error("Invalid numeric arguments");
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(path.join(out, "modules", "batch-510"), { recursive: true });
fs.mkdirSync(path.join(out, "modules", "batch-1000"), { recursive: true });
fs.mkdirSync(path.join(out, "catalog"), { recursive: true });
const writeModules = (count, folder, prefix) => {
  for (let i = 1; i <= count; i++) {
    const ext = extensions[(i - 1) % extensions.length];
    const id = String(i).padStart(4, "0");
    const payload = { schema: "REIC.Module/1", id: prefix + "-" + id, batch: prefix, sequence: i, extension: ext, generated: true, status: "catalogued" };
    fs.writeFileSync(path.join(out, "modules", folder, prefix + "-" + id + ext), JSON.stringify(payload, null, 2) + "\n");
  }
};
writeModules(modulesA, "batch-510", "reic510");
writeModules(modulesB, "batch-1000", "reic1000");
let shard = 0, inShard = 0, stream;
const openShard = () => {
  if (stream) stream.end();
  shard++; inShard = 0;
  stream = fs.createWriteStream(path.join(out, "catalog", "records-" + String(shard).padStart(4, "0") + ".jsonl"));
};
for (let i = 1; i <= records; i++) {
  if (!stream || inShard >= shardSize) openShard();
  const row = { schema: "REIC.Record/1", id: "reic-" + String(i).padStart(9, "0"), sequence: i, partition: Math.floor((i - 1) / shardSize) + 1 };
  stream.write(JSON.stringify(row) + "\n");
  inShard++;
}
if (stream) await new Promise((resolve, reject) => stream.end(err => err ? reject(err) : resolve()));
const manifest = { schema: "REIC.BulkManifest/1", generatedAt: new Date().toISOString(), moduleBatches: { batch510: modulesA, batch1000: modulesB }, catalogRecords: records, shardSize, shardCount: Math.ceil(records / shardSize), extensions, physicalFilesGenerated: modulesA + modulesB + Math.ceil(records / shardSize) + 1 };
fs.writeFileSync(path.join(out, "manifest.json"), JSON.stringify(manifest, null, 2) + "\n");
console.log(JSON.stringify(manifest, null, 2));
