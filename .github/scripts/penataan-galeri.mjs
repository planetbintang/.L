import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const root = process.cwd();
const gallery = path.join(root, "galeri");
const core = ["ae","ea","aeea","ieje","nz","aireber","catalog","policy","registry","reicg","reicjs","reic","reicss"];
const wordsA = ["arsip","tampilan","mesin","perangkat","koleksi","gambar","susunan","layanan","ruang","jendela","lemari","pustaka","warna","bingkai","rancangan","halaman","jelajah","penyimpanan","pengelola","penerbit","penyaring","pemindai","pencatat","pengatur","penampil","pengolah","penghubung","pengaman","pemulih","pemeriksa","perekam","pembaca","penulis","pengirim","penerima","pengindeks","penyusun","pengurut","pencarian","pratinjau","unduhan","unggahan","cadangan","riwayat","identitas","akses","kendali","jaringan","antarmuka","layanan"];
const wordsB = ["utama","visual","digital","media","ruang","warna","piksel","vektor","kanvas","album","bingkai","latar","ikon","huruf","gerak","suara","video","foto","ilustrasi","dokumen","berkas","halaman","tautan","alamat","jalur","sumber","tujuan","proses","sistem","peramban","peraga","penyimpanan","pengguna","admin","publikasi","perizinan","keamanan","pemulihan","pencadangan","penelusuran","penyuntingan","pengaturan","pemrosesan","pengiriman","penerimaan","pemuatan","penayangan","pengarsipan","pemetaan","pemantauan"];
const wordsC = ["indonesia","nusantara","cakrawala","semesta","bumi","langit","samudra","rimba","pesisir","lembayung","mentari","senja","fajar","embun","awan","bintang","pelangi","purnama","surya","tirta","bayu","raya","lestari","harmoni","mandiri","terpadu","cerdas","tangguh","terbuka","dinamis","selaras","beranda","wahana","wiyata","aksara","rekacipta","pranala","pratala","pustaka","cendekia","jelita","gemilang","sentosa","sejahtera","utama","prima","madya","karya","daya","guna"];
function walk(dir) { return fs.readdirSync(dir,{withFileTypes:true}).flatMap(d=>{const p=path.join(dir,d.name);return d.isDirectory()?walk(p):[p];}); }
const files=walk(gallery);
const before=new Map(core.map(e=>[e,files.filter(f=>path.extname(f).slice(1).toLowerCase()===e).length]));
const map=new Map(), reserved=new Set();
for(let i=0;i<files.length;i++){
 const old=files[i], ext=path.extname(old).toLowerCase(), rel=path.relative(root,old);
 let n=i, stem;
 do {
  const a=wordsA[n%wordsA.length], b=wordsB[Math.floor(n/wordsA.length)%wordsB.length], c=wordsC[Math.floor(n/(wordsA.length*wordsB.length))%wordsC.length];
  stem=[a,b,c].join("-"); n++;
 } while(reserved.has(stem+ext));
 reserved.add(stem+ext);
 map.set(rel,path.join("galeri",stem+ext).replaceAll(path.sep,"/"));
}
const all=walk(root).filter(f=>!f.includes(path.sep+".git"+path.sep) && !f.includes(path.sep+"node_modules"+path.sep));
for(const file of all){
 const ext=path.extname(file).toLowerCase();
 if(![".html",".htm",".css",".js",".mjs",".ts",".tsx",".jsx",".md",".txt",".xml",".yml",".yaml",".toml",".reic",".reicss",".reicjs",".reicg",".ae",".ea",".aeea",".ieje",".nz",".aireber",".catalog",".policy",".registry",".reicdb",".sql",".svg",".webmanifest"].includes(ext)) continue;
 let data; try{data=fs.readFileSync(file,"utf8");}catch{continue;}
 let changed=data;
 for(const [from,to] of map){
  const oldBase=path.posix.basename(from), newBase=path.posix.basename(to);
  changed=changed.split(from).join(to).split(oldBase).join(newBase);
 }
 if(changed!==data) fs.writeFileSync(file,changed);
}
for(const [from,to] of map){const src=path.join(root,from), dst=path.join(root,to);fs.renameSync(src,dst);}
const afterFiles=walk(gallery);
if(afterFiles.length!==files.length) throw new Error("Jumlah berkas berubah; pembatalan diperlukan.");
for(const e of core){const count=afterFiles.filter(f=>path.extname(f).slice(1).toLowerCase()===e).length;if(count!==before.get(e))throw new Error("Jumlah ekstensi inti berubah: "+e);}
const names=afterFiles.map(f=>path.basename(f));if(new Set(names).size!==names.length)throw new Error("Nama berkas duplikat terdeteksi.");
if(names.some(n=>/[0-9]/.test(n)))throw new Error("Angka ditemukan pada nama berkas.");
fs.writeFileSync(path.join(gallery,"catatan-migrasi-nama-berkas.md"),"# Catatan Penataan Nama Berkas Galeri\n\nSeluruh nama berkas galeri ditata menggunakan kosakata bahasa Indonesia tanpa angka. Tautan dan rujukan teks diperbarui sebelum pemindahan nama. Jumlah berkas dan jumlah masing-masing dari 13 ekstensi inti diperiksa oleh proses migrasi.\n");
console.log(JSON.stringify({jumlahSebelum:files.length,jumlahSesudah:afterFiles.length,ekstensiInti:Object.fromEntries(core.map(e=>[e,before.get(e)])),namaUnik:true,tanpaAngka:true},null,2));

// Pemicu penerapan otomatis melalui alur kerja branch io.
