import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
const root=path.resolve('.');
test('Billing migration defines tenant-scoped invoices, payments and append-only ledger',async()=>{
 const sql=await readFile(path.join(root,'migrations/010_billing_payment.sql'),'utf8');
 for(const token of ['billing_module_records','billing_invoices','billing_invoice_lines','billing_payment_attempts','billing_refund_requests','billing_ledger_entries','billing_ledger_immutable','tenant_id'])assert.ok(sql.includes(token),token);
});
test('Billing API has member authentication, tenant scope and provider-safe pending state',async()=>{
 const api=await readFile(path.join(root,'api/hosting/[...route].mjs'),'utf8');
 for(const token of ['billing/summary','billing/invoices','billing/payments','billing/refunds','billing/prices','billing/tax','billing/coupons','billing_module_records','auth.tenant_id',"providerMode:'not_configured'"])assert.ok(api.includes(token),token);
});
test('Billing dashboard includes 25 modules with ten files each',async()=>{
 const registry=JSON.parse(await readFile(path.join(root,'../dashboard/registry.json'),'utf8'));
 const modules=registry.modules.filter(x=>x.id>=351&&x.id<=375);
 assert.equal(modules.length,25);
 for(const module of modules)assert.equal(module.files.length,10);
});
