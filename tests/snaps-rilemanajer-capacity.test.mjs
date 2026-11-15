import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';

const root = await fs.mkdtemp(path.join(os.tmpdir(), 'snaps-capacity-test-'));
process.env.RILEMANAJER_STORAGE_ROOT = root;
const capacity = await import('../rilemanajer/integrations/snaps-capacity-provider.mjs?test=' + Date.now());

test('SNAPS reports measured volume and all managed namespace quotas', async () => {
  const report = await capacity.getSnapsStorageCapacity();
  assert.equal(report.provider, 'SNAPS');
  assert.equal(report.consumer, 'RILEMANAJER');
  assert.ok(report.physicalVolume.totalBytes > 0);
  assert.ok(report.physicalVolume.availableBytes >= 0);
  assert.ok(report.namespaces.some(item => item.name === 'galeri'));
  assert.ok(report.namespaces.some(item => item.name === 'reic'));
  assert.ok(report.measuredAt);
});

test('SNAPS can return an auditable namespace report', async () => {
  const report = await capacity.getSnapsNamespaceCapacity('reic');
  assert.equal(report.namespace, 'reic');
  assert.equal(report.provider, 'SNAPS');
  assert.ok(report.volumeTotalBytes > 0);
  await assert.rejects(() => capacity.getSnapsNamespaceCapacity('not-registered'), /Namespace penyimpanan tidak terdaftar/);
});
