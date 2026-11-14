const PASSWORD_HASH = 'scrypt:' + 'a'.repeat(32) + ':' + 'b'.repeat(128);
import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,rm,readFile,writeFile} from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {openReicDb} from '../src/reicdb/engine.mjs';
import {GALERI_SCHEMAS} from '../src/reicdb/schemas.mjs';
import {backupReicDb,restoreReicDb} from '../src/reicdb/snapshot.mjs';
async function fixture(t){const dir=await mkdtemp(path.join(os.tmpdir(),'reicdb-'));t.after(()=>rm(dir,{recursive:true,force:true}));return dir}
test('REICDB enforces unique, role and foreign-key constraints atomically',async t=>{
 const db=await openReicDb(await fixture(t),{schemas:GALERI_SCHEMAS});
 await assert.rejects(db.transaction(tx=>tx.put('users','u1',{email:'a@b.test',password_hash:PASSWORD_HASH,status:'active',role:'root'})),/check constraint role/);
 await db.transaction(tx=>tx.put('users','u1',{email:'a@b.test',password_hash:PASSWORD_HASH,status:'active',role:'admin'}));
 await assert.rejects(db.transaction(tx=>tx.put('users','u2',{email:'a@b.test',password_hash:PASSWORD_HASH,status:'active',role:'member'})),/unique constraint email/);
 await assert.rejects(db.transaction(tx=>tx.put('profiles','p1',{user_id:'missing',display_name:'No'})),/foreign key/);
});
test('REICDB enforces quota constraints',async t=>{
 const db=await openReicDb(await fixture(t),{schemas:GALERI_SCHEMAS});
 await db.transaction(tx=>tx.put('users','u1',{email:'a@b.test',password_hash:PASSWORD_HASH,status:'active',role:'member'}));
 await assert.rejects(db.transaction(tx=>tx.put('storage_quotas','u1',{user_id:'u1',quota_bytes:10,used_bytes:11})),/check constraint/);
});
test('REICDB backup and restore verifies checksum and preserves data',async t=>{
 const dir=await fixture(t),source=await openReicDb(path.join(dir,'source'),{schemas:GALERI_SCHEMAS});
 await source.transaction(tx=>tx.put('users','u1',{email:'a@b.test',password_hash:PASSWORD_HASH,status:'active',role:'admin'}));
 const backup=path.join(dir,'backup.reicdb');await backupReicDb(source,backup,['users']);
 const target=await openReicDb(path.join(dir,'target'),{schemas:GALERI_SCHEMAS});
 assert.equal((await restoreReicDb(target,backup)).restoredRecords,1);
 assert.deepEqual(await target.get('users','u1'),{email:'a@b.test',password_hash:PASSWORD_HASH,status:'active',role:'admin'});
 const broken=JSON.parse(await readFile(backup,'utf8'));broken.checksum='0'.repeat(64);await writeFile(backup,JSON.stringify(broken));
 await assert.rejects(restoreReicDb(await openReicDb(path.join(dir,'empty'),{schemas:GALERI_SCHEMAS}),backup),/checksum/);
});

test('REICDB rejects invalid transactions before appending them to the WAL',async t=>{
 const dir=await fixture(t),db=await openReicDb(dir,{schemas:GALERI_SCHEMAS});
 await assert.rejects(db.transaction(tx=>tx.put('users','bad',{email:'not-an-email',password_hash:'plain',status:'active',role:'admin'})),/check constraint/);
 assert.equal(await db.get('users','bad'),undefined);
 assert.equal((await db.verify()).sequence,0);
});

test('REICDB supports recoverable deleted media with actor references',async t=>{
 const db=await openReicDb(await fixture(t),{schemas:GALERI_SCHEMAS});
 await db.transaction(tx=>tx.put('users','u1',{email:'media@planetbintang.test',password_hash:PASSWORD_HASH,status:'active',role:'admin'}));
 await db.transaction(tx=>tx.put('media','m1',{owner_id:'u1',title:'Media uji',status:'deleted',storage_key:'media/u1/m1',size_bytes:1,deleted_at:new Date().toISOString(),deleted_by:'u1'}));
 assert.equal((await db.get('media','m1')).status,'deleted');
});
