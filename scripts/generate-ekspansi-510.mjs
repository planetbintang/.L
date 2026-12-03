#!/usr/bin/env node
/**
 * PlanetBintang REIC 510-file expansion.
 * 51 system domains x 10 native extensions = 510 new files.
 * Non-destructive: existing files are never overwritten.
 */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";

const root = "aktif/ekspansi-510";
const extensions = ["reic","reicss","reicjs","reicdb","reicg","aeea","ae","ea","ieje","nz"];
const modules = [
  ["reic-core-runtime","Runtime lifecycle, capability discovery, validation and health reporting",["core","runtime"]],
  ["autonomous-engine","Task queue, leases, bounded retries and auditable execution",["runtime","audit-ledger"]],
  ["development-orchestrator","Dependency DAG, execution plans and controlled task dispatch",["autonomous-engine","worker-runtime"]],
  ["rile-irc-core","IRC channels, messages and internal event contracts",["identity","irc-persistence"]],
  ["rile-irc-persistence","Message persistence, indexing and recovery contracts",["storage-core","database"]],
  ["rile-irc-moderation","Mute, ban, report and moderator policy workflows",["identity","access-control"]],
  ["rile-irc-command-router","Allowlisted slash commands and handler dispatch",["irc-core","access-control"]],
  ["rile-irc-presence","Online state, heartbeat and presence expiry",["irc-core","scheduler"]],
  ["rile-irc-rate-limiter","Per-user and per-channel burst and spam controls",["api-gateway","audit-ledger"]],
  ["rile-irc-transport-gateway","Authenticated transport adapter contracts",["identity","irc-core"]],
  ["rilemanager-storage-core","Storage adapter, quota and persistence boundaries",["filesystem","integrity-engine"]],
  ["rilemanager-file-index","Path index, metadata, checksum and safe lookup",["storage-core","integrity-engine"]],
  ["rilemanager-asset-registry","Image, animation and media asset metadata registry",["file-index","version-store"]],
  ["rilemanager-version-store","Immutable version metadata and restore manifests",["storage-core","audit-ledger"]],
  ["reic-identity","Account identity, authentication and session lifecycle",["access-control","secrets-boundary"]],
  ["reic-access-control","Role, permission and least-privilege policy evaluation",["identity","audit-ledger"]],
  ["reic-secrets-boundary","Secret references and redacted configuration handling",["identity","api-gateway"]],
  ["reic-audit-ledger","Append-only event schema and actor attribution",["identity","integrity-engine"]],
  ["reic-integrity-engine","Hash manifests, checksums and consistency verification",["storage-core","audit-ledger"]],
  ["reic-recovery-manager","Last-known-good recovery plans and safe restoration",["version-store","audit-ledger"]],
  ["reic-worker-runtime","Isolated allowlisted worker lifecycle and result handling",["autonomous-engine","access-control"]],
  ["reic-job-scheduler","Schedules, priorities, quotas and bounded retries",["worker-runtime","audit-ledger"]],
  ["reic-build-pipeline","Deterministic build inputs, outputs and artifact metadata",["integrity-engine","test-orchestrator"]],
  ["reic-test-orchestrator","Unit, integration, regression and acceptance test routing",["build-pipeline","audit-ledger"]],
  ["reic-patch-manager","Reviewed patch application, validation and rollback",["integrity-engine","recovery-manager"]],
  ["github-repository-bridge","Permission-scoped repository read and write adapter",["identity","secrets-boundary"]],
  ["github-pages-publisher","Build verification and Pages publication status contract",["build-pipeline","workflow-center"]],
  ["workflow-center","Cross-subsystem workflow state, run history and gates",["job-scheduler","audit-ledger"]],
  ["planetbintang-main-navigation","Main navigation registry, route metadata and access rules",["component-registry","identity"]],
  ["rile-irc-main-ui","IRC panel UI state, message rendering and command affordances",["irc-core","design-tokens"]],
  ["vmdesktopreic-shell","Desktop shell, app lifecycle and workspace boundaries",["window-manager","component-registry"]],
  ["reic-window-manager","Window focus, stacking, modal bounds and lifecycle",["desktop-shell","design-tokens"]],
  ["reic-component-registry","Reusable component registration and contract validation",["core-runtime","design-tokens"]],
  ["reic-design-tokens","Theme, color, typography, spacing and state tokens",["component-registry","desktop-shell"]],
  ["galeri-media","Media catalog, metadata and collection navigation",["asset-registry","search-engine"]],
  ["media-metadata-service","Dimensions, format, checksum and media category metadata",["asset-registry","integrity-engine"]],
  ["reic-search-engine","Internal indexing, query validation and result normalization",["file-index","audit-ledger"]],
  ["reic-notification-center","System notifications, delivery state and user preferences",["identity","event-bus"]],
  ["reic-settings-service","Validated configuration, defaults and change history",["identity","audit-ledger"]],
  ["reic-localization","Language catalogs and locale-aware formatting",["settings-service","component-registry"]],
  ["vendordomain-core","Domain, DNS and SSL lifecycle contracts",["api-gateway","identity"]],
  ["domain-billing","Price records, invoice states and official payment adapter boundary",["vendordomain-core","audit-ledger"]],
  ["api-gateway","Request routing, authentication hooks and rate-limit contracts",["identity","access-control"]],
  ["integration-adapter-hub","External provider adapter registry and health contracts",["api-gateway","secrets-boundary"]],
  ["reic-observability","Structured logs, metrics and trace correlation",["audit-ledger","health-monitor"]],
  ["reic-health-monitor","Dependency readiness and liveness probes",["observability","integration-adapters"]],
  ["reic-backup-service","Backup manifests, retention metadata and verification",["storage-core","integrity-engine"]],
  ["reic-migration-manager","Versioned schema migrations with rollback boundaries",["database","recovery-manager"]],
  ["reic-security-test-suite","Authorization, input validation and dependency security tests",["access-control","test-orchestrator"]],
  ["planetbintang-release-governance","Release gates, approvals and production verification",["workflow-center","pages-publisher"]],
  ["universal-system-control-center","Unified status, module registry and controlled system actions",["release-governance","observability"]]
];

const formulaLines = (seed) => {
  const out = [];
  for (let i=0;i<51;i++) {
    const a = ((seed*37 + i*13) & 255).toString(2).padStart(8,"0");
    const b = ((seed*19 + i*29 + 7) & 255).toString(2).padStart(8,"0");
    const and = (parseInt(a,2) & parseInt(b,2)).toString(2).padStart(8,"0");
    const xor = (parseInt(a,2) ^ parseInt(b,2)).toString(2).padStart(8,"0");
    const notA = ((~parseInt(a,2)) & 255).toString(2).padStart(8,"0");
    const implication = ((~parseInt(a,2) | parseInt(b,2)) & 255).toString(2).padStart(8,"0");
    out.push("F"+String(i+1).padStart(2,"0")+" | A="+a+" | B="+b+" | A∧B="+and+" | A⊕B="+xor+" | ¬A="+notA+" | A→B="+implication);
  }
  return out.join("\n");
};

function build(ext, module, index) {
  const [name, purpose, dependencies] = module;
  const id = "PB-EXP-"+String(index).padStart(3,"0");
  const meta = {id,name,version:"1.0.0",status:"scaffolded",purpose,dependencies,branch:"io",preserveExisting:true,destructiveOperations:false,backendIntegration:"adapter-required"};
  if (ext==="reic") return "REIC/1\n"+JSON.stringify({...meta,entry:"initialize",lifecycle:["validate","initialize","health","shutdown"],api:{validate:"validate(input)",health:"health(state)",initialize:"initialize(adapter)",shutdown:"shutdown(context)"},safety:{idempotent:true,leastPrivilege:true,auditRequired:true}},null,2)+"\n";
  if (ext==="reicss") return "/* "+id+" · "+name+" · screen */\n.pb-"+name+"{display:grid;grid-template-columns:minmax(0,1fr);gap:12px;min-width:0;padding:16px;color:var(--pb-text,#f4f8ff);background:var(--pb-surface,#071321);border:1px solid var(--pb-blue,#0981D1)}\n.pb-"+name+" [data-state=error]{border-color:var(--pb-danger,#c44)}\n@media(prefers-reduced-motion:reduce){.pb-"+name+" *{animation:none!important;transition:none!important}}\n";
  if (ext==="reicjs") return "/* "+id+" · "+name+" · validated adapter controller */\nexport const config = Object.freeze("+JSON.stringify(meta)+");\nexport function validate(input){if(!input||typeof input!==\"object\"||Array.isArray(input))throw new TypeError(config.name+\": object input required\");return input}\nexport function health(state={}){return {module:config.name,ok:true,dependencies:config.dependencies,state,checkedAt:new Date().toISOString()}}\nexport async function initialize(adapter={}){if(typeof adapter.onStart===\"function\")await adapter.onStart({module:config.name});return {config,adapter,startedAt:Date.now(),active:true}}\nexport async function shutdown(context){if(context?.adapter&&typeof context.adapter.onStop===\"function\")await context.adapter.onStop({module:config.name});return {module:config.name,stopped:true}}\nexport function createService(adapter={}){return {async read(key){if(typeof adapter.read!==\"function\")throw new Error(\"read adapter unavailable\");return adapter.read(key)},async write(key,value){if(typeof adapter.write!==\"function\")throw new Error(\"write adapter unavailable\");return adapter.write(key,value)}}}\n";
  if (ext==="reicdb") return "REICDB/1\nTABLE "+name.replaceAll("-","_")+"\nPRIMARY_KEY id\nFIELDS id:string NOT_NULL, tenant_id:string, status:string DEFAULT scaffolded, version:string NOT_NULL, payload:json, created_at:timestamp, updated_at:timestamp\nINDEX tenant_id,status\nCONSTRAINT tenant_isolation REQUIRED\nMIGRATION "+id+" PRESERVE_EXISTING_DATA\nSEED_POLICY metadata_only_no_fake_accounts\n";
  if (ext==="reicg") return "# "+id+" · "+name+"\nkind: module-contract-and-binary-formula\npurpose: "+purpose+"\ndependencies: "+dependencies.join(", ")+"\nstatus: scaffolded_adapter_required\nacceptance:\n  - validate input and permissions\n  - test successful and failed adapter paths\n  - emit an auditable state transition\n  - preserve existing records during migration\n  - expose readiness without claiming unavailable integrations\nrollback: last-known-good; never delete user data\n\n## 51 binary formula rows\n"+formulaLines(index)+"\n";
  if (ext==="aeea") return ".AEEA/1\n"+JSON.stringify({...meta,layer:{kind:"composite",layers:[1,2],order:[1,2],composition:"overlay",sourceFiles:[String(index).padStart(3,"0")+".ae",String(index).padStart(3,"0")+".ea"],preserveBoth:true}},null,2)+"\n";
  if (ext==="ae") return ".AE/1\n"+JSON.stringify({...meta,layer:{kind:"spatial-anchor",region:"upper-left",origin:{x:0,y:0},anchor:"top-left",layer:1}},null,2)+"\n";
  if (ext==="ea") return ".EA/1\n"+JSON.stringify({...meta,layer:{kind:"spatial-anchor",region:"lower-right",origin:{x:1,y:1},anchor:"bottom-right",layer:2}},null,2)+"\n";
  if (ext==="ieje") return ".IEJE/1\n"+JSON.stringify({...meta,layer:{kind:"switchable",sequence:[2,1],defaultLayer:2,alternateLayer:1,switchable:true,restorePrevious:true}},null,2)+"\n";
  return ".NZ/1\n"+JSON.stringify({...meta,coordinate:{kind:"virtual-latitude-axis",axis:"NZ",unit:"normalized",value:Number((index/50).toFixed(6)),range:{min:0,max:1},latitudeDegrees:null,physicalLocation:false}},null,2)+"\n";
}

let created=0,updated=0,unchanged=0,protectedExisting=0;
for(let i=0;i<modules.length;i++){
  const module=modules[i];
  for(const ext of extensions){
    const path=join(root,module[0],String(i+1).padStart(3,"0")+"."+ext);
    await mkdir(dirname(path),{recursive:true});
    let current=null;
    try{current=await readFile(path,"utf8")}catch(error){if(error.code!=="ENOENT")throw error}
    const fileOrdinal=i*extensions.length+extensions.indexOf(ext)+1;
    const expectedId="PB-"+String(fileOrdinal).padStart(3,"0");
    const generatedByPreviousBatch=current!==null&&(current.includes(expectedId)||current.includes("PB-EXP-"+String(i+1).padStart(3,"0")));
    if(current!==null&&!generatedByPreviousBatch){protectedExisting++;continue}
    const next=build(ext,module,i+1);
    if(current===next){unchanged++;continue}
    await writeFile(path,next,"utf8");
    if(current===null)created++;else updated++;
  }
}
if(modules.length!==51||extensions.length!==10||created+updated+unchanged+protectedExisting!==510)throw new Error("510-file matrix validation failed");
console.log(JSON.stringify({target:510,created,updated,unchanged,protectedExisting,modules:modules.length,extensions:extensions.length,formulaRowsPerGuide:51,root}));
