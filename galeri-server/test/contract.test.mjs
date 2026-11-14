import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const server = await readFile(new URL('../src/server.mjs', import.meta.url), 'utf8');
const schema = await readFile(new URL('../schema/galeri.reic', import.meta.url), 'utf8');

test('GALERI API exposes account, profile, and file routes', () => {
  for (const route of ['/api/v1/health', '/api/v1/register', '/api/v1/login', '/api/v1/logout', '/api/v1/me', '/api/v1/profile', '/api/v1/files']) {
    assert.ok(server.includes(route), `missing route: ${route}`);
  }
});

test('admin media supports authenticated preview, soft-delete, and restore routes', () => {
  assert.match(server, /adminPreview&&req\.method==='GET'/);
  assert.match(server, /publish\|unpublish\|review\|archive\|feature\|delete\|restore/);
  assert.match(server, /status='deleted',published_at=NULL,deleted_at=now\(\),deleted_by=/);
  assert.match(server, /status='draft',published_at=NULL,deleted_at=NULL,deleted_by=NULL/);
  assert.match(schema, /status IN \('draft','review','published','archived','deleted'\)/);
  assert.match(schema, /status <> 'deleted' OR \(deleted_at IS NOT NULL AND deleted_by IS NOT NULL\)/);
});

test('passwords are derived with scrypt and session tokens are hashed', () => {
  assert.match(server, /scrypt/);
  assert.match(server, /timingSafeEqual/);
  assert.match(server, /hash\(token\)/);
  assert.match(server, /HttpOnly/);
});

test('REIC schema contains isolated account and storage tables', () => {
  for (const table of ['users', 'profiles', 'sessions', 'folders', 'files', 'storage_quotas', 'audit_events']) {
    assert.ok(schema.includes(`galeri.${table}`), `missing table: ${table}`);
  }
  assert.match(schema, /REFERENCES galeri\.users/);
});


test('GALERI media stores accessible alt text and exposes it only on published feed', () => {
  assert.match(schema, /alt_text TEXT NOT NULL DEFAULT ''/);
  assert.match(schema, /ADD COLUMN IF NOT EXISTS alt_text TEXT NOT NULL DEFAULT ''/);
  assert.ok(server.includes("altText=String(b.altText||'').trim().slice(0,300)"));
  assert.match(server, /description,alt_text,media_type/);
  assert.match(server, /SELECT id,title,description,alt_text,media_type AS type/);
});


test('GALERI audit trail redacts secret-like fields and supports bounded pagination', () => {
  assert.match(server, /password\|token\|secret\|cookie\|authorization\|credential/);
  assert.match(server, /safeAuditValue\(details\)/);
  assert.match(server, /url\.searchParams\.get\('limit'\)/);
  assert.match(server, /url\.searchParams\.get\('cursor'\)/);
  assert.match(server, /base64url/);
  assert.match(server, /\(a\.created_at,a\.id\)<\(\$1::timestamptz,COALESCE\(\$2::bigint/);
  assert.match(server, /nextCursor/);
});


test('GALERI API requires an allowed origin for state-changing requests', () => {
  assert.match(server, /!originAllowed\(req\)/);
  assert.match(server, /\['POST','PUT','PATCH','DELETE'\]\.includes\(req\.method\)&&!req\.headers\.origin/);
  assert.match(server, /access-control-allow-origin/);
  assert.match(server, /referrer-policy/);
  assert.match(server, /x-frame-options/);
  assert.match(server, /permissions-policy/);
});


test('GALERI admin dashboard metrics come from aggregate database counts', () => {
  assert.match(server, /COUNT\(\*\) FILTER \(WHERE status='published'\)/);
  assert.match(server, /COUNT\(\*\) FILTER \(WHERE status IN \('draft','review'\)\)/);
  assert.match(server, /stats:counts\.rows\[0\]/);
});
