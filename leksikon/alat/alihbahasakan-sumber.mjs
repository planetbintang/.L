#!/usr/bin/env node
// Menghasilkan salinan sumber .bindo dari JavaScript. Berkas asal tidak disentuh.
import fs from "node:fs";
import path from "node:path";
const asal=path.resolve(process.argv[2]||".");
const terapkan=process.argv.includes("--terapkan");
const daftar=JSON.parse(fs.readFileSync(new URL("../bahasa/kamus-perintah.json",import.meta.url),"utf8")).perintah;
const balik=Object.fromEntries(Object.entries(daftar).map(([id,en])=>[en,id]));
const abaikan=new Set([".git","node_modules",".next","dist","build",".venv","vendor"]);
const ekstensi=new Set([".js",".mjs",".cjs"]);
function ubah(teks){let hasil="",i=0,mode="kode";while(i<teks.length){const c=teks[i],n=teks[i+1];if(mode==="kode"&&(c==="'"||c==='"'||c==="\u0060")){mode=c;hasil+=c;i++;continue;}if(mode!=="kode"){hasil+=c;if(c==="\\"&&i+1<teks.length){hasil+=teks[i+1];i+=2;continue;}if(c===mode)mode="kode";i++;continue;}if(c==="/"&&n==="/"){const j=teks.indexOf("\n",i);if(j<0){hasil+=teks.slice(i);break;}hasil+=teks.slice(i,j);i=j;continue;}if(c==="/"&&n==="*"){const j=teks.indexOf("*/",i+2);if(j<0)throw Error("Komentar belum ditutup");hasil+=teks.slice(i,j+2);i=j+2;continue;}if(/[\p{L}_$]/u.test(c)){let j=i+1;while(j<teks.length&&/[\p{L}\p{N}_$]/u.test(teks[j]))j++;const kata=teks.slice(i,j);hasil+=balik[kata]||kata;i=j;continue;}hasil+=c;i++;}return hasil;}
function jalan(dir){for(const ent of fs.readdirSync(dir,{withFileTypes:true})){if(abaikan.has(ent.name))continue;const file=path.join(dir,ent.name);if(ent.isDirectory()){jalan(file);continue;}if(!ekstensi.has(path.extname(ent.name)))continue;const tujuan=file.replace(/\.(?:mjs|cjs|js)$/i,".bindo");if(fs.existsSync(tujuan))continue;const teks=ubah(fs.readFileSync(file,"utf8"));console.log((terapkan?"BUAT ":"SIMULASI ")+path.relative(asal,tujuan));if(terapkan)fs.writeFileSync(tujuan,teks,"utf8");}}
jalan(asal);if(!terapkan)console.log("\nBelum ada berkas dibuat. Jalankan dengan --terapkan setelah memeriksa hasil simulasi.");else console.log("\nSalinan .bindo selesai dibuat; sumber asli tetap dipertahankan.");
