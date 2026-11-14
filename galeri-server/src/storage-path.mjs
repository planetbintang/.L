import path from 'node:path';

const SEGMENT = /^[A-Za-z0-9._-]{1,180}$/;

/**
 * Resolve an application-generated storage key inside the configured private root.
 * Keys are portable slash-separated relative paths; traversal and ambiguous
 * platform-specific separators are rejected before filesystem access.
 */
export function resolveStoragePath(root, key) {
  if (typeof root !== 'string' || !root.trim()) throw new TypeError('Storage root must be configured');
  if (typeof key !== 'string' || !key || key.includes('\\\\') || key.includes('\\0') || path.isAbsolute(key)) {
    throw Object.assign(new Error('Storage key tidak valid'), { status: 400 });
  }
  const segments = key.split('/');
  if (segments.some(segment => !SEGMENT.test(segment) || segment === '.' || segment === '..')) {
    throw Object.assign(new Error('Storage key tidak valid'), { status: 400 });
  }
  const base = path.resolve(root);
  const target = path.resolve(base, ...segments);
  const relative = path.relative(base, target);
  if (!relative || relative.startsWith('..' + path.sep) || relative === '..' || path.isAbsolute(relative)) {
    throw Object.assign(new Error('Storage key tidak valid'), { status: 400 });
  }
  return target;
}
