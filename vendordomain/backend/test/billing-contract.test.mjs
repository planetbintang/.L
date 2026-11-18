import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
test('Billing & Payment 351–375 has physical modules and tenant API contracts',async()=>{
 const api=await readFile(path.join(root,'billing-routes.mjs'),'utf8');
 const handler=await readFile(path.join(root,'api/hosting/[...route].mjs'),'utf8');
 const migration=await readFile(path.join(root,'migrations/010_billing_payment_351_375.sql'),'utf8');
 const registry=JSON.parse(await readFile(path.resolve(root,'../dashboard/registry.json'),'utf8'));
 const dashboard=await readFile(path.resolve(root,'../dashboard/dashboard.js'),'utf8');
 const modules=registry.modules.filter(x=>x.id>=351&&x.id<=375);
 assert.equal(modules.length,25);
 for(const module of modules){assert.equal(module.files.length,10);const dir=path.resolve(root,'../reic-engine/modules',module.path.split('/').filter(Boolean).at(-1));for(const file of module.files)await readFile(path.join(dir,file),'utf8');const service=await readFile(path.join(dir,'service.reicjs'),'utf8');assert.ok(service.includes('request("/billing/'+module.id+'")'));for(const ext of ['.reic','.reicss','.reicjs','.reicdb','.reicg'])assert.equal(module.files.filter(f=>f.endsWith(ext)).length,2);}
 for(const table of ['billing_workspace_records','billing_invoices','billing_invoice_items','billing_payments','billing_ledger_entries'])assert.ok(migration.includes('CREATE TABLE IF NOT EXISTS '+table));
 assert.ok(handler.includes('handleBillingRoute'));
 for(const term of ['billing/summary','billing/invoices','billing/payments','tenant_id=$1','MIDTRANS_SERVER_KEY',"createHash('sha512')",'timingSafeEqual','ON CONFLICT(tenant_id,source_reference) DO NOTHING'])assert.ok(api.includes(term),'Missing API contract: '+term);
 assert.ok(dashboard.includes('async function renderBilling'));
 assert.ok(dashboard.includes('billingWorkspace'));
 const serviceAdapter=await readFile(path.resolve(root,'../reic-engine/modules/351-billing-center/service.reicjs'),'utf8');
 assert.ok(serviceAdapter.includes('request("/billing/351")'));
});
