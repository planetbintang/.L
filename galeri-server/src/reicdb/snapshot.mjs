import {createHash,randomUUID} from 'node:crypto';
import {mkdir,open,readFile,rename,rm} from 'node:fs/promises';
import path from 'node:path';
const checksum=value=>createHash('sha256').update(JSON.stringify(value)).digest('hex');
export async function backupReicDb(db,destination,collections){
 if(!Array.isArray(collections)||!collections.length)throw new TypeError('Explicit collection list required');
 const records={};for(const name of collections)records[name]=await db.list(name);
 const payload={format:'REICDB-SNAPSHOT',version:1,createdAt:new Date().toISOString(),records};
 const document={...payload,checksum:checksum(payload)},target=path.resolve(destination);
 await mkdir(path.dirname(target),{recursive:true,mode:0o700});
 const temp=target+'.tmp-'+randomUUID(),handle=await open(temp,'wx',0o600);
 try{await handle.writeFile(JSON.stringify(document)+'\n');await handle.sync()}finally{await handle.close()}
 try{await rename(temp,target)}catch(error){await rm(temp,{force:true});throw error}
 return {path:target,collections:collections.length,records:Object.values(records).reduce((n,a)=>n+a.length,0),checksum:document.checksum};
}
export async function restoreReicDb(db,source){
 const document=JSON.parse(await readFile(path.resolve(source),'utf8'));
 const {checksum:provided,...payload}=document;
 if(payload.format!=='REICDB-SNAPSHOT'||payload.version!==1||provided!==checksum(payload)||!payload.records||typeof payload.records!=='object')throw new Error('REICDB snapshot checksum or format invalid');
 const current=await db.verify();if(current.records!==0||current.sequence!==0)throw new Error('Restore target must be empty');
 const entries=Object.entries(payload.records);
 await db.transaction(tx=>{for(const [collection,rows] of entries){if(!Array.isArray(rows))throw new Error('Invalid snapshot collection '+collection);for(const row of rows){if(!row||typeof row.key!=='string'||!Object.hasOwn(row,'value'))throw new Error('Invalid snapshot record');tx.put(collection,row.key,row.value)}}});
 return {restoredRecords:entries.reduce((n,[,rows])=>n+rows.length,0),sourceCreatedAt:payload.createdAt};
}
