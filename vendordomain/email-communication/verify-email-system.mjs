import assert from 'node:assert/strict';
import { access, readFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const vendorRoot = resolve(here, '..');
const readJson = async (path) => JSON.parse(await readFile(path, 'utf8'));
const registry = await readJson(resolve(here, 'registry.json'));
const featureIndex = await readJson(resolve(vendorRoot, 'features/index.json'));
const route = await readFile(resolve(vendorRoot, 'backend/api/hosting/[...route].mjs'), 'utf8');
const migration = await readFile(resolve(vendorRoot, 'backend/migrations/007_email_communication_176_200.sql'), 'utf8');

assert.equal(registry.moduleCount, 25, 'Email registry must declare 25 modules');
assert.equal(registry.physicalFiles, 250, 'Email registry must declare 250 physical files');
assert.equal(registry.filesPerModule, 10, 'Each email module must declare 10 files');
assert.deepEqual(registry.modules.map((m) => m.id), Array.from({ length: 25 }, (_, i) => 176 + i));
assert.equal(featureIndex.features.filter((f) => f.id >= 176 && f.id <= 200).length, 25, 'Dashboard feature index must contain all 25 email modules');

const expected = {
  '.reic': 2,
  '.reicss': 2,
  '.reicjs': 2,
  '.reicdb': 2,
  '.reicg': 2
};
let total = 0;
for (const module of registry.modules) {
  assert.equal(module.files.length, 10, `Module ${module.id} must list 10 files`);
  const directory = resolve(here, module.path);
  const counts = Object.fromEntries(Object.keys(expected).map((ext) => [ext, 0]));
  for (const file of module.files) {
    const fullPath = resolve(directory, file);
    assert.ok(fullPath.startsWith(directory + '/') || fullPath === directory, 'Module file must remain inside its module folder');
    await access(fullPath);
    const ext = Object.keys(expected).find((suffix) => file.endsWith(suffix));
    assert.ok(ext, `Unexpected file type: ${file}`);
    counts[ext] += 1;
    total += 1;
  }
  assert.deepEqual(counts, expected, `Module ${module.id} must contain two files of each REIC type`);
  const dashboardFeature = featureIndex.features.find((f) => f.id === module.id);
  assert.ok(dashboardFeature, `Dashboard feature ${module.id} is missing`);
  assert.equal(dashboardFeature.module, 'Email & Communication');
  assert.equal(dashboardFeature.workspacePath, `../email-communication/index.html?module=${module.id}`);
  assert.ok(dashboardFeature.activeFilesPath?.includes(module.path), `Dashboard file path for module ${module.id} is not linked`);
}
assert.equal(total, 250, 'Exactly 250 physical module files must be checked');
assert.match(route, /emailMatch\s*=\s*route\.match/);
assert.match(route, /email_communication_records/);
assert.match(route, /tenant_id=\$1/);
assert.match(route, /writeFileRecord/);
assert.match(route, /email\.record\.(create|update|delete)/);
assert.match(migration, /CREATE TABLE IF NOT EXISTS email_communication_records/i);
assert.match(migration, /tenant_id uuid NOT NULL REFERENCES tenants/i);
console.log('EMAIL SYSTEM VERIFIED: 25 modules · 250 files · dashboard links · tenant API · File Manager/audit hooks · migration 007');
