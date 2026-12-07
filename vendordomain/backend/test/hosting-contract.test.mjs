import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
test('Hosting API contract uses tenant-scoped PostgreSQL and File Manager records', async () => {
  const api = await readFile(path.join(root, 'api/hosting/[...route].mjs'), 'utf8');
  const migration = await readFile(path.join(root, 'migrations/003_hosting_workspace.sql'), 'utf8');
  assert.match(api, /DATABASE_URL/);
  assert.match(api, /scrypt/);
  assert.match(api, /auth_sessions/);
  assert.match(api, /tenant_id=\$1/);
  assert.match(api, /file_manager_entries/);
  assert.match(api, /hosting_services/);
  assert.match(api, /HOSTING_ALLOWED_ORIGINS/);
  assert.match(migration, /CREATE TABLE IF NOT EXISTS hosting_services/);
  assert.match(migration, /CREATE TABLE IF NOT EXISTS file_manager_entries/);
  assert.match(migration, /CREATE TABLE IF NOT EXISTS hosting_audit_events/);
});

test('Marketplace domain drafts are tenant-scoped, audited, and never treated as live registration', async () => {
  const api = await readFile(path.join(root, 'api/hosting/[...route].mjs'), 'utf8');
  const migration = await readFile(path.join(root, 'migrations/013_marketplace_domain_requests.sql'), 'utf8');
  assert.match(api, /route === 'account\\/domains' && req\\.method === 'GET'/);
  assert.match(api, /route === 'account\\/domains' && req\\.method === 'POST'/);
  assert.match(api, /marketplace_domain_requests WHERE tenant_id=\\$1/);
  assert.match(api, /marketplace\\.domain\\.draft\\.create/);
  assert.match(api, /PB\\.VENDORDOMAIN\\.MARKETPLACE-DOMAIN\\/1/);
  assert.match(migration, /CREATE TABLE IF NOT EXISTS marketplace_domain_requests/);
  assert.match(migration, /REFERENCES tenants\\(id\\) ON DELETE CASCADE/);
  assert.match(migration, /marketplace_domain_requests_active_unique/);
  assert.match(api, /Belum ada pembelian atau registrasi/);
});
