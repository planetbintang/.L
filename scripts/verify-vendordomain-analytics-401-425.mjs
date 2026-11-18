import fs from 'node:fs';
import path from 'node:path';

const root = 'vendordomain/advanced-center';
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'manifest.reicdb'), 'utf8'));
const modules = (manifest.modules || []).filter((item) => item.id >= 401 && item.id <= 425);
const required = ['index.html','module.reic','module.reicss','module.reicjs','module.reicdb','module.reicg','api.reic','permissions.reic','tests.reic','README.md','migration.sql'];
const failures = [];
let totalPhysicalFiles = 0;
if (modules.length !== 25) failures.push(`Expected 25 analytics modules, found ${modules.length}`);

for (const item of modules) {
  const slug = String(item.route || '').replace(/^\.\//, '').replace(/\/$/, '');
  const dir = path.join(root, slug);
  const missing = required.filter((name) => !fs.existsSync(path.join(dir, name)));
  const actual = fs.existsSync(dir) ? fs.readdirSync(dir, { withFileTypes: true }).filter((entry) => entry.isFile()).length : 0;
  if (missing.length) failures.push(`Module ${item.id} ${item.name}: missing ${missing.join(', ')}`);
  totalPhysicalFiles += actual;
  if (actual < 11) failures.push(`Module ${item.id} ${item.name}: only ${actual} physical files (minimum 11)`);
  const htmlPath = path.join(dir, 'index.html');
  if (fs.existsSync(htmlPath)) {
    const html = fs.readFileSync(htmlPath, 'utf8');
    if (!html.includes('module.reicjs') || !html.includes('module.reicss')) failures.push(`Module ${item.id}: missing runtime/style link`);
  }
}
if (failures.length) {
  console.error(failures.join('\n'));
  process.exitCode = 1;
} else {
  console.log(`PASS: ${modules.length} Analytics & Reporting modules; ${totalPhysicalFiles} physical files audited; all have at least 11 physical files and required REIC assets.`);
}
