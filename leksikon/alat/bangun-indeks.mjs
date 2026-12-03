#!/usr/bin/env node
// Membagi berkas JSONL yang berizin menurut huruf pertama dan dua huruf awal.
import fs from "node:fs";
import path from "node:path";
const input=process.argv[2],root=process.argv[3]||"hasil-indeks";
if(!input){console.error("Pakai: node bangun-indeks.mjs data-berizin.jsonl [folder-hasil]");process.exit(2);}
const groups=new Map();
for(const line of fs.readFileSync(input,"utf8").split(/\r?\n/)){if(!line.trim())continue;const e=JSON.parse(line);if(!e.kata||!e.status||!e.sumber||!e.izin)throw Error("Setiap entri wajib memiliki kata, status, sumber, dan izin.");const k=e.kata.normalize("NFC").toLocaleLowerCase("id");const a=Array.from(k);const h1=(a[0]||"_").replace(/[^a-z]/g,"_"),h2=(a.slice(0,2).join("")||"_").replace(/[^a-z]/g,"_");const key=path.join(root,h1,h2+".jsonl");if(!groups.has(key))groups.set(key,[]);groups.get(key).push(JSON.stringify({...e,kata:k,huruf_pertama:h1,dua_huruf_awal:h2}));}
for(const [file,rows] of groups){fs.mkdirSync(path.dirname(file),{recursive:true});fs.writeFileSync(file,rows.join("\n")+"\n","utf8");}
console.log("Kelompok dibuat:",groups.size,"berkas; entri:",[...groups.values()].reduce((n,a)=>n+a.length,0));
