#!/usr/bin/env node
/**
 * REIC AutoBuilder — safe, repeatable repository inventory and build planning.
 * It never executes discovered source files and never overwrites source assets.
 */
import { execFileSync } from 'node:child_process';
import { mkdir, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { extname, resolve } from 'node:path';

const root = process.cwd();
const outputDir = resolve(root, 'reic-index');
const ignored = /(^|\/)(\.git|node_modules|vendor|dist|build|coverage|\.next|\.cache)(\/|$)/;
const sensitive = /(^|\/)(\.env[^/]*|secrets?|credentials?|private|certs?|keys?)(\/|$)/i;
// Limit the default inventory to VendorDomain. The full repository contains a
// very large generated tree and is not safe to buffer as one git ls-files result.
const inventoryRoots = (process.env.REIC_INVENTORY_ROOTS || 'vendordomain').split(',').map(x => x.trim()).filter(Boolean);
if (!inventoryRoots.length || inventoryRoots.some(p => p.startsWith('/') || p.split('/').includes('..') || !/^[A-Za-z0-9._/-]+$/.test(p))) {
  throw new Error('REIC_INVENTORY_ROOTS contains an invalid repository-relative path.');
}
const files = execFileSync('git', ['ls-files', '-z', '--', ...inventoryRoots], { cwd: root, encoding: 'utf8', maxBuffer: 128 * 1024 * 1024 })
  .split('\0').filter(Boolean).filter(p => !ignored.test(p) && !sensitive.test(p));

const classify = (path) => {
  const ext = extname(path).toLowerCase();
  if (['.html','.htm'].includes(ext)) return { kind:'markup', target:'.REIC' };
  if (ext === '.css') return { kind:'style', target:'.REICSS' };
  if (['.js','.mjs','.cjs'].includes(ext)) return { kind:'script', target:'.REICJS' };
  if (['.db','.sqlite','.sqlite3'].includes(ext)) return { kind:'database', target:'.REICDB' };
  if (['.json','.yaml','.yml','.toml'].includes(ext)) return { kind:'configuration', target:null };
  if (['.png','.jpg','.jpeg','.gif','.webp','.svg','.avif'].includes(ext)) return { kind:'image', target:null };
  if (['.mp4','.webm','.mov','.mp3','.wav','.ogg'].includes(ext)) return { kind:'media', target:null };
  return { kind:'other', target:null };
};
const counts = {};
const entries = [];
for (const path of files) {
  const meta = classify(path);
  counts[meta.kind] = (counts[meta.kind] || 0) + 1;
  entries.push({ path, extension: extname(path).toLowerCase(), ...meta, action:'indexed_only' });
}
entries.sort((a,b) => a.path.localeCompare(b.path));
const manifest = {
  schema:'planetbintang.reic.manifest.v1',
  generatedAt:new Date().toISOString(),
  repository:process.env.GITHUB_REPOSITORY || 'local',
  revision:process.env.GITHUB_SHA || execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim(),
  inventoryRoots,\n  policy:{ originalsPreserved:true, executeDiscoveredCode:false, includeSensitivePaths:false, conversionRequiresReview:true, scopedInventory:true },
  totalTrackedFiles:entries.length,
  counts,
  entries
};
const tasks = entries.filter(x => x.target).map(x => ({
  id:createHash('sha256').update(x.path).digest('hex').slice(0,16),
  source:x.path, destination:x.path.replace(/\.[^.]+$/,x.target),
  targetFormat:x.target, status:'planned',
  note:'Conversion candidate; source remains authoritative until compatibility tests pass.'
}));
await mkdir(outputDir,{recursive:true});
await writeFile(resolve(outputDir,'manifest.json'),JSON.stringify(manifest,null,2)+'\n');
await writeFile(resolve(outputDir,'build-queue.json'),JSON.stringify({
  schema:'planetbintang.reic.queue.v1', generatedAt:manifest.generatedAt,
  revision:manifest.revision, total:tasks.length, tasks
},null,2)+'\n');
console.log(JSON.stringify({revision:manifest.revision,inventoryRoots,total:entries.length,counts,plannedConversions:tasks.length},null,2));
