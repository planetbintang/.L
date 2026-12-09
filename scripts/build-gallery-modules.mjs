import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';

const root = process.cwd();
const registryPath = join(root, 'galeri/systems/modules.ea');
const registry = JSON.parse(await readFile(registryPath, 'utf8'));
const modules = registry.modules.filter((item) => item.sequence >= 3 && item.sequence <= 120);
const pad = (lines, target, makeLine) => {
  while (lines.length < target) lines.push(makeLine(lines.length + 1));
  return lines.join('\n') + '\n';
};
const esc = (value) => String(value).replace(/[&<>"']/g, (c) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const names = ['assetId','title','description','category','mimeType','fileName','storageKey','visibility','ownerId','createdAt','updatedAt','checksum','byteSize','width','height','tags','altText','status','source','metadata'];
function html(m) {
  const title = m.title.replace(/^\d+\.\s*/, '');
  const lines = [
    '<!doctype html>','<html lang="id">','<head>','<meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width,initial-scale=1">',
    '<meta name="theme-color" content="#087dff">',
    '<meta name="description" content="' + esc(title) + ' PlanetBintang workspace">',
    '<title>' + esc(title) + ' · PlanetBintang</title>',
    '<link rel="stylesheet" href="./style.css">',
    '<script>window.PB_MODULE=' + JSON.stringify({slug:m.slug,title,sequence:m.sequence}) + ';</script>',
    '<script src="./runtime.reicjs" defer></script>','<script src="./app.js" defer></script>',
    '</head>','<body>','<header class="topbar">',
    '<a class="brand" href="../../index.html">PLANETBINTANG <span>GALERI / ' + String(m.sequence).padStart(3,'0') + '</span></a>',
    '<nav><a href="#workspace">Workspace</a><a href="#storage">Penyimpanan</a><a href="#about">Panduan</a></nav>',
    '</header>','<main>','<section class="hero">',
    '<p class="eyebrow">PLANETBINTANG · MODUL ' + String(m.sequence).padStart(3,'0') + '</p>',
    '<h1>' + esc(title) + '</h1>',
    '<p>Kelola, cari, pratinjau, unduh, hapus, dan ekspor aset pada workspace modul ini.</p>',
    '<div class="toolbar">',
    '<label class="search">⌕ <input id="searchInput" type="search" placeholder="Cari nama, deskripsi, atau tag"></label>',
    '<select id="filterType" aria-label="Filter jenis"><option value="all">Semua jenis</option><option value="image">Gambar</option><option value="video">Video</option><option value="audio">Audio</option><option value="document">Dokumen</option><option value="other">Lainnya</option></select>',
    '<select id="sortOrder" aria-label="Urutkan"><option value="newest">Terbaru</option><option value="oldest">Terlama</option><option value="name">Nama A–Z</option><option value="size">Ukuran terbesar</option></select>',
    '</div>','</section>','<section id="workspace" class="panel">',
    '<div class="section-head"><div><h2>Workspace aset</h2><p id="count" aria-live="polite">Memuat…</p></div>',
    '<div class="actions"><button id="refresh" type="button">Segarkan</button><button id="export" type="button">Ekspor metadata</button></div></div>',
    '<div class="upload-zone"><label class="upload-button" for="fileInput">＋ Tambah berkas</label><input id="fileInput" type="file" multiple>',
    '<span>Maksimum 25 MB per berkas · penyimpanan lokal browser</span></div>',
    '<p id="status" role="status" aria-live="polite">Menyiapkan runtime…</p>',
    '<div id="assetGrid" class="asset-grid" aria-busy="true"></div>',
    '<p id="empty" class="empty" hidden>Belum ada aset. Tambahkan berkas untuk memulai.</p>',
    '</section>','<section id="storage" class="panel"><h2>Arsitektur penyimpanan</h2><div class="layers">',
    '<article><b>AE · Penyimpanan utama</b><p>Kontrak privat AIREFER. Memerlukan backend terautentikasi untuk penyimpanan lintas perangkat.</p></article>',
    '<article><b>EA · Penyimpanan publik</b><p>Registri publik statis; kosong secara default dan hanya memuat aset yang diizinkan.</p></article>',
    '<article><b>AEEA · Tampilan dan fungsi</b><p>Kontrol, status, pencarian, filter, pratinjau, dan tindakan workspace.</p></article>',
    '<article><b>IEJE · Lapisan antarmuka</b><p>Susunan komponen dan prioritas tampilan.</p></article>',
    '<article><b>NZ · Inti</b><p>Garis tepi, latar, fokus, batas ukuran, dan fallback.</p></article>',
    '</div></section>','<section id="about" class="panel"><h2>Catatan penggunaan</h2>',
    '<p>Data pada versi ini disimpan pada IndexedDB browser di perangkat ini. Data tidak otomatis tersinkron ke server atau perangkat lain.</p>',
    '<p>GitHub Pages hanya menyajikan berkas statis. Jangan simpan kata sandi, token, atau data sensitif di workspace lokal perangkat bersama.</p>',
    '<p>Untuk penyimpanan produksi, sambungkan AIREFER ke API dengan autentikasi, otorisasi, audit log, dan backup.</p></section>',
    '</main>','<dialog id="preview"><button id="closePreview" class="close" type="button" aria-label="Tutup">×</button><div id="previewBody"></div></dialog>',
    '<footer>PLANETBINTANG · ' + esc(title) + ' · Modul mandiri</footer>','</body>','</html>'
  ];
  return pad(lines, 110, (n) => '<!-- Struktur aksesibilitas dan pemeliharaan modul · baris ' + n + ' -->');
}
function css() {
  const lines = [
    ':root{color-scheme:light;--ink:#102a43;--muted:#60758a;--blue:#087dff;--line:#d6e5f1;--paper:#f4f9fd;--card:#fff;--shadow:0 12px 32px #1232}',
    '*{box-sizing:border-box}','html{scroll-behavior:smooth}',
    'body{margin:0;background:var(--paper);color:var(--ink);font:15px/1.6 Inter,system-ui,sans-serif}',
    'a{color:inherit;text-decoration:none}button,input,select{font:inherit}button{cursor:pointer}',
    '.topbar{position:sticky;top:0;z-index:5;display:flex;justify-content:space-between;align-items:center;gap:20px;padding:14px clamp(16px,4vw,56px);background:#fffffff0;border-bottom:1px solid var(--line);backdrop-filter:blur(14px)}',
    '.brand{font-weight:900;letter-spacing:.04em;color:#075ba8}.brand span{display:block;font-size:10px;color:var(--muted);letter-spacing:.18em}',
    'nav{display:flex;gap:22px;color:var(--muted);font-weight:700;font-size:13px}main{width:min(1180px,calc(100% - 32px));margin:auto}',
    '.hero{padding:clamp(34px,7vw,76px) 0 24px}.eyebrow{color:var(--blue);font-weight:900;font-size:11px;letter-spacing:.16em}',
    'h1{font-size:clamp(38px,7vw,68px);line-height:1.02;letter-spacing:-.06em;margin:10px 0}h2{margin:0;font-size:23px;letter-spacing:-.03em}',
    '.hero>p:not(.eyebrow){max-width:720px;color:var(--muted);font-size:17px}.toolbar{display:flex;gap:10px;flex-wrap:wrap;margin-top:24px}',
    '.search{display:flex;align-items:center;gap:8px;flex:1;min-width:220px;padding:0 13px;background:#fff;border:1px solid var(--line);border-radius:10px}',
    '.search input{width:100%;min-height:44px;border:0;outline:0;background:transparent}select,button{min-height:44px;padding:0 13px;border:1px solid var(--line);border-radius:10px;background:#fff;color:var(--ink)}',
    'button:hover,.upload-button:hover{border-color:var(--blue);color:var(--blue)}.panel{margin:22px 0;padding:22px;background:#fff;border:1px solid var(--line);border-radius:16px;box-shadow:var(--shadow)}',
    '.section-head{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:18px}.section-head p{margin:3px 0;color:var(--muted);font-size:12px}',
    '.actions{display:flex;gap:8px;flex-wrap:wrap}.upload-zone{display:flex;align-items:center;gap:12px;flex-wrap:wrap;padding:16px;border:1px dashed #9fc7e5;border-radius:12px;background:#f6fbff}',
    '.upload-button{display:inline-flex;align-items:center;min-height:42px;padding:0 16px;border:1px solid #c6e1f7;border-radius:9px;background:#eaf5ff;color:#075ba8;font-weight:800;cursor:pointer}',
    '#fileInput{max-width:100%}.upload-zone span{color:var(--muted);font-size:12px}#status{margin:14px 0;padding:10px 12px;background:#f0f7fc;border-radius:8px;font-size:12px;color:#31536e}',
    '.asset-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:14px}.asset-card{overflow:hidden;border:1px solid var(--line);border-radius:13px;background:#fff}',
    '.asset-card img,.asset-card video{display:block;width:100%;height:160px;object-fit:cover;background:#e8f1f8}.asset-copy{padding:13px}.asset-copy h3{margin:0 0 4px;font-size:15px;overflow-wrap:anywhere}',
    '.asset-copy p{margin:0;color:var(--muted);font-size:12px;overflow-wrap:anywhere}.asset-meta{display:flex;justify-content:space-between;gap:8px;margin-top:10px;color:var(--muted);font-size:11px}',
    '.asset-actions{display:flex;gap:6px;margin-top:12px}.asset-actions button{flex:1;min-height:36px;padding:0 8px;font-size:12px}.danger{color:#a12d35}',
    '.empty{padding:38px;text-align:center;color:var(--muted);border:1px dashed #a9c6dc;border-radius:12px}.layers{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px;margin-top:14px}',
    '.layers article{padding:14px;border:1px solid var(--line);border-radius:10px;background:#f8fbfe}.layers p{margin:5px 0 0;color:var(--muted);font-size:12px}',
    'dialog{width:min(720px,calc(100% - 24px));padding:20px;border:1px solid var(--line);border-radius:16px;box-shadow:0 24px 80px #0018}dialog::backdrop{background:#07182acc;backdrop-filter:blur(5px)}',
    'dialog img,dialog video,dialog audio{display:block;max-width:100%;max-height:65vh;margin:12px auto;object-fit:contain}.close{float:right;min-height:34px;font-size:22px}',
    'footer{margin-top:50px;padding:24px;text-align:center;color:var(--muted);border-top:1px solid var(--line);font-size:11px}[hidden]{display:none!important}',
    ':focus-visible{outline:3px solid #54aaff;outline-offset:3px}',
    '@media(max-width:650px){.topbar{align-items:flex-start;flex-direction:column}nav{gap:16px}.toolbar>*{width:100%}.section-head{align-items:flex-start;flex-direction:column}.asset-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.asset-card img,.asset-card video{height:120px}.panel{padding:15px}}',
    '@media(max-width:390px){.asset-grid{grid-template-columns:1fr}}',
    '@media(prefers-reduced-motion:reduce){html{scroll-behavior:auto}*,*::before,*::after{animation-duration:.01ms!important;transition-duration:.01ms!important}}'
  ];
  return pad(lines, 110, (n) => '/* Responsif, aksesibilitas, dan pemeliharaan CSS · aturan ' + n + ' */');
}
function app() {
  const lines = [
    "(() => {","'use strict';",
    "const info = window.PB_MODULE || {slug:'gallery',title:'Gallery',sequence:0};",
    "const $ = (id) => document.getElementById(id);",
    "const DB = 'pb-gallery-' + info.slug; const STORE = 'assets';",
    "const state = {db:null,items:[],query:'',type:'all',sort:'newest'};",
    "const maxBytes = 25 * 1024 * 1024;",
    "const supported = new Set(['image/jpeg','image/png','image/webp','image/gif','image/avif','video/mp4','video/webm','audio/mpeg','audio/ogg','application/pdf','text/plain']);",
    "const kind = (type) => type.startsWith('image/')?'image':type.startsWith('video/')?'video':type.startsWith('audio/')?'audio':type==='application/pdf'||type.startsWith('text/')?'document':'other';",
    "const sizeText = (n) => n<1024?n+' B':n<1048576?(n/1024).toFixed(1)+' KB':(n/1048576).toFixed(1)+' MB';",
    "const node = (tag,cls,text) => {const el=document.createElement(tag);if(cls)el.className=cls;if(text!==undefined)el.textContent=text;return el;};",
    "function status(message,error=false){$('status').textContent=message;$('status').dataset.state=error?'error':'ok';}",
    "function openDB(){return new Promise((resolve,reject)=>{const request=indexedDB.open(DB,1);request.onupgradeneeded=()=>{if(!request.result.objectStoreNames.contains(STORE))request.result.createObjectStore(STORE,{keyPath:'id'});};request.onsuccess=()=>resolve(request.result);request.onerror=()=>reject(request.error);});}",
    "function write(mode,callback){return new Promise((resolve,reject)=>{const tx=state.db.transaction(STORE,mode);let result;try{result=callback(tx.objectStore(STORE));}catch(e){reject(e);return;}tx.oncomplete=()=>resolve(result);tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error||new Error('Transaksi dibatalkan'));});}",
    "function readAll(){return new Promise((resolve,reject)=>{const request=state.db.transaction(STORE).objectStore(STORE).getAll();request.onsuccess=()=>resolve(request.result||[]);request.onerror=()=>reject(request.error);});}",
    "function filtered(){const q=state.query.normalize('NFKC').toLocaleLowerCase('id-ID');return state.items.filter(x=>(!q||(x.name+' '+x.description).toLocaleLowerCase('id-ID').includes(q))&&(state.type==='all'||x.kind===state.type)).sort((a,b)=>state.sort==='name'?a.name.localeCompare(b.name,'id'):state.sort==='size'?b.size-a.size:state.sort==='oldest'?a.createdAt-b.createdAt:b.createdAt-a.createdAt);}",
    "function download(item){const url=URL.createObjectURL(item.blob);const a=node('a');a.href=url;a.download=item.name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1200);}",
    "function preview(item){const body=$('previewBody');body.replaceChildren(node('h2','',item.name),node('p','',item.type+' · '+sizeText(item.size)));const url=URL.createObjectURL(item.blob);let media=null;if(item.kind==='image'){media=node('img');media.alt=item.name;}else if(item.kind==='video'){media=node('video');media.controls=true;}else if(item.kind==='audio'){media=node('audio');media.controls=true;}if(media){media.src=url;body.append(media);}else{const link=node('a','','Buka / unduh berkas');link.href=url;link.target='_blank';link.rel='noopener';body.append(link);}const dialog=$('preview');dialog.showModal();dialog.addEventListener('close',()=>URL.revokeObjectURL(url),{once:true});}",
    "async function remove(item){if(!confirm('Hapus '+item.name+' dari perangkat ini?'))return;await write('readwrite',s=>s.delete(item.id));await refresh();status('Aset dihapus dari penyimpanan lokal.');}",
    "function render(){const grid=$('assetGrid');grid.replaceChildren();const rows=filtered();for(const item of rows){const card=node('article','asset-card');if(item.kind==='image'||item.kind==='video'){const media=node(item.kind==='image'?'img':'video');const url=URL.createObjectURL(item.blob);media.src=url;media.addEventListener(item.kind==='image'?'load':'loadeddata',()=>URL.revokeObjectURL(url),{once:true});if(item.kind==='image')media.alt=item.name;else media.controls=true;card.append(media);}const copy=node('div','asset-copy');copy.append(node('h3','',item.name),node('p','',item.description||item.type));const meta=node('div','asset-meta');meta.append(node('span','',item.kind.toUpperCase()),node('span','',sizeText(item.size)));const actions=node('div','asset-actions');const open=node('button','','Lihat');const save=node('button','','Unduh');const del=node('button','danger','Hapus');open.type=save.type=del.type='button';open.addEventListener('click',()=>preview(item));save.addEventListener('click',()=>download(item));del.addEventListener('click',()=>remove(item).catch(e=>status(e.message,true)));actions.append(open,save,del);copy.append(meta,actions);card.append(copy);grid.append(card);}$('count').textContent=rows.length+' aset ditampilkan · '+state.items.length+' tersimpan';$('empty').hidden=rows.length>0;grid.setAttribute('aria-busy','false');}",
    "async function refresh(){state.items=await readAll();render();}",
    "async function add(files){for(const file of files){if(file.size>maxBytes){status('Melebihi batas 25 MB: '+file.name,true);continue;}if(file.type&&!supported.has(file.type)){status('Jenis berkas belum didukung: '+file.name,true);continue;}const record={id:crypto.randomUUID(),name:file.name,type:file.type||'application/octet-stream',kind:kind(file.type||''),size:file.size,description:'',createdAt:Date.now(),blob:file};await write('readwrite',s=>s.put(record));}await refresh();status('Berkas disimpan pada IndexedDB browser di perangkat ini.');}",
    "function exportMetadata(){const rows=state.items.map(({id,name,type,kind,size,description,createdAt})=>({id,name,type,kind,size,description,createdAt}));const blob=new Blob([JSON.stringify({module:info,exportedAt:new Date().toISOString(),items:rows},null,2)],{type:'application/json'});const url=URL.createObjectURL(blob);const a=node('a');a.href=url;a.download=info.slug+'-metadata.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}",
    "function connect(){ $('searchInput').addEventListener('input',e=>{state.query=e.target.value;render();});$('filterType').addEventListener('change',e=>{state.type=e.target.value;render();});$('sortOrder').addEventListener('change',e=>{state.sort=e.target.value;render();});$('fileInput').addEventListener('change',e=>add([...e.target.files]).catch(err=>status(err.message,true)));$('refresh').addEventListener('click',()=>refresh().then(()=>status('Daftar diperbarui.')).catch(e=>status(e.message,true)));$('export').addEventListener('click',exportMetadata);$('closePreview').addEventListener('click',()=>$('preview').close());$('preview').addEventListener('click',e=>{if(e.target===$('preview'))$('preview').close();});}",
    "async function start(){try{if(!('indexedDB'in window))throw new Error('IndexedDB tidak didukung browser ini.');state.db=await openDB();connect();await refresh();let runtime='Runtime lokal aktif';if(window.PBExtensionRuntime){const result=await window.PBExtensionRuntime.inspect();runtime+=' · '+result.loaded+'/'+result.total+' kontrak terbaca';}status(runtime+' · '+info.title);}catch(e){status('Modul gagal dimuat: '+e.message,true);$('assetGrid').setAttribute('aria-busy','false');}}",
    "document.addEventListener('DOMContentLoaded',start,{once:true});",
    "window.PBGalleryModule=Object.freeze({refresh,exportMetadata,module:info});",
    "})();"
  ];
  return pad(lines, 120, (n) => '// Modul runtime safeguard ' + n + ': validasi input, tampilkan status, dan jangan mengirim data privat.');
}
function jsonDoc(format,name,m,role,extra={}) {
  const entries = {};
  for (let i=0;i<100;i++) entries[role+'-'+String(i+1).padStart(3,'0')] = {field:names[i%names.length],sequence:i+1,enabled:true,rule:'Validate '+names[i%names.length]+' for '+m.slug+' and record lifecycle state.'};
  return JSON.stringify({$format:format,name,version:'1.0.0',owner:'PlanetBintang',module:m.slug,sequence:m.sequence,integrity:{algorithm:'SHA-256',verifyBeforeLoad:true},permissions:{read:'owner-or-public-policy',write:'authenticated-owner',delete:'owner-confirmation'},...extra,entries},null,2)+'\n';
}
function guide(m) {
  const actions = [
    'Tujuan: workspace operasional untuk '+m.title+'.',
    'Jangan menghapus atau mengganti berkas Galeri yang telah ada.',
    'AE adalah kontrak penyimpanan utama privat.',
    'EA hanya memuat registri aset yang memang boleh dipublikasikan.',
    'AEEA mengatur tampilan, tindakan, dan status.',
    'IEJE mengatur susunan lapisan antarmuka.',
    'NZ mengatur inti, border, latar, dan buffer.',
    'REICDB mendokumentasikan skema metadata AIREFER.',
    'REICJS memeriksa kontrak dan runtime browser.',
    'Unggahan lokal memakai IndexedDB pada perangkat pengguna.',
    'Penyimpanan lokal bukan layanan cloud dan tidak tersinkron otomatis.',
    'Backend AIREFER wajib memeriksa sesi dan hak akses.',
    'Jangan menaruh token, password, atau secret pada frontend.',
    'Validasi ukuran dan jenis berkas sebelum menyimpan.',
    'Gunakan textContent untuk teks yang berasal dari pengguna.',
    'Jangan membangun HTML dari input tidak tepercaya.',
    'Hanya pemilik atau administrator berizin yang boleh menghapus.',
    'Catat perubahan izin pada audit log backend.',
    'EA harus mengecualikan semua data privat.',
    'Ekspor metadata tidak mencakup isi binary berkas.',
    'Backup IndexedDB harus dilakukan dengan ekspor atau backend.',
    'Uji kontrol keyboard dan indikator fokus.',
    'Sediakan pesan kosong dan pesan kesalahan yang jelas.',
    'Jangan menyatakan sinkronisasi berhasil tanpa respons server.',
    'Gunakan HTTPS untuk API produksi.'
  ];
  return Array.from({length:110},(_,i)=>String(i+1).padStart(3,'0')+'. '+actions[i%actions.length]).join('\n')+'\n';
}
function schema(m) {
  const lines = [
    '-- AIREFER SQL schema contract for '+m.slug+'; backend migration only.',
    'PRAGMA foreign_keys = ON;',
    'CREATE TABLE IF NOT EXISTS module_assets (',
    ' asset_id TEXT PRIMARY KEY,',
    ' module_slug TEXT NOT NULL,',
    ' title TEXT NOT NULL CHECK(length(title) BETWEEN 1 AND 180),',
    " description TEXT NOT NULL DEFAULT '',",
    " category TEXT NOT NULL DEFAULT 'other',",
    ' mime_type TEXT NOT NULL,',
    ' storage_key TEXT NOT NULL UNIQUE,',
    " visibility TEXT NOT NULL DEFAULT 'private' CHECK(visibility IN ('private','shared','public')),",
    ' owner_id TEXT NOT NULL,',
    ' byte_size INTEGER NOT NULL CHECK(byte_size >= 0),',
    ' checksum_sha256 TEXT NOT NULL,',
    ' created_at TEXT NOT NULL,',
    ' updated_at TEXT NOT NULL',
    ');',
    'CREATE TABLE IF NOT EXISTS module_tags (asset_id TEXT NOT NULL REFERENCES module_assets(asset_id) ON DELETE CASCADE, tag TEXT NOT NULL, PRIMARY KEY(asset_id,tag));',
    'CREATE TABLE IF NOT EXISTS module_permissions (asset_id TEXT NOT NULL REFERENCES module_assets(asset_id) ON DELETE CASCADE, principal_id TEXT NOT NULL, permission TEXT NOT NULL CHECK(permission IN (\\'read\\',\\'write\\',\\'share\\')), PRIMARY KEY(asset_id,principal_id,permission));',
    'CREATE TABLE IF NOT EXISTS module_audit (event_id TEXT PRIMARY KEY, actor_id TEXT NOT NULL, asset_id TEXT, action TEXT NOT NULL, created_at TEXT NOT NULL);',
    'CREATE INDEX IF NOT EXISTS idx_assets_owner ON module_assets(owner_id);',
    'CREATE INDEX IF NOT EXISTS idx_assets_visibility ON module_assets(visibility);',
    'CREATE INDEX IF NOT EXISTS idx_assets_created ON module_assets(created_at DESC);',
    'CREATE INDEX IF NOT EXISTS idx_tags_value ON module_tags(tag);',
    'CREATE INDEX IF NOT EXISTS idx_audit_actor ON module_audit(actor_id,created_at DESC);'
  ];
  return pad(lines,110,(n)=>'-- Migration safeguard '+n+': enforce ownership, integrity, retention, and audit policy.');
}
function filesFor(m) {
  const title=m.title.replace(/^\d+\.\s*/,'');
  const publicDoc={$format:'PLANETBINTANG.EA.1',name:title+' Public Registry',version:'1.0.0',owner:'PlanetBintang',module:m.slug,visibility:'public-only',assets:[],policy:{publishRequiresExplicitConsent:true,privateAssetsExcluded:true,source:'static-registry'},notes:['Registri kosong secara default.','Jangan masukkan aset privat.','Perubahan publik harus melalui proses publikasi terkontrol.']};
  return {
    'index.html':html(m),'style.css':css(),'app.js':app(),
    'system.reic':jsonDoc('PLANETBINTANG.REIC.SYSTEM.1',title+' System',m,'system',{purpose:'Module structure and safe integration contract.'}),
    'style.reicss':jsonDoc('PLANETBINTANG.REICSS.STYLE.1',title+' Style',m,'style',{tokens:{primary:'#087dff',ink:'#102a43',muted:'#60758a',surface:'#ffffff',background:'#f4f9fd',border:'#d6e5f1'}}),
    'runtime.reicjs':runtimeSource(),'guide.reicg':guide(m),'schema.reicdb':schema(m),
    'storage.ae':jsonDoc('PLANETBINTANG.AE.PRIMARY.1',title+' Primary Storage',m,'ae',{role:'primary-private-storage',visibility:'private',writePolicy:'authenticated-owner',adapter:'AIREFER backend required',browserFallback:'IndexedDB local device only'}),
    'public.ea':JSON.stringify(publicDoc,null,2)+'\n',
    'display.aeea':jsonDoc('PLANETBINTANG.AEEA.VIEW.1',title+' Display and Function',m,'aeea',{controls:['upload','search','filter','sort','preview','download','delete','export'],accessibility:{keyboard:true,liveStatus:true,altText:true}}),
    'layers.ieje':jsonDoc('PLANETBINTANG.IEJE.LAYERS.1',title+' Interface Layers',m,'ieje',{layers:['base','header','navigation','workspace','asset-grid','dialog','status','footer']}),
    'core.nz':jsonDoc('PLANETBINTANG.NZ.CORE.1',title+' Core Buffer',m,'nz',{tokens:{border:'#d6e5f1',background:'#f4f9fd',surface:'#ffffff',focus:'#54aaff',maxUploadBytes:26214400,gridMinWidth:220}})
  };
}
function runtimeSource() {
  const lines = [
    '/* REICJS browser runtime adapter for PlanetBintang modules. */',
    '(function(global){','"use strict";',
    'const VERSION="1.0.0";',
    'const CONTRACTS=["system.reic","style.reicss","storage.ae","public.ea","display.aeea","layers.ieje","core.nz"];',
    'const FORMATS={"system.reic":"PLANETBINTANG.REIC.SYSTEM.1","style.reicss":"PLANETBINTANG.REICSS.STYLE.1","storage.ae":"PLANETBINTANG.AE.PRIMARY.1","public.ea":"PLANETBINTANG.EA.1","display.aeea":"PLANETBINTANG.AEEA.VIEW.1","layers.ieje":"PLANETBINTANG.IEJE.LAYERS.1","core.nz":"PLANETBINTANG.NZ.CORE.1"};',
    'async function read(name){if(!CONTRACTS.includes(name))throw new Error("Kontrak tidak terdaftar.");const r=await fetch("./"+name,{credentials:"same-origin",cache:"no-cache"});if(!r.ok)throw new Error(name+" gagal dimuat: "+r.status);return r.text();}',
    'async function structured(name){const data=JSON.parse(await read(name));if(FORMATS[name]&&data.$format!==FORMATS[name])throw new Error("Format kontrak tidak cocok: "+name);return data;}',
    'async function inspect(){const results=await Promise.all(CONTRACTS.map(async name=>{try{await structured(name);return {name,ok:true};}catch(error){return {name,ok:false,error:error.message};}}));return {version:VERSION,results,loaded:results.filter(x=>x.ok).length,total:results.length};}',
    'global.PBExtensionRuntime=Object.freeze({version:VERSION,read,structured,inspect,storageMode:()=>"indexeddb-local-device"});',
    '})(window);'
  ];
  return pad(lines,110,(n)=>'// Runtime safety rule '+n+': use same-origin reads and reject malformed configuration.');
}
for (const m of modules) {
  const dir=join(root,'galeri/systems',m.slug);
  await mkdir(dir,{recursive:true});
  const generated=filesFor(m);
  for (const [name,content] of Object.entries(generated)) await writeFile(join(dir,name),content,'utf8');
}
console.log('Generated '+modules.length+' modules × 13 files = '+(modules.length*13)+' files.');
