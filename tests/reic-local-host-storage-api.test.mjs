import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import net from 'node:net';
import { spawn } from 'node:child_process';

const root = await fs.mkdtemp(path.join(os.tmpdir(), 'reic-host-api-'));
const probe = net.createServer();
await new Promise((resolve, reject) => probe.listen(0, '127.0.0.1', resolve).once('error', reject));
const port = probe.address().port;
await new Promise(resolve => probe.close(resolve));
const child = spawn(process.execPath, ['vmdesktopreic/reic-local-host/server.mjs'], {
  cwd: process.cwd(),
  env: { ...process.env, REIC_PORT: String(port), REIC_STORAGE_ROOT: root, RILEMANAJER_STORAGE_ROOT: root },
  stdio: 'ignore'
});
const base = 'http://127.0.0.1:' + port;
after(async () => {
  child.kill('SIGTERM');
  await fs.rm(root, { recursive: true, force: true });
});

async function waitForHost() {
  for (let i = 0; i < 40; i++) {
    if (child.exitCode !== null) throw new Error('REIC Local Host berhenti sebelum siap.');
    try { const response = await fetch(base + '/health'); if (response.ok) return; } catch {}
    await new Promise(resolve => setTimeout(resolve, 100));
  }
  throw new Error('REIC Local Host tidak siap dalam batas waktu pengujian.');
}

test('exposes physical capacity and namespace metrics through read-only API', async () => {
  await waitForHost();
  const capacityResponse = await fetch(base + '/api/v1/storage/capacity');
  assert.equal(capacityResponse.status, 200);
  const capacity = await capacityResponse.json();
  assert.equal(capacity.source, 'physical-volume-statfs');
  assert.ok(capacity.totalBytes > 0);
  assert.ok(capacity.freeBytes >= 0);

  const namespaceResponse = await fetch(base + '/api/v1/storage/namespaces');
  assert.equal(namespaceResponse.status, 200);
  const body = await namespaceResponse.json();
  assert.ok(Array.isArray(body.namespaces));
  assert.ok(body.namespaces.some(item => item.name === 'galeri'));
  assert.ok(body.namespaces.every(item => typeof item.usedBytes === 'number' && typeof item.objectCount === 'number'));
});

test('validates namespace before listing storage object metadata', async () => {
  await waitForHost();
  const valid = await fetch(base + '/api/v1/storage/objects?namespace=galeri&limit=10');
  assert.equal(valid.status, 200);
  const body = await valid.json();
  assert.equal(body.namespace, 'galeri');
  assert.ok(Array.isArray(body.objects));
  const invalid = await fetch(base + '/api/v1/storage/objects?namespace=not-real');
  assert.equal(invalid.status, 400);
});

test('does not enable write methods on the storage API', async () => {
  await waitForHost();
  const response = await fetch(base + '/api/v1/storage/upload', { method: 'POST' });
  assert.equal(response.status, 405);
});
