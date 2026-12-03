#!/usr/bin/env node
// Pengindeks JSONL secara bertahap; membagi kata menurut huruf pertama dan dua huruf awal.
import fs from "node:fs";
import path from "node:path";
import readline from "node:readline";
import { once } from "node:events";
const input=process.argv[2],root=path.resolve(process.argv[3]||"hasil-indeks");
if(!input){console.error("Pakai: node bangun-indeks.mjs data-berizin.jsonl [folder-hasil]");process.exit(2);}
const aliran=fs.createReadStream(input,{encoding:"utf8"});
const baris=readline.createInterface({input:aliran,crlfDelay:Infinity});
const penulis=new Map();let jumlah=0;
try{
 for await(const line of baris){
  if(!line.trim())continue;
  const e=JSON.parse(line);
  if(!e.kata||!e.status||!e.sumber||!e.izin)throw Error("Setiap entri wajib memiliki kata, status, sumber, dan izin.");
  const kata=e.kata.normalize("NFC").toLocaleLowerCase("id");
  const huruf=Array.from(kata);
  const pertama=(huruf[0]||"_").replace(/[^a-z]/g,"_");
  const dua=(huruf.slice(0,2).join("")||"_").replace(/[^a-z]/g,"_");
  const file=path.join(root,pertama,dua+".jsonl");
  fs.mkdirSync(path.dirname(file),{recursive:true});
  let out=penulis.get(file);
  if(!out){out=fs.createWriteStream(file,{flags:"a",encoding:"utf8"});penulis.set(file,out);}
  if(!out.write(JSON.stringify({...e,kata,huruf_pertama:pertama,dua_huruf_awal:dua})+"\n"))await once(out,"drain");
  jumlah++;
 }
 await Promise.all([...penulis.values()].map(s=>new Promise((ok,no)=>{s.end(ok);s.on("error",no)})));
 console.log("Indeks selesai:",jumlah,"entri dalam",penulis.size,"kelompok dua huruf.");
}catch(e){for(const s of penulis.values())s.destroy();throw e;}
