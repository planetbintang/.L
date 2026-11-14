import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '../..');
const contracts = [
  ['system', 'galeri/reic/system.reic'],
  ['components', 'galeri/reic/components.reic'],
  ['workflow', 'galeri/reic/workflow.reic'],
  ['security', 'galeri/reic/security.reic'],
  ['reicdb', 'galeri/reic/reicdb.reic'],
];
const parsed = {};
for (const [name, relative] of contracts) {
  const source = await readFile(path.join(root, relative), 'utf8');
  try { parsed[name] = JSON.parse(source); }
  catch (error) { throw new Error(`REIC contract ${relative} is not valid JSON: ${error.message}`); }
  if (!parsed[name].$reic?.startsWith('planetbintang.reic.')) throw new Error(`Missing REIC namespace in ${relative}`);
  if (parsed[name].system !== 'GALERI') throw new Error(`Wrong system owner in ${relative}`);
  console.log(`OK REIC: ${relative}`);
}
const requiredModules = ['identity','media-library','review-workflow','public-gallery','rile-manager-storage','private-files','audit'];
const moduleIds = new Set(parsed.system.modules.map(item => item.id));
for (const id of requiredModules) if (!moduleIds.has(id)) throw new Error(`Missing system module: ${id}`);
const componentIds = new Set(parsed.components.components.map(item => item.id));
for (const id of ['REIC.Shell','REIC.Auth.Login','REIC.Media.Library','REIC.Workflow.Publish','REIC.Storage.FileManager','REIC.System.AccessGuard']) {
  if (!componentIds.has(id)) throw new Error(`Missing REIC component: ${id}`);
}
const flow = parsed.workflow.flows.find(item => item.id === 'media-publication');
if (!flow || flow.states.join(',') !== 'draft,review,published,archived') throw new Error('Media publication states do not match the required workflow');
const publish = flow.transitions.find(item => item.action === 'publish');
if (!publish || publish.allowedRoles.length !== 1 || publish.allowedRoles[0] !== 'admin') throw new Error('Only Admin may publish media');
if (parsed.security.principals.editor.permissions.includes('publish:reviewed-media')) throw new Error('Editor must not receive publish permission');
if (parsed.security.productionGates.httpsRequired !== true || parsed.security.productionGates.databaseRequired !== true) throw new Error('Production security gates are incomplete');
const db = parsed.reicdb.database;
if (db.name !== 'REICDB' || db.owner !== 'PlanetBintang') throw new Error('REICDB ownership contract is missing');
if (db.engineStatus !== 'not-yet-implemented') throw new Error('REICDB engine status must reflect implementation truth');
for (const capability of ['transactions','wal','indexes','constraints','concurrency','backup','integrity','security']) {
  if (parsed.reicdb.capabilities[capability]?.required !== true) throw new Error(`REICDB capability is not required: ${capability}`);
}
if (parsed.reicdb.migration.noDataDeletionBeforeAcceptance !== true || parsed.reicdb.migration.rollbackRequired !== true) {
  throw new Error('REICDB migration safety requirements are incomplete');
}
console.log('GALERI REIC contracts valid: modules, components, workflow, security and REICDB migration gates.');
