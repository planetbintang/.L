import {readFile} from "node:fs/promises";
import {extname,resolve,relative,isAbsolute} from "node:path";
const TYPES=new Set([".reic",".reicss",".reicjs",".reicdb",".reicg"]);
export function parseREICArtifact(path,source) {
 const extension=extname(path).toLowerCase();if(!TYPES.has(extension))throw TypeError("Ekstensi REIC tidak didukung.");
 if(typeof source!=="string")throw TypeError("Konten artefak harus teks.");let data=null;
 if(extension===".reicdb"||extension===".reicg"){data=JSON.parse(source);if(!data||typeof data!=="object"||Array.isArray(data))throw TypeError("Dokumen JSON REIC harus objek.");}
 return Object.freeze({path,extension,kind:extension.slice(1),bytes:new TextEncoder().encode(source).length,data,source:extension===".reicjs"?undefined:source,executable:false});
}
export async function loadREICArtifact(root,path) {
 if(typeof root!=="string"||typeof path!=="string"||isAbsolute(path))throw TypeError("Path harus relatif.");
 const base=resolve(root),target=resolve(base,path),rel=relative(base,target);if(!rel||rel.startsWith("..")||isAbsolute(rel))throw Error("Path keluar dari root.");
 return parseREICArtifact(path,await readFile(target,"utf8"));
}