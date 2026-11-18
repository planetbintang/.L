import fs from 'node:fs';
import path from 'node:path';
const root=process.cwd(),write=(p,s)=>{const f=path.join(root,p);fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,s+'\n')};
const rows=[
[376,'Reseller Center','Pusat pengelolaan reseller dengan navigasi dan ringkasan operasional.','Dashboard reseller dan navigasi.'],
[377,'Reseller Dashboard','Ringkasan kinerja reseller, status akun, domain, dan aktivitas.','Kartu statistik dan grafik performa.'],
[378,'Reseller Registration','Menerima permohonan pendaftaran reseller dan data organisasi.','Formulir registrasi.'],
[379,'Reseller Verification','Memverifikasi identitas, dokumen, dan status permohonan reseller.','Antrean verifikasi.'],
[380,'Reseller Packages','Mengelola paket reseller, batas layanan, dan fitur paket.','Kartu perbandingan paket.'],
[381,'Reseller Pricing','Mengatur tarif reseller dan aturan harga bertingkat.','Tabel tarif reseller.'],
[382,'Reseller Domains','Mengelola inventaris domain reseller dan status registrar.','Tabel inventaris domain.'],
[383,'Reseller Hosting','Mengelola paket hosting, resource, dan pemakaian reseller.','Daftar paket dan resource.'],
[384,'Reseller API','Menyediakan dokumentasi endpoint dan konfigurasi API reseller.','Dokumentasi dan API console.'],
[385,'Reseller Billing','Mengelola invoice reseller dan rekonsiliasi pembayaran.','Tabel billing reseller.'],
[386,'Reseller Wallet','Mengelola saldo dan mutasi wallet reseller.','Kartu saldo dan transaksi.'],
[387,'Reseller Commission','Menghitung komisi dari transaksi reseller yang tervalidasi.','Ledger komisi.'],
[388,'Reseller Statistics','Menganalisis aktivitas, penjualan, dan pertumbuhan reseller.','Grafik statistik.'],
[389,'Reseller Reports','Membuat dan mengekspor laporan kinerja reseller.','Tabel laporan dan ekspor.'],
[390,'Reseller Support','Memberikan bantuan melalui tiket dan panduan reseller.','Ticket center dan FAQ.'],
[391,'Partner Center','Pusat kendali kemitraan dan status organisasi partner.','Dashboard mitra.'],
[392,'Partner Registration','Menerima pendaftaran mitra dan data kerja sama.','Formulir onboarding.'],
[393,'Partner Directory','Menampilkan direktori organisasi mitra.','Kartu dan tabel organisasi.'],
[394,'Partner Management','Mengelola perjanjian, kontak, dan aktivitas kerja sama.','Daftar mitra dan detail.'],
[395,'Affiliate Center','Pusat kendali program afiliasi dan ringkasan performa.','Affiliate dashboard.'],
[396,'Affiliate Links','Membuat dan mengelola tautan referral afiliasi.','Generator tautan.'],
[397,'Affiliate Tracking','Melacak klik, referral, dan atribusi afiliasi.','Grafik dan tabel tracking.'],
[398,'Affiliate Commission','Menghitung komisi dari transaksi afiliasi yang memenuhi syarat.','Tabel komisi.'],
[399,'Affiliate Payments','Mengelola antrean dan status pencairan komisi.','Daftar pembayaran.'],
[400,'Affiliate Reports','Menyusun laporan tautan, referral, komisi, dan pencairan.','Laporan kinerja.']
];
const slug=s=>s.toLowerCase().replace(/&/g,'and').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const types=['index.reic','view.reic','layout.reicss','tokens.reicss','controller.reicjs','service.reicjs','schema.reicdb','seed.reicdb','manifest.reicg','tests.reicg'];
const mods=rows.map(r=>({id:r[0],code:String(r[0]),name:r[1],slug:slug(r[1]),function:r[2],description:r[2],layout:r[3],view:r[3],category:r[0]<391?'Reseller & Partner':'Affiliate',module:'Reseller & Partner',path:'../reic-engine/modules/'+r[0]+'-'+slug(r[1])+'/',workspacePath:'./index.html?module='+r[0],integrationStatus:'backend-provider-required',files:types}));
for(const r of rows){
 const id=r[0],name=r[1],fn=r[2],layout=r[3],sl=slug(name),base='vendordomain/reic-engine/modules/'+id+'-'+sl+'/',perm='partner.'+id+'.manage';
 const content={
 'index.reic':'REIC/1.0\nMODULE '+id+' "'+name+'"\nCATEGORY "Reseller & Partner"\nPURPOSE "'+fn+'"\nLAYOUT "'+layout+'"\nENTRY index.reic\nCONTROLLER controller.reicjs\nSERVICE service.reicjs\nSCHEMA schema.reicdb\nSEED seed.reicdb\nMANIFEST manifest.reicg\nPOLICY tenant-isolated; deny-by-default; secrets-server-side; approval-required; audit-required; provider-gated',
 'view.reic':JSON.stringify({id,name,layout,regions:['header','summary','filters','workspace','activity','audit'],actions:['refresh','create','update','export'],responsive:true},null,2),
 'layout.reicss':':host{display:block;color:#edf6ff;background:#0b192b;border:1px solid #29415b;padding:16px;font:14px/1.5 system-ui,sans-serif}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px}button,input,select{min-height:44px;border-radius:0}',
 'tokens.reicss':':root{--vd-text:#edf6ff;--vd-muted:#9bb0c8;--vd-panel:#0b192b;--vd-line:#29415b;--vd-accent:#68dce0;--vd-radius:0}',
 'controller.reicjs':'export const moduleId='+id+';export const moduleName='+JSON.stringify(name)+';export const permission='+JSON.stringify(perm)+';export const actions=["read","validate","save-draft","export","request-approval"];export function authorize(context,action){return Boolean(context?.session&&context?.tenantId&&context?.permissions?.includes(action))};export function route(input){return {moduleId,action:input?.action||"read",tenantScoped:true,providerExecution:false,requiresApproval:true}}',
 'service.reicjs':'export const moduleId='+id+';export const adapterContract={scope:"tenant",auth:"session-required",secrets:"server-side-only",writes:"approval-and-audit-required",provider:"not-configured-by-default"};export async function readStatus(client){if(!client?.request)return {status:"not-connected",source:null};return client.request("/api/hosting/partner-systems/'+id+'",{method:"GET"})};',
 'schema.reicdb':JSON.stringify({$schema:'https://json-schema.org/draft/2020-12/schema',title:name,type:'object',additionalProperties:false,required:['tenantId','name','status'],properties:{id:{type:'string'},tenantId:{type:'string'},name:{type:'string',maxLength:253},status:{type:'string',enum:['draft','pending','approved','active','failed','archived']},config:{type:'object'},providerRef:{type:['string','null']},createdAt:{type:'string',format:'date-time'}}},null,2),
 'seed.reicdb':JSON.stringify({moduleId:id,records:[],note:'No fabricated production records. Seed only after tenant authorization and owner approval.'},null,2),
 'manifest.reicg':JSON.stringify({format:'VENDORDOMAIN-REIC-MODULE',version:'1.0.0',id,name,slug:sl,function:fn,category:'Reseller & Partner',files:types,security:{tenantIsolation:true,denyByDefault:true,providerGated:true,approvalRequired:true,auditRequired:true}},null,2),
 'tests.reicg':JSON.stringify({moduleId:id,tests:['requires authenticated session','enforces tenant isolation','validates schema','gates provider actions','requires audit event','rejects unsigned provider webhook']},null,2)
 };
 for(const t of types)write(base+t,content[t]);
}
const rp='vendordomain/dashboard/registry.json',reg=JSON.parse(fs.readFileSync(rp,'utf8'));
const ids=new Set(reg.modules.map(m=>m.id));reg.modules=[...reg.modules,...mods.filter(m=>!ids.has(m.id))].sort((a,b)=>a.id-b.id);
reg.moduleCount=reg.modules.length;reg.physicalFiles=reg.moduleCount*10;reg.section='Integrated VendorDomain systems 001–400; module IDs are retained across all workspaces';
reg.status='extended-reseller-partner-376-400';reg.notice='Reseller & Partner 376–400 terdaftar. Transaksi, saldo, komisi, payout, verifikasi identitas, dan provisioning menunggu API tenant, provider berizin, rekonsiliasi, serta persetujuan operasional.';
write(rp,JSON.stringify(reg,null,2));
const dp='vendordomain/dashboard/index.html';let html=fs.readFileSync(dp,'utf8');
html=html.replace(/\d+ MENU · [\d.]+ FILE FISIK · REIC/,reg.moduleCount+' MENU · '+(reg.physicalFiles.toLocaleString('id-ID'))+' FILE FISIK · REIC');
html=html.replace('350 menu registry',reg.moduleCount+' menu registry');
write(dp,html);
const rp2='vendordomain/README.md';
fs.appendFileSync(rp2,'\n\n## Reseller & Partner 376–400\n- 25 sistem operasional terdaftar pada Dashboard REIC dan dapat dibuka melalui menu dashboard.\n- 250 file fisik di `reic-engine/modules/376-*` sampai `400-*`; masing-masing sistem memiliki dua REIC, dua REICSS, dua REICJS, dua REICDB, dan dua REICG.\n- Controller, service contract, schema tenant, seed kosong, manifest, dan pengujian disediakan per sistem.\n- Billing reseller, wallet, komisi, payout, verifikasi, dan provisioning tetap provider-gated sampai backend, kontrak provider, rekonsiliasi, dan audit diverifikasi.\n');
console.log('Generated 250 files and integrated 25 registry entries.');
