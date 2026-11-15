import { inspectCapacity, listNamespaces } from '../core/storage-engine.mjs';

const MANAGED_NAMESPACES = ['planetbintang', 'reic', 'snaps', 'pppppp', 'bbbbbb', 'rrppbb', 'galeri', 'applications', 'documents', 'configuration', 'archives'];

export async function getSnapsStorageCapacity() {
  const namespaceReports = await Promise.all(MANAGED_NAMESPACES.map(namespace => inspectCapacity(namespace)));
  const volume = namespaceReports[0];
  return {
    provider: 'SNAPS',
    consumer: 'RILEMANAJER',
    schemaVersion: 1,
    physicalVolume: {
      totalBytes: volume.volumeTotalBytes,
      availableBytes: volume.volumeAvailableBytes,
      usedBytes: Math.max(0, volume.volumeTotalBytes - volume.volumeAvailableBytes)
    },
    namespaces: namespaceReports.map(item => ({
      name: item.namespace,
      usedBytes: item.usedBytes,
      objects: item.objects,
      quotaBytes: item.quotaBytes,
      remainingBytes: item.remainingBytes,
      quotaMode: item.quotaMode
    })),
    measuredAt: new Date().toISOString()
  };
}

export async function getSnapsNamespaceCapacity(namespace) {
  const report = await inspectCapacity(namespace);
  return {
    provider: 'SNAPS',
    namespace: report.namespace,
    usedBytes: report.usedBytes,
    objects: report.objects,
    quotaBytes: report.quotaBytes,
    remainingBytes: report.remainingBytes,
    volumeTotalBytes: report.volumeTotalBytes,
    volumeAvailableBytes: report.volumeAvailableBytes,
    measuredAt: report.measuredAt
  };
}

export async function auditSnapsStorageNamespaces() {
  const reports = await listNamespaces();
  return reports.map(({ namespace, usedBytes, objects, quotaBytes, remainingBytes, quotaMode, volumeTotalBytes, volumeAvailableBytes, measuredAt }) => ({
    namespace, usedBytes, objects, quotaBytes, remainingBytes, quotaMode, volumeTotalBytes, volumeAvailableBytes, measuredAt
  }));
}
