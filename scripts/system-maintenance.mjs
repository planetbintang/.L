#!/usr/bin/env node
/**
 * PlanetBintang maintenance runner.
 * Audits and indexes only: it never moves, deletes, or rewrites existing source files.
 * Generated outputs are isolated under automation/catalogs and automation/reports.
 */
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const task = process.argv[2];
const allowed = [
  'filesystem-builder','file-organizer','code-repair','code-validator','feature-builder',
  'feature-catalog','module-catalog','module-integrator','layout-builder','ui-improvement',
  'accent-designer','link-navigation','documentation-builder','reic-file-manager','system-orchestrator'
];
if (!allowed.includes(task)) {
  console.error('Task tidak dikenal. Pilihan:', allowed.join(', '));
  process.exit(2);
}
const root = process.cwd();
const ignored = new Set(['.git','node_modules','vendor','.next','dist','build','coverage']);
function walk(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (ignored.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    const rel = path.relative(root, full).split(path.sep).join('/');
    if (entry.isDirectory()) walk(full, out);
    else if (entry.isFile()) out.push(rel);
  }
  return out;
}
const files = walk(root).sort();
const ext = p => path.extname(p).toLowerCase() || '[tanpa-ekstensi]';
const counts = {};
for (const f of files) counts[ext(f)] = (counts[ext(f)] || 0) + 1;
const dirs = [...new Set(files.map(f => f.includes('/') ? f.split('/')[0] : '[root]'))].sort();
const findings = [];
const add = (severity, code, message, file = '') => findings.push({ severity, code, file, message });
const read = p => { try { return fs.readFileSync(path.join(root,p),'utf8'); } catch { return ''; } };
const jsonFiles = files.filter(f => f.endsWith('.json'));
const jsFiles = files.filter(f => /\.(?:js|mjs|cjs)$/.test(f));
const mdFiles = files.filter(f => /\.md$/i.test(f));
const htmlFiles = files.filter(f => /\.html?$/i.test(f));
const cssFiles = files.filter(f => /\.css$/i.test(f));
const workflows = files.filter(f => f.startsWith('.github/workflows/') && /\.ya?ml$/i.test(f));

if (task === 'filesystem-builder') {
  add('info','FILESYSTEM_INDEX','Indeks struktur file berhasil dipindai.');
}
if (task === 'file-organizer') {
  for (const f of files) {
    if (f.startsWith('.github/') || f.startsWith('automation/')) continue;
    if (f.includes('\\\\')) add('warning','NON_PORTABLE_PATH','Nama/path mengandung pemisah non-portabel.',f);
  }
  add('info','ORGANIZATION_AUDIT','Audit klasifikasi selesai; file sumber tidak dipindahkan otomatis.');
}
if (task === 'code-repair') {
  for (const f of jsFiles) {
    const s = read(f);
    if (/<<<<<<<|=======\n|>>>>>>>/.test(s)) add('error','MERGE_MARKER','Penanda konflik merge ditemukan.',f);
    if (/\bTODO\b|\bFIXME\b/.test(s)) add('warning','FOLLOW_UP','Catatan TODO/FIXME perlu ditinjau.',f);
  }
  add('info','REPAIR_SCAN','Pemindaian kandidat perbaikan selesai; tidak mengubah kode tanpa patch teruji.');
}
if (task === 'code-validator') {
  for (const f of jsonFiles) {
    try { JSON.parse(read(f)); } catch (e) { add('error','INVALID_JSON',e.message,f); }
  }
  for (const f of jsFiles) {
    const r = spawnSync(process.execPath,['--check',f],{encoding:'utf8'});
    if (r.status !== 0) add('error','JS_SYNTAX',(r.stderr || r.stdout || 'node --check gagal').trim().slice(0,1200),f);
  }
}
if (task === 'feature-builder' || task === 'feature-catalog') {
  const catalogPath = 'data/git-feature-catalog.json';
  let featureCount = 0;
  if (files.includes(catalogPath)) {
    try {
      const data = JSON.parse(read(catalogPath));
      featureCount = Array.isArray(data) ? data.length : Array.isArray(data.features) ? data.features.length : 0;
    } catch (e) { add('error','FEATURE_CATALOG_INVALID',e.message,catalogPath); }
  } else add('warning','FEATURE_CATALOG_MISSING','Katalog sumber data/git-feature-catalog.json belum ditemukan.',catalogPath);
  add('info','FEATURE_CATALOG_COUNT',String(featureCount)+' entri fitur terdeteksi.',catalogPath);
}
if (task === 'module-catalog' || task === 'module-integrator') {
  const moduleDirs = dirs.filter(d => !['[root]','.github','automation','scripts','tests','tools'].includes(d));
  add('info','MODULE_DIRECTORY_COUNT',moduleDirs.length+' direktori modul tingkat atas terdeteksi.');
}
if (task === 'layout-builder' || task === 'ui-improvement') {
  for (const f of cssFiles) {
    const s = read(f);
    if (!/@media\b/.test(s)) add('warning','RESPONSIVE_REVIEW','Tidak ditemukan media query; periksa kebutuhan responsif.',f);
    if (/position\s*:\s*fixed/i.test(s)) add('info','FIXED_LAYOUT_REVIEW','Elemen fixed perlu diuji pada layar kecil.',f);
  }
  add('info','LAYOUT_SCAN',htmlFiles.length+' file HTML dan '+cssFiles.length+' file CSS dipindai.');
}
if (task === 'accent-designer') {
  for (const f of cssFiles) {
    const s = read(f);
    if (!/#[0-9a-f]{3,8}\b|\brgb\(|\bhsl\(/i.test(s)) add('warning','NO_COLOR_TOKEN','Tidak ditemukan deklarasi warna CSS yang dikenali.',f);
  }
  add('info','ACCENT_SCAN','Audit token warna/aksen selesai; tema sumber tidak ditimpa.');
}
if (task === 'link-navigation') {
  for (const f of htmlFiles) {
    const s = read(f);
    for (const m of s.matchAll(/(?:href|src)\s*=\s*["']([^"'#]+)["']/gi)) {
      const target = m[1];
      if (/^(?:https?:|mailto:|tel:|data:|javascript:|\/\/)/i.test(target)) continue;
      const clean = target.split(/[?#]/)[0];
      if (!clean) continue;
      const candidate = path.normalize(path.join(path.dirname(f),clean));
      if (!fs.existsSync(path.join(root,candidate))) add('warning','LOCAL_LINK_TARGET_MISSING','Target lokal tidak ditemukan: '+target,f);
    }
  }
}
if (task === 'documentation-builder') {
  add('info','DOCUMENTATION_INDEX',mdFiles.length+' dokumen Markdown terdeteksi.');
}
if (task === 'reic-file-manager') {
  const reic = files.filter(f => /\.(reic|reicjs|reicdb|reicg|ieje)$/i.test(f));
  add('info','REIC_FILE_COUNT',reic.length+' file berekstensi REIC/IEJE terdeteksi.');
}
if (task === 'system-orchestrator') {
  add('info','ORCHESTRATOR_READY','Ringkasan pemeliharaan dan katalog disiapkan; eksekusi AI eksternal tetap memerlukan worker dan kredensial yang sah.');
}

const report = {
  schema_version: 1,
  task,
  repository: process.env.GITHUB_REPOSITORY || 'planetbintang/.L',
  branch: process.env.GITHUB_REF_NAME || 'io',
  status: findings.some(x=>x.severity==='error') ? 'needs-attention' : 'completed',
  summary: { total_files: files.length, directories: dirs.length, javascript: jsFiles.length, json: jsonFiles.length, markdown: mdFiles.length, html: htmlFiles.length, css: cssFiles.length, workflows: workflows.length, extensions: counts },
  findings
};
const outDir = path.join(root,'automation','reports','maintenance');
fs.mkdirSync(outDir,{recursive:true});
const reportPath = path.join(outDir,task+'.json');
fs.writeFileSync(reportPath,JSON.stringify(report,null,2)+'\n');

if (task === 'filesystem-builder') {
  fs.mkdirSync(path.join(root,'automation','catalogs'),{recursive:true});
  fs.writeFileSync(path.join(root,'automation','catalogs','filesystem-index.json'),JSON.stringify({schema_version:1,total_files:files.length,directories:dirs,extensions:counts,files},null,2)+'\n');
}
if (task === 'feature-catalog') {
  fs.mkdirSync(path.join(root,'automation','catalogs'),{recursive:true});
  const source = read('data/git-feature-catalog.json');
  let features = [];
  try { const d=JSON.parse(source); features=Array.isArray(d)?d:(d.features||[]); } catch {}
  fs.writeFileSync(path.join(root,'automation','catalogs','feature-catalog-index.json'),JSON.stringify({schema_version:1,source:'data/git-feature-catalog.json',total:features.length,features},null,2)+'\n');
}
if (task === 'module-catalog') {
  fs.mkdirSync(path.join(root,'automation','catalogs'),{recursive:true});
  const modules = dirs.filter(d => !['[root]','.github','automation','scripts','tests','tools'].includes(d)).map(name=>({id:name.toLowerCase().replace(/[^a-z0-9]+/g,'-'),name,path:name,file_count:files.filter(f=>f.startsWith(name+'/')).length}));
  fs.writeFileSync(path.join(root,'automation','catalogs','module-catalog.json'),JSON.stringify({schema_version:1,total:modules.length,modules},null,2)+'\n');
}
console.log(JSON.stringify({task,status:report.status,files:files.length,findings:findings.length,report:reportPath}));
if (findings.some(x=>x.severity==='error')) process.exitCode = 1;
