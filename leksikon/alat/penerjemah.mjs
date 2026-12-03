#!/usr/bin/env node
// Penerjemah sumber .bindo ke JavaScript. Token di dalam teks, komentar, dan nama tetap aman.
import fs from "node:fs";
const p=process.argv[2], out=process.argv[3] || p?.replace(/\.bindo$/i,".js");
if(!p || !out){console.error("Pakai: node penerjemah.mjs berkas.bindo hasil.js");process.exit(2);}
const kamus=JSON.parse(fs.readFileSync(new URL("../bahasa/kamus-perintah.json",import.meta.url),"utf8")).perintah;
const src=fs.readFileSync(p,"utf8");
let hasil="",i=0,mode="kode";
while(i<src.length){
 const c=src[i],n=src[i+1];
 if(mode==="kode" && (c==="'"||c==='"'||c==="\u0060")){mode=c;hasil+=c;i++;continue;}
 if(mode!=="kode"){hasil+=c;if(c==="\\"&&i+1<src.length){hasil+=src[i+1];i+=2;continue;}if(c===mode)mode="kode";i++;continue;}
 if(c==="/"&&n==="/"){const j=src.indexOf("\n",i);if(j<0){hasil+=src.slice(i);break;}hasil+=src.slice(i,j);i=j;continue;}
 if(c==="/"&&n==="*"){const j=src.indexOf("*/",i+2);if(j<0)throw Error("Komentar belum ditutup");hasil+=src.slice(i,j+2);i=j+2;continue;}
 if(/[\p{L}_$]/u.test(c)){let j=i+1;while(j<src.length&&/[\p{L}\p{N}_$]/u.test(src[j]))j++;const w=src.slice(i,j);hasil+=Object.hasOwn(kamus,w)?kamus[w]:w;i=j;continue;}
 hasil+=c;i++;
}
fs.writeFileSync(out,hasil,"utf8");
console.log("Hasil terjemahan tersimpan:",out);
