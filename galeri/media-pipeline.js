/* PlanetBintang GALERI media intake pipeline.
 * Browser-side preflight is a usability layer only; the API MUST repeat every check.
 * No localStorage media persistence, no public upload URLs, and no secrets in this file.
 */
(()=>{'use strict';
const form=document.getElementById('postForm');
if(!form)return;
const $=s=>form.querySelector(s);
const status=document.getElementById('uploadStatus');
const MAX_BYTES=50*1024*1024;
const MIME={
 'image/jpeg':{ext:['jpg','jpeg'],kind:'image'},
 'image/png':{ext:['png'],kind:'image'},
 'image/webp':{ext:['webp'],kind:'image'},
 'image/gif':{ext:['gif'],kind:'image'},
 'video/mp4':{ext:['mp4'],kind:'video'},
 'video/webm':{ext:['webm'],kind:'video'}
};
const fileLabel=$('input[name="file"]')?.closest('label');
if(fileLabel&&!form.querySelector('[name="altText"]')){
 const label=document.createElement('label');
 label.className='wide';label.textContent='Teks alternatif / deskripsi aksesibilitas';
 const input=document.createElement('input');
 input.name='altText';input.type='text';input.maxLength=240;input.required=true;
 input.autocomplete='off';input.placeholder='Jelaskan isi visual secara singkat';
 label.append(input);fileLabel.before(label);
}
function fail(code,message){const e=new Error(message);e.code=code;throw e}
function normalizeName(name){
 const leaf=String(name||'').split(/[\\/]/).pop().normalize('NFKC');
 const clean=leaf.replace(/[^\p{L}\p{N}._-]+/gu,'-').replace(/-+/g,'-').replace(/^[-.]+|[-.]+$/g,'').slice(0,120);
 if(!clean||clean==='.'||clean==='..')fail('INVALID_FILENAME','Nama berkas tidak valid.');
 return clean;
}
async function signature(file){
 const b=new Uint8Array(await file.slice(0,16).arrayBuffer());
 const starts=(...v)=>v.every((x,i)=>b[i]===x);
 if(starts(0xff,0xd8,0xff))return 'image/jpeg';
 if(starts(0x89,0x50,0x4e,0x47,0x0d,0x0a,0x1a,0x0a))return 'image/png';
 if(String.fromCharCode(...b.slice(0,4))==='RIFF'&&String.fromCharCode(...b.slice(8,12))==='WEBP')return 'image/webp';
 if(starts(0x47,0x49,0x46,0x38))return 'image/gif';
 if(String.fromCharCode(...b.slice(4,8))==='ftyp')return 'video/mp4';
 if(starts(0x1a,0x45,0xdf,0xa3))return 'video/webm';
 fail('UNSUPPORTED_SIGNATURE','Isi berkas tidak cocok dengan format media yang didukung.');
}
async function imageDimensions(file,type){
 if(!type.startsWith('image/'))return null;
 const url=URL.createObjectURL(file);
 try{
  const img=new Image();img.src=url;
  await img.decode();
  if(!img.naturalWidth||!img.naturalHeight||img.naturalWidth>30000||img.naturalHeight>30000)fail('INVALID_DIMENSIONS','Dimensi gambar tidak valid atau terlalu besar.');
  return {width:img.naturalWidth,height:img.naturalHeight};
 }catch(e){if(e.code)throw e;fail('IMAGE_DECODE_FAILED','Gambar tidak dapat dibaca.')}finally{URL.revokeObjectURL(url)}
}
async function sha256(file){
 if(!crypto?.subtle)fail('CRYPTO_UNAVAILABLE','Peramban tidak mendukung pemeriksaan SHA-256 yang diperlukan.');
 const digest=await crypto.subtle.digest('SHA-256',await file.arrayBuffer());
 return [...new Uint8Array(digest)].map(x=>x.toString(16).padStart(2,'0')).join('');
}
function apiBase(){
 let base=window.PB_GALERI_API_URL||'';
 try{base=base||localStorage.getItem('planetbintang.galeri.api.v1')||''}catch{}
 return base.replace(/\/$/,'');
}
async function request(base,path,options={}){
 const headers=new Headers(options.headers||{});
 if(options.body&&typeof options.body==='string')headers.set('content-type','application/json');
 const response=await fetch(base+path,{...options,headers,credentials:'include'});
 const json= (response.headers.get('content-type')||'').includes('application/json')?await response.json():null;
 if(!response.ok){const err=new Error(json?.error||'Permintaan media gagal ('+response.status+').');err.status=response.status;throw err}
 return {response,data:json};
}
function setStatus(message){if(status)status.textContent=message}
form.addEventListener('submit',async event=>{
 event.preventDefault();event.stopImmediatePropagation();
 const submit=form.querySelector('[type="submit"]');
 if(submit)submit.disabled=true;
 try{
  const fd=new FormData(form),file=fd.get('file');
  if(!(file instanceof File)||!file.size)fail('FILE_REQUIRED','Pilih berkas media terlebih dahulu.');
  if(file.size>MAX_BYTES)fail('FILE_TOO_LARGE','Ukuran berkas melebihi batas 50 MB.');
  const title=String(fd.get('title')||'').trim();
  const description=String(fd.get('description')||'').trim();
  const altText=String(fd.get('altText')||'').trim();
  const type=String(fd.get('type')||'image');
  if(!title||title.length>100)fail('INVALID_TITLE','Judul wajib diisi dan maksimal 100 karakter.');
  if(description.length>600)fail('INVALID_DESCRIPTION','Deskripsi maksimal 600 karakter.');
  if(!altText||altText.length>240)fail('ALT_TEXT_REQUIRED','Teks alternatif wajib diisi (maksimal 240 karakter).');
  const actualMime=await signature(file),rule=MIME[actualMime];
  if(!rule)fail('UNSUPPORTED_MIME','Format media tidak didukung.');
  if(file.type&&file.type!==actualMime)fail('MIME_MISMATCH','Tipe berkas tidak cocok dengan tanda tangan berkas.');
  const wantsVideo=['video','film'].includes(type);\n  if(wantsVideo!==(rule.kind==='video'))fail('TYPE_MISMATCH','Kategori media tidak cocok dengan jenis berkas.');
  const dimensions=await imageDimensions(file,actualMime);
  const checksum=await sha256(file);
  const base=apiBase();
  if(!base)fail('API_NOT_CONFIGURED','API GALERI belum dikonfigurasi. Berkas tidak diunggah.');
  const parsedBase=new URL(base,location.href);
  if(parsedBase.protocol!=='https:'&&parsedBase.hostname!=='localhost')fail('HTTPS_REQUIRED','API media harus menggunakan HTTPS.');
  setStatus('Memvalidasi sesi dan metadata media…');
  await request(base,'/api/v1/me',{method:'GET'});
  setStatus('Memeriksa checksum dan menyiapkan unggahan privat…');
  const payload={
   originalName:normalizeName(file.name),title,description,altText,type,
   mimeType:actualMime,sizeBytes:file.size,checksumSha256:checksum,
   width:dimensions?.width??null,height:dimensions?.height??null,
   status:'draft'
  };
  const created=await request(base,'/api/v1/files',{method:'POST',body:JSON.stringify(payload)});
  const data=created.data||{};
  if(!data.id||!data.uploadUrl)fail('INVALID_UPLOAD_RESPONSE','Server belum mengembalikan ID berkas dan URL unggah sementara.');
  const uploadUrl=new URL(data.uploadUrl);
  if(uploadUrl.protocol!=='https:')fail('INVALID_UPLOAD_URL','URL unggah harus menggunakan HTTPS.');
  setStatus('Mengunggah berkas ke penyimpanan privat…');
  const upload=await fetch(uploadUrl.href,{method:data.uploadMethod||'PUT',headers:{'content-type':actualMime,...(data.uploadHeaders||{})},body:file,credentials:'omit'});
  if(!upload.ok)fail('UPLOAD_FAILED','Penyimpanan menolak unggahan ('+upload.status+').');
  setStatus('Unggahan diterima. Status media: DRAFT. Thumbnail dan pemeriksaan server menunggu pipeline backend.');
  form.reset();
  document.dispatchEvent(new CustomEvent('pb:gallery-media-uploaded',{detail:{id:data.id,status:'draft'}}));
 }catch(error){setStatus((error.code?error.code+': ':'')+(error.message||'Unggah gagal.'))}
 finally{if(submit)submit.disabled=false}
},{capture:true});
})();
