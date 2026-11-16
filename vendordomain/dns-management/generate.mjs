import fs from 'node:fs';
import path from 'node:path';
const root=path.resolve('vendordomain/dns-management/modules');
const modules=[["076","dns-center","DNS Center","Pusat pengaturan DNS dan zona domain","zone"],["077","dns-dashboard","DNS Dashboard","Ringkasan kesehatan dan aktivitas DNS","dashboard"],["078","dns-zone","DNS Zone","Mengelola zona DNS otoritatif","zone"],["079","dns-records","DNS Records","Mengelola record DNS","record"],["080","a-record","A Record","Alamat IPv4","A"],["081","aaaa-record","AAAA Record","Alamat IPv6","AAAA"],["082","cname-record","CNAME Record","Alias kanonis","CNAME"],["083","mx-record","MX Record","Server email dan prioritas","MX"],["084","txt-record","TXT Record","Verifikasi dan kebijakan teks","TXT"],["085","ns-record","NS Record","Delegasi nameserver","NS"],["086","srv-record","SRV Record","Layanan berbasis port","SRV"],["087","caa-record","CAA Record","Kebijakan certificate authority","CAA"],["088","ptr-record","PTR Record","Reverse DNS","PTR"],["089","soa-record","SOA Record","Informasi otoritatif zona","SOA"],["090","dnssec","DNSSEC","Keamanan DNS","DNSSEC"],["091","dns-propagation","DNS Propagation","Penyebaran DNS","propagation"],["092","dns-lookup","DNS Lookup","Lookup DNS","lookup"],["093","dns-checker","DNS Checker","Validasi record","checker"],["094","dns-resolver","DNS Resolver","Uji resolusi","resolver"],["095","dns-cache","DNS Cache","TTL dan cache lookup","cache"],["096","dns-flush","DNS Flush","Cache lokal","flush"],["097","dns-forwarding","DNS Forwarding","Aturan penerusan","forwarding"],["098","dns-failover","DNS Failover","Target cadangan","failover"],["099","dns-monitoring","DNS Monitoring","Pemantauan DNS","monitoring"],["100","dns-configuration","DNS Configuration","Konfigurasi DNS","configuration"]];
const required=['01-module.reic','02-layout.reic','03-theme.reicss','04-components.reicss','05-controller.reicjs','06-validator.reicjs','07-schema.reicdb','08-seed.reicdb','09-route.reicg','10-workflow.reicg'];
const complete=modules.every(([id,slug])=>required.every(file=>fs.existsSync(path.join(root,id+'-'+slug,file))));
if(complete){console.log('Verified existing 25 DNS modules × 10 files; no duplicate generation.');process.exit(0)}
fs.mkdirSync(root,{recursive:true});
for(const [id,slug,title,description,kind] of modules){const dir=path.join(root,id+'-'+slug);fs.mkdirSync(dir,{recursive:true});const schema={id,title,slug,description,kind,tenantScoped:true,remoteMutation:'disabled-until-authorized-provider-adapter'};const files={
'01-module.reic':JSON.stringify({schema:'vendordomain.dns.module.v1',...schema},null,2),
'02-layout.reic':'<workspace title="'+title+'"><form/><records/><audit/></workspace>\\n',
'03-theme.reicss':'.dns-'+id+'{display:grid;gap:12px}\n',
'04-components.reicss':'.dns-'+id+' input,.dns-'+id+' button{min-height:44px}\n',
'05-controller.reicjs':'export const module='+JSON.stringify(schema)+';\\n',
'06-validator.reicjs':'export const validate=x=>Boolean(x&&Object.keys(x).length);\\n',
'07-schema.reicdb':JSON.stringify({table:'dns_'+slug.replace(/-/g,'_'),tenantScoped:true,fields:['id','tenant_id','payload','created_at']},null,2),
'08-seed.reicdb':JSON.stringify({records:[],sample:false},null,2),
'09-route.reicg':'route '+id+' { authorize tenant_member; render '+slug+'; }\\n',
'10-workflow.reicg':'workflow '+slug+' { validate; audit; draft_only; provider_apply_disabled; }\\n'};for(const [file,content] of Object.entries(files))fs.writeFileSync(path.join(dir,file),content)}
console.log('Generated missing DNS module files.');
