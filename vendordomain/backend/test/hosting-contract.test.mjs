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
  assert.ok(api.includes("route === 'account/domains' && req.method === 'GET'"));
  assert.ok(api.includes("route === 'account/domains' && req.method === 'POST'"));
  assert.ok(api.includes("marketplaceDomainMatch && req.method === 'PATCH'"));
  assert.ok(api.includes("GET,POST,PUT,PATCH,DELETE,OPTIONS"));
  assert.ok(api.includes("body.notes.length > 2000"));
  assert.ok(api.includes('marketplace.domain.draft.update'));
  assert.ok(api.includes("fields: ['notes']"));
  assert.ok(api.includes('marketplace_domain_requests WHERE tenant_id=$1'));
  assert.ok(api.includes('marketplace.domain.draft.create'));
  assert.ok(api.includes('PB.VENDORDOMAIN.MARKETPLACE-DOMAIN/1'));
  assert.ok(migration.includes('CREATE TABLE IF NOT EXISTS marketplace_domain_requests'));
  assert.ok(migration.includes('REFERENCES tenants(id) ON DELETE CASCADE'));
  assert.ok(migration.includes('marketplace_domain_requests_active_unique'));
  assert.ok(api.includes("error.code === '23505'"));
  assert.ok(api.includes("error.constraint === 'marketplace_domain_requests_active_unique'"));
  assert.ok(api.includes('const duplicateMarketplaceDomain'));
  assert.ok(api.includes('const row = await transaction(db, async (tx) =>'));
  assert.ok(api.includes('Belum ada pembelian atau registrasi'));
});
