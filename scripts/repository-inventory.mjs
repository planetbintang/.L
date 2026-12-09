#!/usr/bin/env node
/**
 * PlanetBintang repository inventory.
 * Enumerates Git-tracked paths from the exact checked-out commit using NUL-delimited
 * git ls-tree output. It is streaming and bounded-memory: no file contents are read.
 * This supports very large repositories and never edits or deletes source files.
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const root = process.cwd();
const target = Number(process.env.PB_EXPECTED_FILE_COUNT || 1800000);
const ref = process.env.PB_INVENTORY_REF || 'HEAD';
const ignoredTop = new Set(['.git']);
const byTop = Object.create(null);
const byExtension = Object.create(null);
const digest = crypto.createHash('sha256');
let total = 0;
let buffer = '';
let longestPath = 0;

function record(raw) {
  if (!raw || raw === '.') return;
  const file = raw.replaceAll('\\', '/');
  if (file.split('/').some(part => ignoredTop.has(part))) return;
  total += 1;
  longestPath = Math.max(longestPath, Buffer.byteLength(file));
  digest.update(file);
  digest.update('\\n');
  const parts = file.split('/');
  const top = parts.length > 1 ? parts[0] : '[root]';
  byTop[top] = (byTop[top] || 0) + 1;
  const base = parts.at(-1);
  const dot = base.lastIndexOf('.');
  const ext = dot > 0 ? base.slice(dot).toLowerCase() : '[tanpa-ekstensi]';
  byExtension[ext] = (byExtension[ext] || 0) + 1;
}

const child = spawn('git', ['ls-tree', '-r', '-z', '--name-only', ref], {
  cwd: root,
  stdio: ['ignore', 'pipe', 'pipe']
});
let stderr = '';
child.stderr.setEncoding('utf8');
child.stderr.on('data', chunk => { stderr += chunk; });
child.stdout.setEncoding('utf8');
child.stdout.on('data', chunk => {
  buffer += chunk;
  let split;
  while ((split = buffer.indexOf('\\0')) !== -1) {
    record(buffer.slice(0, split));
    buffer = buffer.slice(split + 1);
  }
});
const exitCode = await new Promise((resolve, reject) => {
  child.on('error', reject);
  child.on('close', resolve);
});
if (buffer) record(buffer);
if (exitCode !== 0) {
  console.error(stderr || 'git ls-tree failed');
  process.exit(2);
}

const workflowDir = path.join(root, '.github', 'workflows');
const workflowFiles = fs.existsSync(workflowDir)
  ? fs.readdirSync(workflowDir).filter(name => /\\.ya?ml$/i.test(name)).sort()
  : [];
const report = {
  schemaVersion: 1,
  generatedAt: new Date().toISOString(),
  repository: process.env.GITHUB_REPOSITORY || 'planetbintang/.L',
  branch: process.env.GITHUB_REF_NAME || 'io',
  commit: process.env.GITHUB_SHA || 'local',
  inventorySource: 'git ls-tree -r -z --name-only',
  scope: 'tracked Git paths at the checked-out commit; no file contents are read',
  totalTrackedFiles: total,
  targetTrackedFiles: target,
  targetStatus: total >= target ? 'target-reached' : 'below-target',
  remainingToTarget: Math.max(0, target - total),
  workflowFilesInCheckout: workflowFiles.length,
  maxPathBytes: longestPath,
  pathListSha256: digest.digest('hex'),
  topLevel: Object.fromEntries(Object.entries(byTop).sort((a,b)=>a[0].localeCompare(b[0]))),
  extensions: Object.fromEntries(Object.entries(byExtension).sort((a,b)=>a[0].localeCompare(b[0])))
};
const outDir = path.join(root, 'automation', 'reports', 'maintenance');
fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, 'filesystem-builder.json'), JSON.stringify(report, null, 2) + '\\n');
const catalogDir = path.join(root, 'automation', 'catalogs');
fs.mkdirSync(catalogDir, { recursive: true });
fs.writeFileSync(path.join(catalogDir, 'filesystem-index.json'), JSON.stringify({
  schemaVersion: 1,
  generatedAt: report.generatedAt,
  repository: report.repository,
  branch: report.branch,
  commit: report.commit,
  totalTrackedFiles: total,
  targetTrackedFiles: target,
  targetStatus: report.targetStatus,
  pathListSha256: report.pathListSha256,
  topLevel: report.topLevel,
  extensions: report.extensions
}, null, 2) + '\\n');
console.log(JSON.stringify({
  totalTrackedFiles: total,
  targetTrackedFiles: target,
  targetStatus: report.targetStatus,
  pathListSha256: report.pathListSha256,
  report: 'automation/reports/maintenance/filesystem-builder.json'
}));
