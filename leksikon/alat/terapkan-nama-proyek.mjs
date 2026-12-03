#!/usr/bin/env node
// Pemetaan nama proyek berbahasa Indonesia. Jalankan dari salinan proyek; default hanya simulasi.
import fs from "node:fs";
import path from "node:path";
const akar=path.resolve(process.argv[2]||".");
const terapkan=process.argv.includes("--terapkan");
const peta=JSON.parse(fs.readFileSync(new URL("./peta-nama.json",import.meta.url),"utf8"));
const pasangan={...peta.direktori,...peta.berkas};
const abaikan=new Set([".git","node_modules",".next","dist","build",".venv"]);
function kumpul(dir,hasil=[]){for(const d of fs.readdirSync(dir,{withFileTypes:true})){if(abaikan.has(d.name))continue;const asal=path.join(dir,d.name);if(d.isDirectory())kumpul(asal,hasil);const nama=pasangan[d.name];if(nama)hasil.push({asal,tujuan:path.join(dir,nama),jenis:d.isDirectory()?"folder":"berkas"});}return hasil;}
const daftar=kumpul(akar).sort((a,b)=>b.asal.length-a.asal.length);
for(const x of daftar){console.log((terapkan?"RENCANA TERAP":"SIMULASI")+" ["+x.jenis+"] "+path.relative(akar,x.asal)+" -> "+path.relative(akar,x.tujuan));if(terapkan){if(fs.existsSync(x.tujuan))throw Error("Benturan nama: "+x.tujuan);fs.renameSync(x.asal,x.tujuan);}}
if(!terapkan)console.log("\nTidak ada berkas diubah. Tambahkan --terapkan untuk menjalankan pemetaan setelah meninjau daftar.");
else console.log("\nPemetaan nama selesai. Periksa kembali semua rujukan impor, tautan, dan alur kerja.");
