import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';

const root = await fs.mkdtemp(path.join(os.tmpdir(), 'rilemanajer-test-'));
process.env.RILEMANAJER_STORAGE_ROOT = root;
process.env.RILEMANAJER_MAX_OBJECT_BYTES = '1024';
const storage = await import('../rilemanajer/core/storage-engine.mjs?test=' + Date.now());

test('writes, reads, measures and deletes a namespaced object', async () => {
  const saved = await storage.putObject({ namespace: 'reic', key: 'sessions/task-1.json', data: '{"ok":true}', contentType: 'application/json' });
  assert.equal(saved.namespace, 'reic');
  assert.equal(saved.bytes, 11);
  const loaded = await storage.getObject({ namespace: 'reic', key: 'sessions/task-1.json' });
  assert.equal(loaded.data.toString(), '{"ok":true}');
  assert.equal(loaded.sha256, saved.sha256);
  const capacity = await storage.inspectCapacity('reic');
  assert.equal(capacity.objects, 1);
  assert.ok(capacity.volumeTotalBytes > 0);
  await storage.deleteObject({ namespace: 'reic', key: 'sessions/task-1.json' });
  assert.equal((await storage.inspectCapacity('reic')).objects, 0);
});

test('rejects path traversal and unknown namespaces', async () => {
  await assert.rejects(() => storage.putObject({ namespace: 'reic', key: '../escape.txt', data: 'x' }), /Path objek tidak valid/);
  await assert.rejects(() => storage.inspectCapacity('unknown'), /Namespace penyimpanan tidak terdaftar/);
});

test('enforces the configured namespace quota', async () => {
  process.env.RILEMANAJER_QUOTA_BBBBBB = '3';
  await storage.putObject({ namespace: 'bbbbbb', key: 'small.bin', data: '123' });
  await assert.rejects(() => storage.putObject({ namespace: 'bbbbbb', key: 'large.bin', data: '4' }), /Kuota namespace/);
});
