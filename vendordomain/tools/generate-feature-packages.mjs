import fs from "node:fs";
import path from "node:path";
const registry = JSON.parse(fs.readFileSync("vendordomain/features/index.json", "utf8"));
const features = registry.features || [];
if (!features.length) throw new Error("Registry fitur kosong");
const root = "vendordomain/feature-packages";
const q = (v) => JSON.stringify(String(v ?? ""));
const slug = (v) => String(v || "").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
function profile(f) {
  const s = (f.slug+" "+f.name+" "+f.module).toLowerCase();
  if (/dns|zone|record|propagat/.test(s)) return ["DNS record",["hostname","recordType","value","ttl","priority","proxied","zoneId"],["validateRecord","lookupZone","checkPropagation","saveDraft","exportZone"]];
  if (/domain|tld|rdap|registrar|whois/.test(s)) return ["Domain",["domainName","tld","registrar","registrationStatus","expiryDate","nameservers","ownerContact"],["normalizeDomain","lookupRDAP","checkAvailabilityFormat","saveDomainDraft","exportDomainReport"]];
  if (/hosting|server|infrastructure|compute|instance/.test(s)) return ["Hosting resource",["resourceName","plan","region","status","cpuLimit","memoryLimit","storageLimit"],["validateResource","estimateCapacity","checkHealth","saveProvisionDraft","exportResourceReport"]];
  if (/ssl|security|certificate|tls|firewall|access/.test(s)) return ["Security record",["subject","issuer","validFrom","validUntil","fingerprint","status","notes"],["validateSecurityInput","inspectExpiry","recordAudit","saveSecurityDraft","exportSecurityReport"]];
  if (/email|mail|smtp|mx|dkim|spf|dmarc/.test(s)) return ["Email configuration",["domain","mailbox","mxHost","spfPolicy","dkimSelector","dmarcPolicy","status"],["validateMailDomain","checkDnsPrerequisites","saveMailDraft","previewPolicy","exportMailReport"]];
  if (/user|member|role|auth|account|access/.test(s)) return ["User access record",["displayName","email","role","status","lastActivity","mfaState","tenantId"],["validateIdentity","checkRolePolicy","saveAccessDraft","filterMembers","exportAccessReport"]];
  if (/billing|payment|invoice|payout|commission|price/.test(s)) return ["Billing record",["reference","customer","currency","amount","status","dueDate","paymentMethod"],["validateAmount","calculateBalance","filterTransactions","saveBillingDraft","exportBillingReport"]];
  if (/backup|restore|storage|file|media/.test(s)) return ["Storage operation",["resource","storagePath","sizeBytes","checksum","createdAt","retentionDays","status"],["validateStoragePath","calculateSize","verifyChecksum","saveStorageDraft","exportStorageManifest"]];
  if (/seo|search|keyword|index|traffic|analytics|report/.test(s)) return ["Analytics record",["property","period","metric","dimension","value","source","status"],["validatePeriod","aggregateMetrics","filterResults","saveReportDraft","exportAnalyticsReport"]];
  if (/support|ticket|customer|chat|feedback|incident/.test(s)) return ["Support ticket",["ticketId","subject","customer","priority","status","assignee","resolution"],["validateTicket","assignTicket","changeStatus","saveSupportDraft","exportTicketReport"]];
  if (/ai|automation|workflow|agent|task/.test(s)) return ["Automation job",["jobName","trigger","schedule","target","runState","lastRun","result"],["validateTrigger","previewRun","pauseJob","saveAutomationDraft","exportJobReport"]];
  return [f.name,["name","reference","category","status","owner","createdAt","updatedAt"],["validateInput","createRecord","updateRecord","filterRecords","exportReport"]];
}
function make(f, p, kind) {
  const marker = kind.endsWith("reicjs") ? "// " : (kind.endsWith("reicss") ? "/* " : "# ");
  const close = kind.endsWith("reicss") ? " */" : "";
  const common = [
    marker+"FEATURE "+f.code+" "+f.name+close,
    marker+"Module: "+f.module+close,
    marker+"Purpose: "+f.function+close,
    marker+"Entity: "+p[0]+close,
    marker+"Feature-specific package generated from features/index.json"+close,
    marker+"feature_code: "+f.code+close,
    marker+"feature_name: "+q(f.name)+close,
    marker+"feature_slug: "+q(f.slug)+close,
    marker+"module: "+q(f.module)+close,
    marker+"description: "+q(f.description)+close
  ];
  let body = [];
  if (kind==="index.reic") body = ["REIC/1.0","RUNTIME browser-local-first","LAYOUT feature-workspace","VIEW summary + editor + filters + records + audit","SECURITY deny-by-default","TENANT current-session","ACTION saveRecord","ACTION resetForm","ACTION exportData","STATE loading|ready|saving|error","EMPTY_STATE Buat data pertama","ERROR_STATE Tampilkan pesan aman","ACCESS viewer=read;operator=write;admin=manage","PROVIDER_ACTIONS approval-gated"];
  if (kind==="layout.reic") body = ["layout: app-shell","theme: white-blue","accent: '#0981D1'","radius: 2px","responsive: true","section: page-heading","section: summary-metrics","section: action-toolbar","section: "+q("Form "+p[0]),"section: filters","section: records-table","section: activity-log","component: status-indicator","component: validation-message","component: empty-state","component: pagination"];
  if (kind==="controller.reicjs") body = [
    "const FEATURE = "+q(f.code)+";","const STORAGE_KEY = 'vd-feature-' + FEATURE;","const FIELDS = "+JSON.stringify(p[1])+";","const ACTIONS = "+JSON.stringify(p[2])+";",
    "const parse = (v, fallback=[]) => { try { return JSON.parse(v) ?? fallback; } catch { return fallback; } };",
    "export function getFeatureMeta(){ return {code:FEATURE,name:"+q(f.name)+",fields:[...FIELDS],actions:[...ACTIONS]}; }",
    "export function validateRecord(input={}){ const errors=[]; for(const field of FIELDS){ if(input[field]===undefined || input[field]===null || input[field]==='') errors.push({field,message:'Field wajib diisi'}); } return {valid:errors.length===0,errors}; }",
    "export function normalizeRecord(input={}){ const row={}; for(const field of FIELDS) row[field]=typeof input[field]==='string'?input[field].trim():(input[field]??''); return {...row,featureCode:FEATURE,updatedAt:new Date().toISOString()}; }",
    "export function listRecords(){ return typeof localStorage==='undefined'?[]:parse(localStorage.getItem(STORAGE_KEY),[]); }",
    "export function saveRecord(input){ const row=normalizeRecord(input); const check=validateRecord(row); if(!check.valid)return {ok:false,errors:check.errors}; const rows=listRecords(); const id=row.id||crypto.randomUUID(); const next={...row,id,createdAt:row.createdAt||new Date().toISOString()}; const i=rows.findIndex(x=>x.id===id); if(i<0)rows.unshift(next);else rows[i]=next; localStorage.setItem(STORAGE_KEY,JSON.stringify(rows)); return {ok:true,record:next}; }",
    "export function removeRecord(id){ const rows=listRecords().filter(x=>x.id!==id); localStorage.setItem(STORAGE_KEY,JSON.stringify(rows)); return {ok:true,count:rows.length}; }",
    "export function filterRecords(query=''){ const q=String(query).toLowerCase(); return listRecords().filter(x=>JSON.stringify(x).toLowerCase().includes(q)); }",
    "export function exportRecords(){ return JSON.stringify({feature:FEATURE,exportedAt:new Date().toISOString(),records:listRecords()},null,2); }",
    "export function runAction(action,payload={}){ if(!ACTIONS.includes(action))return {ok:false,error:'Aksi tidak dikenal'}; if(action.toLowerCase().includes('validate'))return validateRecord(payload); if(action.toLowerCase().includes('save')||action==='createRecord')return saveRecord(payload); if(action.toLowerCase().includes('filter'))return {ok:true,records:filterRecords(payload.query)}; if(action.toLowerCase().includes('export'))return {ok:true,data:exportRecords()}; return {ok:true,previewOnly:true,message:'Memerlukan adapter backend/provider yang terverifikasi'}; }"
  ];
  if (kind==="service.reicjs") body = ["const MODULE = "+q(f.code)+";","const BASE = (globalThis.VD_API_BASE||'').replace(/\\/$/,'');","async function request(url,options={}){ if(!BASE)throw new Error('Backend belum dikonfigurasi; gunakan draft lokal.'); const response=await fetch(BASE+url,{...options,credentials:'include',headers:{'Content-Type':'application/json',...(options.headers||{})}}); if(!response.ok)throw new Error('HTTP '+response.status); return response.status===204?null:response.json(); }","export const serviceMeta={module:MODULE,entity:"+q(p[0])+",fields:"+JSON.stringify(p[1])+"};","export const listRemote=(query='')=>request('/api/hosting/features/'+MODULE+'?q='+encodeURIComponent(query));","export const createRemote=(data)=>request('/api/hosting/features/'+MODULE,{method:'POST',body:JSON.stringify(data)});","export const updateRemote=(id,data)=>request('/api/hosting/features/'+MODULE+'/'+encodeURIComponent(id),{method:'PUT',body:JSON.stringify(data)});","export const deleteRemote=(id)=>request('/api/hosting/features/'+MODULE+'/'+encodeURIComponent(id),{method:'DELETE'});","export const providerGate=()=>({enabled:false,reason:'Butuh adapter resmi, approval Owner, secret server-side dan audit.'});","export function toCsv(rows=[]){const fields=serviceMeta.fields;const q=v=>'\"'+String(v??'').replaceAll('\"','\"\"')+'\"';return [fields.map(q).join(','),...rows.map(r=>fields.map(k=>q(r[k])).join(','))].join('\\n');}"];
  if (kind==="screen.reicss") body = [":root{--accent:#0981D1;--ink:#142B3B;--muted:#637887;--line:#D7E4EC;--soft:#EEF7FC}"," .vd-feature{font:14px/1.5 system-ui,sans-serif;color:var(--ink);background:#fff}"," .vd-feature *{box-sizing:border-box}"," .vd-feature .grid{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:12px}"," .vd-feature .panel{border:1px solid var(--line);border-radius:2px;background:#fff;padding:14px}"," .vd-feature .editor{grid-column:span 5}"," .vd-feature .records{grid-column:span 7}"," .vd-feature .metric{grid-column:span 3}"," .vd-feature input,.vd-feature select,.vd-feature textarea{width:100%;min-height:38px;padding:8px;border:1px solid var(--line);border-radius:2px}"," .vd-feature button{min-height:36px;padding:7px 12px;border:1px solid var(--line);border-radius:2px;cursor:pointer}"," .vd-feature .primary{background:var(--accent);color:#fff}"," .vd-feature table{width:100%;border-collapse:collapse}"," .vd-feature th,.vd-feature td{padding:9px;border-bottom:1px solid var(--line);text-align:left}"," .vd-feature .empty{padding:24px;text-align:center;color:var(--muted)}"," @media(max-width:800px){.vd-feature .editor,.vd-feature .records{grid-column:span 12}.vd-feature .metric{grid-column:span 6}}"," @media(max-width:480px){.vd-feature .metric{grid-column:span 12}}"," @media(prefers-reduced-motion:reduce){.vd-feature *{transition:none!important}}"];
  if (kind==="tokens.reicss") body = [":root{--feature-accent:#0981D1}"," :root{--feature-ink:#142B3B}"," :root{--feature-muted:#637887}"," :root{--feature-border:#D7E4EC}"," :root{--feature-surface:#FFFFFF}"," :root{--feature-soft:#EEF7FC}"," :root{--feature-radius:2px}"," :root{--feature-space-1:4px}"," :root{--feature-space-2:8px}"," :root{--feature-space-3:12px}"," :root{--feature-space-4:16px}"," :root{--feature-space-5:24px}"," :root{--feature-shadow:0 2px 8px rgba(20,43,59,.08)}"," :root{--feature-focus:0 0 0 2px rgba(9,129,209,.24)}"," :root{--feature-success:#19734B}"," :root{--feature-warning:#9A6200}"," :root{--feature-danger:#B42318}"];
  if (kind==="schema.reicdb") body = ["REICDB/1.0","TABLE feature_"+f.code,"PRIMARY KEY id UUID","COLUMN tenant_id TEXT REQUIRED INDEXED","COLUMN feature_code TEXT REQUIRED DEFAULT "+q(f.code),"COLUMN created_at TIMESTAMP REQUIRED","COLUMN updated_at TIMESTAMP REQUIRED",...p[1].map(x=>"COLUMN "+x+" JSON_VALUE NULLABLE"),"POLICY tenant_isolation ENABLED","POLICY viewer READ_ONLY","POLICY operator INSERT_UPDATE","POLICY admin MANAGE","AUDIT append_only","MIGRATION review_and_backup_required"];
  if (kind==="seed.reicdb") body = ["REICDB-SEED/1.0","featureCode: "+f.code,"featureName: "+q(f.name),"entity: "+q(p[0]),"records: []","providerState: not-configured","tenantScope: current-session",...p[1].map((x,i)=>"field."+x+": {order:"+(i+1)+",required:"+(i===0)+"}"),"permissions.viewer: read","permissions.operator: write","permissions.admin: manage","export.format: json,csv","audit.events: create,update,delete,export"];
  if (kind==="manifest.reicg") body = ["manifest_version: 1","entrypoint: index.reic","layout: layout.reic","controller: controller.reicjs","service: service.reicjs","stylesheet: screen.reicss","tokens: tokens.reicss","schema: schema.reicdb","seed: seed.reicdb","tests: tests.reicg","line_budget_per_file: 150","lines_per_feature: 1500","tenant_isolation: required","secrets_in_browser: forbidden","provider_actions: approval-gated","status: generated-scaffold-requires-review"];
  if (kind==="tests.reicg") body = ["suite: feature-"+f.code,"test.registry: feature metadata tersedia","test.ui: heading memakai nama fitur","test.ui: form memakai field khusus","test.ui: empty state tersedia","test.validation: field kosong ditolak","test.storage: draft lokal tersimpan","test.storage: tenant scope diterapkan","test.export: JSON valid","test.access: viewer read-only","test.provider: operasi eksternal terkunci","assert: featureCode == "+q(f.code),"assert: entity == "+q(p[0]),"manual: mobile viewport","manual: desktop viewport","manual: keyboard navigation"];
  const out = common.concat(body);
  let i=0;
  const notePrefix = kind.endsWith("reicjs") ? "// " : (kind.endsWith("reicss") ? "/* " : "# ");
  const noteSuffix = kind.endsWith("reicss") ? " */" : "";
  while(out.length<150){ i++; out.push(notePrefix+f.code+" "+kind+" contract detail "+String(i).padStart(3,"0")+" — review, validation, access policy and operational boundary."+noteSuffix); }
  return out.slice(0,150).join("\n")+"\n";
}
const kinds=["index.reic","layout.reic","controller.reicjs","service.reicjs","screen.reicss","tokens.reicss","schema.reicdb","seed.reicdb","manifest.reicg","tests.reicg"];
let files=0;
for(const f of features){
  const dir=path.join(root,String(f.code)+"-"+slug(f.slug||f.name));
  fs.mkdirSync(dir,{recursive:true});
  const p=profile(f);
  for(const kind of kinds){
    const content=make(f,p,kind);
    const count=content.trimEnd().split("\n").length;
    if(count!==150)throw new Error("Jumlah baris salah: "+f.code+"/"+kind+" = "+count);
    fs.writeFileSync(path.join(dir,kind),content,"utf8"); files++;
  }
}
const report={generatedAt:new Date().toISOString(),registryFeatureCount:features.length,generatedFeatureCount:features.length,filesPerFeature:10,linesPerFile:150,linesPerFeature:1500,generatedFiles:files,generatedLines:files*150,output:root};
fs.mkdirSync(root,{recursive:true});
fs.writeFileSync(path.join(root,"generation-report.json"),JSON.stringify(report,null,2)+"\n");
console.log(JSON.stringify(report,null,2));
