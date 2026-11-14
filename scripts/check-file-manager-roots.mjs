import { readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';

const rootMap = JSON.parse(await readFile(new URL('../data/system-root-map.json', import.meta.url), 'utf8'));
const fileManager = await readFile(new URL('../file-manager.js', import.meta.url), 'utf8');

const requiredRoots = ['acct', 'sys', 'system_ext', 'cache', 'config', 'media', 'data'];
for (const name of requiredRoots) {
  assert.ok(Object.hasOwn(rootMap.roots || {}, name), `Root map is missing /${name}`);
}
assert.equal(rootMap.compatibility?.canonicalName, 'system_ext', 'system_ext must remain canonical');
assert.equal(rootMap.compatibility?.legacyAlias, 'systsm_ext', 'legacy typo must remain read-only alias metadata');
assert.ok(Array.isArray(rootMap.flow) && rootMap.flow.includes('system_ext') && !rootMap.flow.includes('systsm_ext'),
  'New system flow must use system_ext, never the legacy typo');

const shortcutMatch = fileManager.match(/const VIRTUAL_SHORTCUTS = \[([^\]]+)\];/);
assert.ok(shortcutMatch, 'File Manager virtual root shortcuts declaration was not found');
const shortcuts = [...shortcutMatch[1].matchAll(/'([^']+)'/g)].map((match) => match[1]);
for (const name of ['acct', 'sys', 'media', 'config', 'cache', 'system_ext']) {
  assert.ok(shortcuts.includes(name), `File Manager shortcut is missing /${name}`);
}
assert.ok(shortcuts.includes('data'), '/data must remain represented in the root shortcut model');
assert.match(fileManager, /function isLVirtualPath\(path\)/, 'Root path resolver is missing');
assert.match(fileManager, /if \(Object\.prototype\.hasOwnProperty\.call\(actualDirectories, top\)\) return false;/,
  'Real repository directories must take precedence over virtual root aliases');

console.log(`File Manager root contract OK: ${requiredRoots.length} system roots, ${shortcuts.length} shortcuts, canonical system_ext.`);
