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
 for(const module of modules){assert.equal(module.files.length,10);for(const file of module.files){await readFile(path.resolve(root,'../reic-engine/modules',module.path.split('/').filter(Boolean).at(-1),file),'utf8');}}
 for(const table of ['billing_workspace_records','billing_invoices','billing_invoice_items','billing_payments','billing_ledger_entries'])assert.match(migration,new RegExp('CREATE TABLE IF NOT EXISTS '+table));
 assert.match(handler,/handleBillingRoute/);
 assert.ok(api.includes("billing/summary") && api.includes("billing/invoices") && api.includes("billing/payments"));
 assert.match(api,/tenant_id=\\\$1/);
 assert.match(api,/MIDTRANS_SERVER_KEY/);
 assert.match(api,/createHash\\('sha512'\\)/);
 assert.match(api,/timingSafeEqual/);
 assert.match(api,/ON CONFLICT\\(tenant_id,source_reference\\) DO NOTHING/);
 assert.match(dashboard,/async function renderBilling/);
 assert.match(dashboard,/billingWorkspace/);
});
