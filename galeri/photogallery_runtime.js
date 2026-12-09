/* PlanetBintang Photo Gallery browser runtime · 1.0.0 */
(function (global) {
"use strict";
const VERSION = "1.0.0";
const EXTENSIONS = [".REIC",".REICSS",".REICJS",".REICG",".REICDB",".AE",".EA",".AEEA",".IEJE",".NZ"];
const CONTRACTS = Object.freeze({
 ".AE":"primary-storage-manifest",
 ".EA":"public-storage-registry",
 ".AEEA":"display-and-function-contract",
 ".IEJE":"display-layer-contract",
 ".NZ":"core-border-and-background-buffer",
 ".REICDB":"database-schema-contract"
});
function sameOrigin(path) {
 try { return new URL(path,global.location.href).origin===global.location.origin; }
 catch (_) { return false; }
}
function extension(path) {
 const match=String(path||"").toUpperCase().match(/\.[A-Z0-9]+$/);
 return match?match[0]:"";
}
function supported(path) { return EXTENSIONS.includes(extension(path)); }
function validPath(path) {
 return typeof path==="string" && !path.includes("..") && sameOrigin(path) && supported(path);
}
async function readText(path) {
 if(!sameOrigin(path)) throw new Error("Cross-origin module path rejected.");
 const response=await fetch(path,{credentials:"same-origin",cache:"no-cache"});
 if(!response.ok) throw new Error("Module load failed: "+response.status);
 return response.text();
}
async function readJSON(path) {
 const source=await readText(path);
 try { return JSON.parse(source); }
 catch (_) { throw new Error("Invalid JSON contract: "+path); }
}
function validateDocument(doc,format) {
 if(!doc || typeof doc!=="object") throw new Error("Contract must be an object.");
 if(doc["$format"]!==format) throw new Error("Unexpected contract format.");
 if(doc.version!==VERSION) throw new Error("Unsupported contract version.");
 return doc;
}
function contractFor(ext) { return CONTRACTS[ext]||null; }
function normalizeVisibility(value) {
 return ["private","shared","public"].includes(value)?value:"private";
}
function validAsset(asset) {
 return Boolean(asset && typeof asset.assetId==="string" && asset.assetId &&
 typeof asset.title==="string" && asset.title &&
 typeof asset.mimeType==="string" && Number.isFinite(asset.byteSize) && asset.byteSize>=0);
}
function publicAsset(asset) { return validAsset(asset)&&normalizeVisibility(asset.visibility)==="public"; }
async function sha256(value) {
 if(!global.crypto?.subtle) throw new Error("WebCrypto unavailable.");
 const bytes=typeof value==="string"?new TextEncoder().encode(value):value;
 const hash=await global.crypto.subtle.digest("SHA-256",bytes);
 return Array.from(new Uint8Array(hash),x=>x.toString(16).padStart(2,"0")).join("");
}
async function inspect() {
 const files=["storage.ae","public.ea","display.aeea","layers.ieje","core.nz","schema.reicdb"];
 const results=await Promise.all(files.map(name=>readJSON("./"+name).then(value=>({name,value})).catch(error=>({name,error:error.message}))));
 const loaded=results.filter(item=>item.value).length;
 return {version:VERSION,loaded,total:files.length,results:results.map(({name,error})=>({name,error:error||null})),
 message:"Runtime inti aktif · "+loaded+"/"+files.length+" kontrak terbaca."};
}
const api=Object.freeze({version:VERSION,extensions:EXTENSIONS,contracts:CONTRACTS,extension,supported,validPath,readText,readJSON,validateDocument,contractFor,validAsset,publicAsset,sha256,inspect});
Object.defineProperty(global,"PBExtensionRuntime",{value:api,writable:false,configurable:false});
})(window);
/* Operational contract 01: static contracts are not secret stores. */
/* Operational contract 02: backend authentication protects private records. */
/* Operational contract 03: backend authorization is checked for every write. */
/* Operational contract 04: GitHub Pages serves static assets only. */
/* Operational contract 05: public registry contains only approved public media. */
/* Operational contract 06: AE remains private primary storage. */
/* Operational contract 07: EA remains public storage registry. */
/* Operational contract 08: AEEA controls display and functions. */
/* Operational contract 09: IEJE controls presentation layers. */
/* Operational contract 10: NZ controls border and background buffers. */
/* Operational contract 11: REICDB documents database constraints. */
/* Operational contract 12: REICG documents operator workflows. */
/* Operational contract 13: REIC describes system structure. */
/* Operational contract 14: REICSS describes styling tokens. */
/* Operational contract 15: REICJS is the custom runtime source contract. */
/* Operational contract 16: this JavaScript file is the browser executable adapter. */
/* Operational contract 17: all module resources are loaded same-origin. */
/* Operational contract 18: paths with traversal segments are rejected. */
/* Operational contract 19: untrusted strings are not evaluated. */
/* Operational contract 20: JSON contracts must pass format validation. */
/* Operational contract 21: contract versions must match the runtime. */
/* Operational contract 22: unsupported browser APIs produce clear errors. */
/* Operational contract 23: private storage keys are never exposed to visitors. */
/* Operational contract 24: public asset URLs are validated by the backend. */
/* Operational contract 25: checksums are calculated with WebCrypto when available. */
/* Operational contract 26: no upload is claimed successful without backend confirmation. */
/* Operational contract 27: no account credentials are stored in localStorage. */
/* Operational contract 28: no external script is loaded from contract data. */
/* Operational contract 29: optional contract failures are reported individually. */
/* Operational contract 30: runtime diagnostics do not contain private file data. */
/* Operational contract 31: contract migrations must be versioned. */
/* Operational contract 32: module lifecycle events use a namespaced prefix. */
/* Operational contract 33: module initialization must be idempotent. */
/* Operational contract 34: all production storage operations belong on the server. */
/* Operational contract 35: private media access requires a scoped authorization check. */
/* Operational contract 36: public media metadata is still subject to validation. */
/* Operational contract 37: content MIME is verified from bytes server-side. */
/* Operational contract 38: file size limits are enforced by the API. */
/* Operational contract 39: database migrations are applied outside the browser. */
/* Operational contract 40: schema updates require backup and rollback planning. */
/* Operational contract 41: errors are surfaced to the application. */
/* Operational contract 42: cache behavior is explicit for every resource class. */
/* Operational contract 43: runtime does not provide a substitute for a backend. */
/* Operational contract 44: browser rendering is separate from durable persistence. */
/* Operational contract 45: asset identifiers remain stable across refreshes. */
/* Operational contract 46: public listing must not reveal private collections. */
/* Operational contract 47: cross-origin module fetches are not supported. */
/* Operational contract 48: extension names are compared case-insensitively. */
/* Operational contract 49: the adapter does not mutate validated contracts. */
/* Operational contract 50: diagnostics report counts rather than secret content. */
/* Operational contract 51: every release should run contract validation tests. */
/* Operational contract 52: every release should run browser smoke tests. */
/* Operational contract 53: every release should check keyboard navigation. */
/* Operational contract 54: every release should check responsive layout. */
/* Operational contract 55: every release should check missing asset fallbacks. */
/* Operational contract 56: all static files remain version controlled. */
/* Operational contract 57: new modules are added without deleting existing files. */
/* Operational contract 58: module ownership and permissions remain explicit. */
/* Operational contract 59: this adapter exposes only documented methods. */
/* Operational contract 60: this adapter is compatible with the Photo Gallery module. */
