import test from 'node:test';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {createServer} from 'node:net';
import {mkdtemp,readFile,rm} from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

async function freePort(){
 const s=createServer();await new Promise((resolve,reject)=>s.listen(0,'127.0.0.1',resolve).once('error',reject));
 const p=s.address().port;await new Promise(resolve=>s.close(resolve));return p;
}
test('VendorDomain API security and persistent record flow',async(t)=>{
 const dir=await mkdtemp(path.join(os.tmpdir(),'vd-api-')),port=await freePort(),token='test-token-with-at-least-thirty-two-characters';
 const backendDir=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
 const child=spawn(process.execPath,['server.mjs'],{cwd:backendDir,env:{...process.env,PORT:String(port),HOST:'127.0.0.1',DATA_DIR:dir,ADMIN_TOKEN:token,ALLOWED_ORIGIN:'https://planetbintang.github.io',RATE_LIMIT_MAX:'100'},stdio:'ignore'});
 const base='http://127.0.0.1:'+port;
 t.after(async()=>{child.kill('SIGTERM');await rm(dir,{recursive:true,force:true});});
 let ready=false;
 for(let i=0;i<60;i++){try{const r=await fetch(base+'/health');if(r.ok){ready=true;break}}catch{}await new Promise(r=>setTimeout(r,100));}
 assert.equal(ready,true,'API should become ready');
 const health=await fetch(base+'/health');assert.equal((await health.json()).ok,true);
 const deniedOrigin=await fetch(base+'/health',{headers:{Origin:'https://attacker.example'}});assert.equal(deniedOrigin.status,403);
 const valid=await fetch(base+'/api/domain/validate',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({domain:'example.com'})});
 assert.equal((await valid.json()).valid,true);
 const unauthorized=await fetch(base+'/api/records');assert.equal(unauthorized.status,401);
 const headers={'content-type':'application/json',authorization:'Bearer '+token,origin:'https://planetbintang.github.io'};
 const created=await fetch(base+'/api/records',{method:'POST',headers,body:JSON.stringify({title:'Uji ekosistem',type:'test',data:{ok:true}})});
 assert.equal(created.status,201);const record=(await created.json()).record;assert.ok(record.id);
 const listed=await fetch(base+'/api/records',{headers:{authorization:headers.authorization}});
 assert.equal((await listed.json()).records.length,1);
 const salesDenied=await fetch(base+'/api/sales');assert.equal(salesDenied.status,401);
 const invalidSale=await fetch(base+'/api/sales',{method:'POST',headers,body:JSON.stringify({customer:'Pelanggan',items:[{name:'Layanan',quantity:1.5,unitPrice:10000,unitCost:3000}]})});assert.equal(invalidSale.status,400);
 const saleResponse=await fetch(base+'/api/sales',{method:'POST',headers,body:JSON.stringify({customer:'Pelanggan uji',currency:'IDR',items:[{name:'Paket layanan',quantity:2,unitPrice:120000,unitCost:40000}]})});
 assert.equal(saleResponse.status,201);const sale=(await saleResponse.json()).sale;assert.equal(sale.total,240000);assert.equal(sale.status,'draft');
 const confirmed=await fetch(base+'/api/sales/'+sale.id+'/confirm',{method:'POST',headers});assert.equal(confirmed.status,200);
 const advance=await fetch(base+'/api/sales/'+sale.id+'/payments',{method:'POST',headers,body:JSON.stringify({amount:100000,reference:'BANK-ADVANCE-001'})});assert.equal(advance.status,201);
 const beforeFulfillment=await (await fetch(base+'/api/sales/summary',{headers})).json();assert.equal(beforeFulfillment.recognizedRevenue,0);assert.equal(beforeFulfillment.cashAssetRecorded,100000);assert.equal(beforeFulfillment.customerAdvanceLiability,100000);
 const fulfilled=await fetch(base+'/api/sales/'+sale.id+'/fulfill',{method:'POST',headers});assert.equal(fulfilled.status,200);
 const afterFulfillment=await (await fetch(base+'/api/sales/summary',{headers})).json();assert.equal(afterFulfillment.recognizedRevenue,240000);assert.equal(afterFulfillment.accountsReceivableAsset,140000);assert.equal(afterFulfillment.costOfGoodsSold,80000);assert.equal(afterFulfillment.grossProfit,160000);assert.equal(afterFulfillment.salesRelatedAssets,240000);
 const settlement=await fetch(base+'/api/sales/'+sale.id+'/payments',{method:'POST',headers,body:JSON.stringify({amount:140000,reference:'BANK-SETTLE-001'})});assert.equal(settlement.status,201);
 const duplicatePayment=await fetch(base+'/api/sales/'+sale.id+'/payments',{method:'POST',headers,body:JSON.stringify({amount:1,reference:'BANK-SETTLE-001'})});assert.equal(duplicatePayment.status,409);
 const overpayment=await fetch(base+'/api/sales/'+sale.id+'/payments',{method:'POST',headers,body:JSON.stringify({amount:1,reference:'BANK-OVER-001'})});assert.equal(overpayment.status,400);
 const finalSummary=await (await fetch(base+'/api/sales/summary',{headers})).json();assert.equal(finalSummary.cashAssetRecorded,240000);assert.equal(finalSummary.accountsReceivableAsset,0);assert.equal(finalSummary.salesRelatedAssets,240000);assert.equal(finalSummary.recognizedRevenue,240000);
 const persisted=JSON.parse(await readFile(path.join(dir,'vendordomain.json'),'utf8'));const persistedSale=persisted.sales.find(x=>x.id===sale.id);assert.equal(persistedSale.status,'fulfilled');assert.equal(persistedSale.payments.length,2);assert.ok(persisted.audit.some(x=>x.action==='sale.fulfill'));
 const audit=await fetch(base+'/api/audit',{headers:{authorization:headers.authorization}});
 assert.ok((await audit.json()).events.some(x=>x.action==='record.create'));
 const malformed=await fetch(base+'/api/records',{method:'POST',headers,body:'{' });
 assert.equal(malformed.status,400);
});

test('REIC Engine records are tenant-scoped and role-gated',async(t)=>{
 const dir=await mkdtemp(path.join(os.tmpdir(),'vd-reic-')),port=await freePort();
 const backendDir=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
 const child=spawn(process.execPath,['server.mjs'],{cwd:backendDir,env:{...process.env,PORT:String(port),HOST:'127.0.0.1',DATA_DIR:dir,ADMIN_TOKEN:'test-admin-token-that-is-long-enough-123456',ALLOWED_ORIGIN:'https://planetbintang.github.io',RATE_LIMIT_MAX:'100'},stdio:'ignore'});
 const base='http://127.0.0.1:'+port;t.after(async()=>{child.kill('SIGTERM');await rm(dir,{recursive:true,force:true});});
 let ready=false;for(let i=0;i<60;i++){try{if((await fetch(base+'/health')).ok){ready=true;break}}catch{}await new Promise(r=>setTimeout(r,100));}assert.equal(ready,true);
 const register=async(email)=>{const r=await fetch(base+'/api/auth/register',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({email,displayName:'Pengguna Uji',password:'strong-test-password-123',workspaceName:'Workspace '+email})});assert.equal(r.status,201);return (await r.json()).token;};
 const tokenA=await register('reic-a@example.test'),tokenB=await register('reic-b@example.test');
 const authA={authorization:'Bearer '+tokenA,'content-type':'application/json'},authB={authorization:'Bearer '+tokenB,'content-type':'application/json'};
 const created=await fetch(base+'/api/reic-engine/records',{method:'POST',headers:authA,body:JSON.stringify({moduleCode:226,title:'Konfigurasi dashboard',payload:{layout:'console',enabled:true}})});
 assert.equal(created.status,201);const record=(await created.json()).record;assert.equal(record.moduleCode,226);
 const createdAI=await fetch(base+'/api/reic-engine/records',{method:'POST',headers:authA,body:JSON.stringify({moduleCode:251,title:'AI Center draft',payload:{mode:'local-draft',providerConnected:false}})});assert.equal(createdAI.status,201);assert.equal((await createdAI.json()).record.moduleCode,251);
 const listedA=await fetch(base+'/api/reic-engine/records',{headers:authA});assert.equal((await listedA.json()).records.length,2);
 const listedB=await fetch(base+'/api/reic-engine/records',{headers:authB});assert.equal((await listedB.json()).records.length,0);
 const blocked=await fetch(base+'/api/reic-engine/records',{method:'POST',headers:authA,body:JSON.stringify({moduleCode:226,title:'Jangan simpan secret',payload:{apiToken:'must-not-persist'}})});assert.equal(blocked.status,400);
 const seo276=await fetch(base+'/api/reic-engine/records',{method:'POST',headers:authA,body:JSON.stringify({moduleCode:276,title:'SEO Center draft',payload:{mode:'local-analysis',tenantScoped:true}})});assert.equal(seo276.status,201);assert.equal((await seo276.json()).record.moduleCode,276);
 const seo300=await fetch(base+'/api/reic-engine/records',{method:'POST',headers:authA,body:JSON.stringify({moduleCode:300,title:'SEO Reports draft',payload:{format:'json',tenantScoped:true}})});assert.equal(seo300.status,201);assert.equal((await seo300.json()).record.moduleCode,300);
 const listedAfterSEO=await fetch(base+'/api/reic-engine/records',{headers:authA});assert.equal((await listedAfterSEO.json()).records.length,4);
 const invalid=await fetch(base+'/api/reic-engine/records',{method:'POST',headers:authA,body:JSON.stringify({moduleCode:301,title:'invalid',payload:{}})});assert.equal(invalid.status,400);
 const noSessionAI=await fetch(base+'/api/ai/status');assert.equal(noSessionAI.status,401);
 const aiStatus=await fetch(base+'/api/ai/status',{headers:authA});assert.equal(aiStatus.status,200);assert.equal((await aiStatus.json()).configured,false);
 const aiUsageA=await fetch(base+'/api/ai/usage',{headers:authA});assert.equal(aiUsageA.status,200);assert.equal((await aiUsageA.json()).total,0);
 const aiUsageB=await fetch(base+'/api/ai/usage',{headers:authB});assert.equal(aiUsageB.status,200);assert.equal((await aiUsageB.json()).total,0);
 const aiUnconfigured=await fetch(base+'/api/ai/generate',{method:'POST',headers:authA,body:JSON.stringify({moduleCode:251,prompt:'Buat ringkasan domain'})});assert.equal(aiUnconfigured.status,503);
 const aiInvalid=await fetch(base+'/api/ai/generate',{method:'POST',headers:authA,body:JSON.stringify({moduleCode:276,prompt:'Invalid module'})});assert.equal(aiInvalid.status,400);
 const aiSecret=await fetch(base+'/api/ai/generate',{method:'POST',headers:authA,body:JSON.stringify({moduleCode:251,prompt:'gunakan api_key rahasia'})});assert.equal(aiSecret.status,400);
});
