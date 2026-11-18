import crypto from 'node:crypto';
import { handleBillingExtras } from './billing-extra-routes.mjs';

const now = () => new Date().toISOString();
const uuid = /^[0-9a-f-]{36}$/i;
const roleWrite = ['owner','admin','operator'];
function bad(status,message){throw Object.assign(new Error(message),{status});}
function safeMetadata(value,depth=0){
 if(depth>8)return false;
 if(Array.isArray(value))return value.every(x=>safeMetadata(x,depth+1));
 if(value&&typeof value==='object')return Object.entries(value).every(([k,v])=>!/(secret|token|password|credential|private.?key|server.?key|api.?key)/i.test(k)&&safeMetadata(v,depth+1));
 if(typeof value==='string')return !/-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/.test(value);
 return true;
}
async function inTransaction(db,fn){const c=await db.connect();try{await c.query('BEGIN');const v=await fn(c);await c.query('COMMIT');return v;}catch(e){await c.query('ROLLBACK');throw e;}finally{c.release();}}
function requireRole(auth,roles=roleWrite){if(!roles.includes(auth.role))bad(403,'Peran workspace tidak memiliki izin billing.');}
async function recordAudit(client,auth,action,type,id,metadata={}){await client.query('INSERT INTO hosting_audit_events(tenant_id,actor_id,action,resource_type,resource_id,metadata) VALUES($1,$2,$3,$4,$5,$6::jsonb)',[auth.tenant_id,auth.user_id,action,type,id||null,JSON.stringify(metadata)]);}
async function mirror(client,auth,path,name,data){const content=JSON.stringify(data,null,2);await client.query("INSERT INTO file_manager_entries(tenant_id,created_by,path,name,entry_kind,content_type,content,byte_size,updated_at) VALUES($1,$2,$3,$4,'file','application/reic+json',$5,$6,now()) ON CONFLICT(tenant_id,path) DO UPDATE SET content=EXCLUDED.content,byte_size=EXCLUDED.byte_size,updated_at=now()",[auth.tenant_id,auth.user_id,path,name,content,Buffer.byteLength(content)]);}
async function webhook({route,req,res,db,readBody,json}){
 if(route!=='billing/webhooks/midtrans'||req.method!=='POST')return false;
 const key=process.env.MIDTRANS_SERVER_KEY||'';
 if(!key){json(res,503,{error:'Midtrans belum dikonfigurasi pada backend.'});return true;}
 const e=await readBody(req),order=String(e.order_id||''),code=String(e.status_code||''),gross=String(e.gross_amount||''),signature=String(e.signature_key||'');
 if(!order||!code||!gross||!/^[a-f0-9]{128}$/i.test(signature)){json(res,400,{error:'Payload notifikasi Midtrans tidak lengkap.'});return true;}
 const expected=crypto.createHash('sha512').update(order+code+gross+key).digest('hex');
 const a=Buffer.from(signature.toLowerCase()),b=Buffer.from(expected);
 if(a.length!==b.length||!crypto.timingSafeEqual(a,b)){json(res,401,{error:'Signature Midtrans tidak valid.'});return true;}
 const result=await inTransaction(db,async tx=>{
  const p=(await tx.query("SELECT * FROM billing_payments WHERE provider='midtrans' AND provider_order_id=$1 FOR UPDATE",[order])).rows[0];
  if(!p)return {missing:true};
  const invoice=(await tx.query('SELECT * FROM billing_invoices WHERE id=$1 AND tenant_id=$2 FOR UPDATE',[p.invoice_id,p.tenant_id])).rows[0];
  if(!invoice)return {missing:true};
  if(Number(gross)!==Number(p.amount_minor))return {amountMismatch:true};
  const status=String(e.transaction_status||'pending').toLowerCase(),fraud=String(e.fraud_status||'').toLowerCase();
  const proposed=status==='settlement'?'settlement':status==='capture'&&fraud==='accept'?'capture':status==='capture'?'pending':['pending','deny','cancel','expire'].includes(status)?status:'failure';
  const next=['settlement','capture'].includes(p.status)?p.status:proposed;
  await tx.query('UPDATE billing_payments SET status=$1,provider_transaction_id=$2,payment_type=$3,provider_payload=$4::jsonb,updated_at=now() WHERE id=$5',[next,e.transaction_id||null,e.payment_type||null,JSON.stringify(e),p.id]);
  if(next==='settlement'||next==='capture'){
   await tx.query("UPDATE billing_invoices SET status='paid',paid_at=coalesce(paid_at,now()),updated_at=now() WHERE id=$1 AND tenant_id=$2",[invoice.id,p.tenant_id]);
   await tx.query("INSERT INTO billing_ledger_entries(tenant_id,invoice_id,payment_id,entry_type,amount_minor,currency,source_reference,metadata) VALUES($1,$2,$3,'payment_received',$4,'IDR',$5,$6::jsonb) ON CONFLICT(tenant_id,source_reference) DO NOTHING",[p.tenant_id,invoice.id,p.id,p.amount_minor,'midtrans:'+order,JSON.stringify({provider:'midtrans',transactionId:e.transaction_id||null})]);
  }else if(['deny','cancel','expire','failure'].includes(next)){
   await tx.query("UPDATE billing_invoices SET status='issued',updated_at=now() WHERE id=$1 AND tenant_id=$2 AND status='pending'",[invoice.id,p.tenant_id]);
  }
  await tx.query("INSERT INTO hosting_audit_events(tenant_id,action,resource_type,resource_id,metadata) VALUES($1,'billing.payment.webhook','billing_payment',$2,$3::jsonb)",[p.tenant_id,p.id,JSON.stringify({provider:'midtrans',status:next})]);
  return {accepted:true,status:next};
 });
 if(result.missing)json(res,404,{error:'Transaksi pembayaran tidak ditemukan.'});
 else if(result.amountMismatch)json(res,400,{error:'Nominal notifikasi tidak cocok dengan pembayaran tersimpan.'});
 else json(res,200,result);
 return true;
}
export async function handleBillingRoute(ctx){
 const {route,req,res,client,db,auth,readBody,json,writeFileRecord,audit}=ctx;
 if(await webhook(ctx))return true;
 if(!auth)return false;
 if(await handleBillingExtras(ctx))return true;
 if(route==='billing/summary'&&req.method==='GET'){
  const [invoices,payments,ledger,records,refunds,prices]=await Promise.all([
   client.query("SELECT count(*)::int AS total,count(*) FILTER(WHERE status='issued')::int AS issued,count(*) FILTER(WHERE status='paid')::int AS paid,count(*) FILTER(WHERE status IN ('issued','pending','overdue'))::int AS open,coalesce(sum(total_minor) FILTER(WHERE status='paid'),0)::bigint AS paid_total,coalesce(sum(total_minor) FILTER(WHERE status IN ('issued','pending','overdue')),0)::bigint AS open_total FROM billing_invoices WHERE tenant_id=$1",[auth.tenant_id]),
   client.query("SELECT count(*)::int AS total,count(*) FILTER(WHERE status='pending')::int AS pending,count(*) FILTER(WHERE status IN ('settlement','capture'))::int AS settled FROM billing_payments WHERE tenant_id=$1",[auth.tenant_id]),
   client.query("SELECT coalesce(sum(amount_minor),0)::bigint AS received FROM billing_ledger_entries WHERE tenant_id=$1 AND entry_type='payment_received'",[auth.tenant_id]),
   client.query('SELECT count(*)::int AS total FROM billing_workspace_records WHERE tenant_id=$1',[auth.tenant_id]),
   client.query("SELECT count(*)::int AS total,count(*) FILTER(WHERE status IN ('requested','approved','processing'))::int AS pending FROM billing_refund_requests WHERE tenant_id=$1",[auth.tenant_id]),
   client.query("SELECT count(*)::int AS total FROM billing_price_catalog WHERE tenant_id=$1 AND status='active'",[auth.tenant_id])
  ]);
  json(res,200,{currency:'IDR',invoices:invoices.rows[0],payments:payments.rows[0],ledger:ledger.rows[0],records:records.rows[0],refunds:refunds.rows[0],activePriceItems:prices.rows[0].total,provider:{name:'Midtrans',configured:Boolean(process.env.MIDTRANS_SERVER_KEY),environment:process.env.MIDTRANS_IS_PRODUCTION==='true'?'production':'sandbox'},source:'tenant_postgresql'});return true;
 }
 
if(route==='billing/provider'&&req.method==='GET'){
 const configured=Boolean(process.env.MIDTRANS_SERVER_KEY);
 const methods=(process.env.MIDTRANS_ENABLED_METHODS||'').split(',').map(x=>x.trim()).filter(Boolean).map(code=>({code,enabled:true}));
 json(res,200,{provider:'Midtrans',configured,environment:process.env.MIDTRANS_IS_PRODUCTION==='true'?'production':'sandbox',webhookPath:'/api/hosting/billing/webhooks/midtrans',methods,secretValueExposed:false});return true;
}
if(route==='billing/prices'&&req.method==='GET'){
 const rows=await client.query('SELECT item_code AS "itemCode",name,category,currency,amount_minor AS "amountMinor",billing_period AS "billingPeriod",status FROM billing_price_catalog WHERE tenant_id=$1 ORDER BY category,item_code',[auth.tenant_id]);
 json(res,200,{prices:rows.rows,source:'tenant_postgresql'});return true;
}
if(route==='billing/prices'&&req.method==='POST'){
 requireRole(auth);const b=await readBody(req),code=String(b.itemCode||'').trim().toLowerCase(),name=String(b.name||'').trim(),category=String(b.category||''),amount=Number(b.amountMinor),period=String(b.billingPeriod||'once');
 if(!/^[a-z0-9][a-z0-9._-]{1,79}$/.test(code)||!name||name.length>180||!['domain','hosting','ssl','api','infrastructure','premium'].includes(category)||!Number.isSafeInteger(amount)||amount<0||!['once','monthly','yearly','usage'].includes(period)){json(res,400,{error:'Item harga tidak valid.'});return true;}
 const row=(await client.query("INSERT INTO billing_price_catalog(tenant_id,created_by,item_code,name,category,currency,amount_minor,billing_period,status) VALUES($1,$2,$3,$4,$5,'IDR',$6,$7,'active') ON CONFLICT(tenant_id,item_code) DO UPDATE SET name=EXCLUDED.name,category=EXCLUDED.category,amount_minor=EXCLUDED.amount_minor,billing_period=EXCLUDED.billing_period,status='active',updated_at=now() RETURNING item_code AS \"itemCode\",name,category,currency,amount_minor AS \"amountMinor\",billing_period AS \"billingPeriod\",status",[auth.tenant_id,auth.user_id,code,name,category,amount,period])).rows[0];
 await recordAudit(client,auth,'billing.price.upsert','billing_price',code,{category,amountMinor:amount});json(res,201,{price:row});return true;
}
if(route==='billing/tax'&&req.method==='GET'){
 const rows=await client.query('SELECT id,name,country_code AS "countryCode",tax_rate_bps AS "taxRateBps",is_default AS "isDefault",status FROM billing_tax_profiles WHERE tenant_id=$1 ORDER BY is_default DESC,created_at DESC',[auth.tenant_id]);
 json(res,200,{taxProfiles:rows.rows,source:'tenant_postgresql'});return true;
}
if(route==='billing/tax'&&req.method==='POST'){
 requireRole(auth);const b=await readBody(req),name=String(b.name||'').trim(),country=String(b.countryCode||'ID').trim().toUpperCase(),rate=Number(b.taxRateBps),isDefault=Boolean(b.isDefault);
 if(!name||name.length>120||!/^[A-Z]{2}$/.test(country)||!Number.isInteger(rate)||rate<0||rate>10000){json(res,400,{error:'Profil pajak tidak valid.'});return true;}
 const row=await inTransaction(db,async tx=>{if(isDefault)await tx.query('UPDATE billing_tax_profiles SET is_default=false WHERE tenant_id=$1',[auth.tenant_id]);return (await tx.query("INSERT INTO billing_tax_profiles(tenant_id,created_by,name,country_code,tax_rate_bps,is_default,status) VALUES($1,$2,$3,$4,$5,$6,'active') RETURNING id,name,country_code AS \"countryCode\",tax_rate_bps AS \"taxRateBps\",is_default AS \"isDefault\",status",[auth.tenant_id,auth.user_id,name,country,rate,isDefault])).rows[0];});
 await recordAudit(client,auth,'billing.tax.create','billing_tax_profile',row.id,{countryCode:country,taxRateBps:rate,isDefault});json(res,201,{taxProfile:row});return true;
}
if(route==='billing/coupons'&&req.method==='GET'){
 const rows=await client.query('SELECT code,discount_type AS "discountType",discount_value AS "discountValue",currency,max_redemptions AS "maxRedemptions",starts_at AS "startsAt",ends_at AS "endsAt",status FROM billing_coupons WHERE tenant_id=$1 ORDER BY created_at DESC',[auth.tenant_id]);
 json(res,200,{coupons:rows.rows,source:'tenant_postgresql'});return true;
}
if(route==='billing/coupons'&&req.method==='POST'){
 requireRole(auth);const b=await readBody(req),code=String(b.code||'').trim().toUpperCase(),type=String(b.discountType||''),value=Number(b.discountValue),max=b.maxRedemptions===null||b.maxRedemptions===undefined||b.maxRedemptions===''?null:Number(b.maxRedemptions);
 if(!/^[A-Z0-9][A-Z0-9_-]{2,39}$/.test(code)||!['percent','fixed'].includes(type)||!Number.isSafeInteger(value)||value<1||(type==='percent'&&value>10000)||max!==null&&(!Number.isSafeInteger(max)||max<1)){json(res,400,{error:'Kupon tidak valid. Persentase menggunakan basis poin (maksimum 10000).'});return true;}
 const row=(await client.query("INSERT INTO billing_coupons(tenant_id,created_by,code,discount_type,discount_value,currency,max_redemptions,status) VALUES($1,$2,$3,$4,$5,'IDR',$6,'active') ON CONFLICT(tenant_id,code) DO UPDATE SET discount_type=EXCLUDED.discount_type,discount_value=EXCLUDED.discount_value,max_redemptions=EXCLUDED.max_redemptions,status='active' RETURNING code,discount_type AS \"discountType\",discount_value AS \"discountValue\",currency,max_redemptions AS \"maxRedemptions\",status",[auth.tenant_id,auth.user_id,code,type,value,max])).rows[0];
 await recordAudit(client,auth,'billing.coupon.upsert','billing_coupon',code,{discountType:type,discountValue:value});json(res,201,{coupon:row});return true;
}
if(route==='billing/refunds'&&req.method==='GET'){
 const rows=await client.query('SELECT id,payment_id AS "paymentId",amount_minor AS "amountMinor",currency,reason,status,created_at AS "createdAt" FROM billing_refund_requests WHERE tenant_id=$1 ORDER BY created_at DESC LIMIT 500',[auth.tenant_id]);
 json(res,200,{refunds:rows.rows,source:'tenant_postgresql'});return true;
}
if(route==='billing/refunds'&&req.method==='POST'){
 requireRole(auth,['owner','admin']);const b=await readBody(req),paymentId=String(b.paymentId||''),amount=Number(b.amountMinor),reason=String(b.reason||'').trim();
 if(!uuid.test(paymentId)||!Number.isSafeInteger(amount)||amount<1||reason.length<5||reason.length>500){json(res,400,{error:'Permintaan refund tidak valid.'});return true;}
 const result=await inTransaction(db,async tx=>{
  const payment=(await tx.query("SELECT id,amount_minor,currency,status FROM billing_payments WHERE id=$1 AND tenant_id=$2 FOR UPDATE",[paymentId,auth.tenant_id])).rows[0];
  if(!payment||!['settlement','capture'].includes(payment.status))return {error:'Refund hanya dapat diajukan untuk pembayaran terverifikasi.'};
  const totals=(await tx.query("SELECT coalesce(sum(amount_minor),0)::bigint AS requested FROM billing_refund_requests WHERE tenant_id=$1 AND payment_id=$2 AND status IN ('requested','approved','processing','refunded')",[auth.tenant_id,paymentId])).rows[0];
  if(amount>Number(payment.amount_minor)-Number(totals.requested))return {error:'Nominal refund melebihi sisa pembayaran.'};
  const row=(await tx.query("INSERT INTO billing_refund_requests(tenant_id,payment_id,created_by,amount_minor,currency,reason,status) VALUES($1,$2,$3,$4,$5,$6,'requested') RETURNING id,payment_id AS \"paymentId\",amount_minor AS \"amountMinor\",currency,reason,status,created_at AS \"createdAt\"",[auth.tenant_id,paymentId,auth.user_id,amount,payment.currency,reason])).rows[0];
  await audit(tx,auth,'billing.refund.request','billing_refund_request',row.id,{paymentId,amountMinor:amount});return {row};
 });
 if(result.error){json(res,409,{error:result.error});return true;}json(res,201,{refund:result.row,providerExecution:'not_configured'});return true;
}
if(route==='billing/ledger'&&req.method==='GET'){
 const rows=await client.query('SELECT id,invoice_id AS "invoiceId",payment_id AS "paymentId",entry_type AS "entryType",amount_minor AS "amountMinor",currency,source_reference AS "sourceReference",metadata,created_at AS "createdAt" FROM billing_ledger_entries WHERE tenant_id=$1 ORDER BY created_at DESC LIMIT 1000',[auth.tenant_id]);
 json(res,200,{entries:rows.rows,source:'tenant_postgresql'});return true;
}
if(route==='billing/invoices'&&req.method==='GET'){
  const rows=await client.query('SELECT id,invoice_number AS "invoiceNumber",customer_name AS "customerName",customer_email AS "customerEmail",status,currency,subtotal_minor AS "subtotalMinor",tax_minor AS "taxMinor",total_minor AS "totalMinor",due_at AS "dueAt",issued_at AS "issuedAt",paid_at AS "paidAt",created_at AS "createdAt" FROM billing_invoices WHERE tenant_id=$1 ORDER BY created_at DESC LIMIT 500',[auth.tenant_id]);
  json(res,200,{invoices:rows.rows,source:'tenant_postgresql'});return true;
 }
 if(route==='billing/invoices'&&req.method==='POST'){
  requireRole(auth);const b=await readBody(req),customer=String(b.customerName||'').trim(),email=String(b.customerEmail||'').trim().toLowerCase(),items=Array.isArray(b.items)?b.items:[];
  if(!customer||customer.length>180||email.length>254||items.length<1||items.length>100){json(res,400,{error:'Pelanggan dan 1–100 item invoice wajib diisi.'});return true;}
  if(email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){json(res,400,{error:'Email pelanggan tidak valid.'});return true;}
  let subtotal=0;const normalized=[];
  for(let i=0;i<items.length;i++){const x=items[i],description=String(x.description||'').trim(),quantity=Number(x.quantity),unit=Number(x.unitPriceMinor);
   if(!description||description.length>240||!Number.isSafeInteger(quantity)||quantity<1||quantity>1000000||!Number.isSafeInteger(unit)||unit<0){json(res,400,{error:'Item invoice '+(i+1)+' tidak valid.'});return true;}
   const line=quantity*unit;if(!Number.isSafeInteger(line)||!Number.isSafeInteger(subtotal+line)){json(res,400,{error:'Nominal invoice melampaui batas angka aman.'});return true;}
   subtotal+=line;normalized.push({description,quantity,unitPriceMinor:unit,lineTotalMinor:line});
  }
  const tax=Number(b.taxMinor||0);if(!Number.isSafeInteger(tax)||tax<0||!Number.isSafeInteger(subtotal+tax)||subtotal+tax<1){json(res,400,{error:'Pajak atau total invoice tidak valid.'});return true;}
  const due=b.dueAt?new Date(b.dueAt):null;if(due&&Number.isNaN(due.getTime())){json(res,400,{error:'Tanggal jatuh tempo tidak valid.'});return true;}
  const number='VD-'+new Date().toISOString().slice(0,10).replace(/-/g,'')+'-'+crypto.randomBytes(4).toString('hex').toUpperCase();
  const invoice=await inTransaction(db,async tx=>{
   const row=(await tx.query("INSERT INTO billing_invoices(tenant_id,created_by,invoice_number,customer_name,customer_email,status,currency,subtotal_minor,tax_minor,total_minor,due_at) VALUES($1,$2,$3,$4,$5,'issued','IDR',$6,$7,$8,$9) RETURNING id,invoice_number AS \"invoiceNumber\",customer_name AS \"customerName\",customer_email AS \"customerEmail\",status,currency,subtotal_minor AS \"subtotalMinor\",tax_minor AS \"taxMinor\",total_minor AS \"totalMinor\",due_at AS \"dueAt\",issued_at AS \"issuedAt\"",[auth.tenant_id,auth.user_id,number,customer,email,subtotal,tax,subtotal+tax,due])).rows[0];
   for(const x of normalized)await tx.query('INSERT INTO billing_invoice_items(tenant_id,invoice_id,description,quantity,unit_price_minor,line_total_minor) VALUES($1,$2,$3,$4,$5,$6)',[auth.tenant_id,row.id,x.description,x.quantity,x.unitPriceMinor,x.lineTotalMinor]);
   await writeFileRecord(tx,auth,'billing/'+auth.tenant_id+'/invoices/'+row.id+'.reic',row.id+'.reic',JSON.stringify({schema:'PB.VENDORDOMAIN.INVOICE/1',...row,items:normalized},null,2));
   await audit(tx,auth,'billing.invoice.create','billing_invoice',row.id,{invoiceNumber:number,totalMinor:subtotal+tax});return row;
  });
  json(res,201,{invoice,items:normalized});return true;
 }
 if(route==='billing/payments'&&req.method==='GET'){
  const rows=await client.query('SELECT id,invoice_id AS "invoiceId",provider,provider_order_id AS "orderId",provider_transaction_id AS "transactionId",payment_type AS "paymentType",status,amount_minor AS "amountMinor",currency,redirect_url AS "redirectUrl",created_at AS "createdAt" FROM billing_payments WHERE tenant_id=$1 ORDER BY created_at DESC LIMIT 500',[auth.tenant_id]);
  json(res,200,{payments:rows.rows,source:'tenant_postgresql'});return true;
 }
 if(route==='billing/payments'&&req.method==='POST'){
  const b=await readBody(req),invoiceId=String(b.invoiceId||'');if(!uuid.test(invoiceId)){json(res,400,{error:'invoiceId tidak valid.'});return true;}
  const invoice=(await client.query("SELECT * FROM billing_invoices WHERE id=$1 AND tenant_id=$2 AND status IN ('issued','pending')",[invoiceId,auth.tenant_id])).rows[0];
  if(!invoice){json(res,404,{error:'Invoice tidak tersedia untuk pembayaran.'});return true;}
  if(invoice.status==='pending'){const old=(await client.query("SELECT id,provider_order_id AS \"orderId\",redirect_url AS \"redirectUrl\",status FROM billing_payments WHERE tenant_id=$1 AND invoice_id=$2 AND status='pending' ORDER BY created_at DESC LIMIT 1",[auth.tenant_id,invoiceId])).rows[0];if(old){json(res,200,{payment:old,reused:true});return true;}}
  const key=process.env.MIDTRANS_SERVER_KEY||'';if(!key){json(res,503,{error:'Payment gateway belum aktif. Atur MIDTRANS_SERVER_KEY di backend; tidak ada pembayaran simulasi.'});return true;}
  const order='VDPAY-'+crypto.randomBytes(12).toString('hex').toUpperCase(),production=process.env.MIDTRANS_IS_PRODUCTION==='true',endpoint=production?'https://app.midtrans.com/snap/v1/transactions':'https://app.sandbox.midtrans.com/snap/v1/transactions';
  const customer=(await client.query('SELECT email FROM users WHERE id=$1',[auth.user_id])).rows[0];
  const response=await fetch(endpoint,{method:'POST',headers:{authorization:'Basic '+Buffer.from(key+':').toString('base64'),'content-type':'application/json',accept:'application/json'},body:JSON.stringify({transaction_details:{order_id:order,gross_amount:Number(invoice.total_minor)},customer_details:{first_name:invoice.customer_name,email:invoice.customer_email||customer?.email||''},item_details:[{id:invoice.invoice_number,price:Number(invoice.total_minor),quantity:1,name:('Invoice '+invoice.invoice_number).slice(0,50)}]}),signal:AbortSignal.timeout(15000)});
  const data=await response.json().catch(()=>({}));if(!response.ok||!data.token||!data.redirect_url){json(res,502,{error:'Midtrans gagal membuat sesi pembayaran.',providerStatus:response.status});return true;}
  const payment=(await client.query("INSERT INTO billing_payments(tenant_id,invoice_id,provider,provider_order_id,status,amount_minor,currency,redirect_url,provider_payload) VALUES($1,$2,'midtrans',$3,'pending',$4,'IDR',$5,$6::jsonb) RETURNING id,invoice_id AS \"invoiceId\",provider,provider_order_id AS \"orderId\",status,amount_minor AS \"amountMinor\",currency,redirect_url AS \"redirectUrl\",created_at AS \"createdAt\"",[auth.tenant_id,invoiceId,order,invoice.total_minor,data.redirect_url,JSON.stringify({token:data.token})])).rows[0];
  await client.query("UPDATE billing_invoices SET status='pending',updated_at=now() WHERE id=$1 AND tenant_id=$2",[invoiceId,auth.tenant_id]);await audit(client,auth,'billing.payment.intent','billing_payment',payment.id,{provider:'midtrans',orderId:order});
  json(res,201,{payment,token:data.token,redirectUrl:data.redirect_url,provider:'midtrans',environment:production?'production':'sandbox'});return true;
 }
 const match=route.match(/^billing\/([0-9]{3})(?:\/([0-9a-f-]{36}))?$/i);
 if(match&&Number(match[1])>=351&&Number(match[1])<=375){
  const code=Number(match[1]),id=match[2];
  if(req.method==='GET'&&!id){const rows=await client.query('SELECT id,feature_code AS "featureCode",resource_name AS "resourceName",detail,status,amount_minor AS "amountMinor",currency,metadata,created_at AS "createdAt",updated_at AS "updatedAt" FROM billing_workspace_records WHERE tenant_id=$1 AND feature_code=$2 ORDER BY updated_at DESC LIMIT 500',[auth.tenant_id,code]);json(res,200,{records:rows.rows,featureCode:code,source:'tenant_postgresql'});return true;}
  if(req.method==='POST'&&!id){requireRole(auth);const b=await readBody(req),name=String(b.resourceName||'').trim(),detail=String(b.detail||'').trim(),status=String(b.status||'draft'),amount=b.amountMinor===undefined||b.amountMinor===null?null:Number(b.amountMinor),metadata=b.metadata&&typeof b.metadata==='object'&&!Array.isArray(b.metadata)?b.metadata:{};
   if(!name||name.length>180||detail.length>2000||!['draft','pending','review','active','disabled','archived'].includes(status)||amount!==null&&(!Number.isSafeInteger(amount)||amount<0)||!safeMetadata(metadata)){json(res,400,{error:'Data billing tidak valid atau memuat rahasia.'});return true;}
   const row=(await client.query('INSERT INTO billing_workspace_records(tenant_id,created_by,feature_code,resource_name,detail,status,amount_minor,currency,metadata) VALUES($1,$2,$3,$4,$5,$6,$7,\'IDR\',$8::jsonb) RETURNING id,feature_code AS "featureCode",resource_name AS "resourceName",detail,status,amount_minor AS "amountMinor",currency,metadata,created_at AS "createdAt",updated_at AS "updatedAt"',[auth.tenant_id,auth.user_id,code,name,detail,status,amount,JSON.stringify(metadata)])).rows[0];
   await mirror(client,auth,'billing/'+auth.tenant_id+'/'+code+'/'+row.id+'.reic',row.id+'.reic',{schema:'PB.VENDORDOMAIN.BILLING/1',...row,tenantId:auth.tenant_id});await recordAudit(client,auth,'billing.record.create','billing_workspace_record',row.id,{featureCode:code,resourceName:name});json(res,201,{record:row});return true;
  }
  if(id&&req.method==='PUT'){requireRole(auth);const b=await readBody(req),old=(await client.query('SELECT id,resource_name,detail,status,amount_minor,metadata FROM billing_workspace_records WHERE id=$1 AND tenant_id=$2 AND feature_code=$3',[id,auth.tenant_id,code])).rows[0];if(!old){json(res,404,{error:'Record billing tidak ditemukan.'});return true;}
   const name=b.resourceName===undefined?old.resource_name:String(b.resourceName).trim(),detail=b.detail===undefined?old.detail:String(b.detail).trim(),status=b.status===undefined?old.status:String(b.status),amount=b.amountMinor===undefined?old.amount_minor:b.amountMinor===null?null:Number(b.amountMinor),metadata=b.metadata===undefined?old.metadata:b.metadata;
   if(!name||name.length>180||detail.length>2000||!['draft','pending','review','active','disabled','archived'].includes(status)||amount!==null&&(!Number.isSafeInteger(amount)||amount<0)||!safeMetadata(metadata)){json(res,400,{error:'Perubahan billing tidak valid atau memuat rahasia.'});return true;}
   const row=(await client.query('UPDATE billing_workspace_records SET resource_name=$1,detail=$2,status=$3,amount_minor=$4,metadata=$5::jsonb,updated_at=now() WHERE id=$6 AND tenant_id=$7 AND feature_code=$8 RETURNING id,feature_code AS "featureCode",resource_name AS "resourceName",detail,status,amount_minor AS "amountMinor",currency,metadata,created_at AS "createdAt",updated_at AS "updatedAt"',[name,detail,status,amount,JSON.stringify(metadata),id,auth.tenant_id,code])).rows[0];
   await mirror(client,auth,'billing/'+auth.tenant_id+'/'+code+'/'+row.id+'.reic',row.id+'.reic',{schema:'PB.VENDORDOMAIN.BILLING/1',...row,tenantId:auth.tenant_id});await recordAudit(client,auth,'billing.record.update','billing_workspace_record',row.id,{featureCode:code,status});json(res,200,{record:row});return true;
  }
  if(id&&req.method==='DELETE'){requireRole(auth,['owner','admin']);const row=(await client.query("UPDATE billing_workspace_records SET status='archived',updated_at=now() WHERE id=$1 AND tenant_id=$2 AND feature_code=$3 RETURNING id",[id,auth.tenant_id,code])).rows[0];if(!row){json(res,404,{error:'Record billing tidak ditemukan.'});return true;}await recordAudit(client,auth,'billing.record.archive','billing_workspace_record',row.id,{featureCode:code});json(res,200,{archived:true});return true;}
 }
 return false;
}
