#!/usr/bin/env node
import assert from 'node:assert/strict';
import { access, readFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const root=dirname(fileURLToPath(import.meta.url));
const registry=JSON.parse(await readFile(resolve(root,'registry.json'),'utf8'));
const dashboard=JSON.parse(await readFile(resolve(root,'../dashboard/registry.json'),'utf8'));
const names=['index.reic','layout.reic','screen.reicss','tokens.reicss','controller.reicjs','service.reicjs','schema.reicdb','seed.reicdb','manifest.reicg','tests.reicg'];
assert.equal(registry.moduleCount,25);assert.equal(registry.physicalFiles,250);
assert.deepEqual(registry.modules.map(x=>x.id),Array.from({length:25},(_,i)=>276+i));
assert.equal(new Set(registry.modules.map(x=>x.slug)).size,25);
for(const m of registry.modules){
 assert.equal(m.files.length,10,m.name);
 assert.deepEqual([...m.files].sort(),[...names].sort(),m.name);
 const folder=resolve(root,m.path);for(const f of names)await access(resolve(folder,f));
 const d=dashboard.modules.find(x=>x.id===m.id);assert.ok(d,m.name+' dashboard registration missing');
 assert.equal(d.workspacePath,'../seo-search/index.html?module='+m.id,m.name+' route');
 assert.equal(d.files.length,10,m.name+' dashboard files');
}
const html=await readFile(resolve(root,'index.html'),'utf8');
assert.ok(html.includes('./seo.css'));assert.ok(html.includes('./seo.js'));
console.log('SEO SYSTEM VERIFIED: 25 modules · 250 physical files · 5 REIC formats · dashboard routes.');
