/* PlanetBintang shared gallery runtime for systems 54-59 */
(()=>{
 'use strict';
 const title=(document.querySelector('h1')?.textContent||'Gallery').replace('PlanetBintang ','').trim();
 const key=title.toLowerCase().replace(/[^a-z0-9]+/g,'-');
 const root=document.getElementById('workspace'); if(!root)return;
 const $=(tag,attrs={},text='')=>{const n=document.createElement(tag);Object.entries(attrs).forEach(([k,v])=>n.setAttribute(k,v));if(text)n.textContent=text;return n;};
 const storageKey='pb-gallery-'+key; let rows=[];
 try{rows=JSON.parse(localStorage.getItem(storageKey)||'[]')}catch(e){rows=[]}
 if(!rows.length)rows=[{id:'sample-1',name:'PlanetBintang Blue',category:'Brand',visibility:'public',favorite:true},{id:'sample-2',name:'Workspace Collection',category:'Workspace',visibility:'public',favorite:false},{id:'sample-3',name:'System Preview',category:'System',visibility:'private',favorite:false}];
 const save=()=>localStorage.setItem(storageKey,JSON.stringify(rows)); save();
 let query='',category='all',sort='name';
 const style=$('style'); style.textContent=`
 .pb-tools{display:flex;gap:9px;flex-wrap:wrap;margin:18px 0}.pb-tools input,.pb-tools select{min-height:42px;padding:9px;border:1px solid #cfe0ee;border-radius:9px;background:#fff;color:#123}
 .pb-tools input[type=search]{flex:1;min-width:180px}.pb-cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:15px}
 .pb-item{background:#fff;border:1px solid #d6e5f1;border-radius:15px;padding:14px;box-shadow:0 8px 22px #173d5b0d}.pb-preview{height:120px;display:grid;place-items:center;background:linear-gradient(135deg,#e5f3ff,#c7e5ff);border-radius:11px;font-size:42px;color:#075ba8;overflow:hidden}
 .pb-preview img{width:100%;height:100%;object-fit:cover}.pb-item h3{margin:10px 0 4px;overflow-wrap:anywhere}.pb-meta{color:#60758a;font-size:13px}
 .pb-actions{display:flex;gap:6px;flex-wrap:wrap}.pb-actions button,.pb-tools button{border:0;border-radius:9px;padding:8px 11px;background:#eaf5ff;color:#075ba8;cursor:pointer;font-weight:700}
 .pb-count{font-size:13px;color:#60758a}.pb-empty{padding:25px;text-align:center;border:1px dashed #a9c9df;border-radius:12px}
 .pb-full{max-width:94vw;max-height:90vh;border:0;border-radius:15px;padding:16px}.pb-full img{max-width:88vw;max-height:75vh;object-fit:contain}
 @media(max-width:600px){.pb-tools>*{width:100%}.pb-cards{grid-template-columns:repeat(auto-fill,minmax(150px,1fr))}}`;
 document.head.append(style);
 const tools=$('div',{class:'pb-tools'}),search=$('input',{type:'search',placeholder:'Cari koleksi…','aria-label':'Cari koleksi'}),filter=$('select',{'aria-label':'Kategori'}),sorter=$('select',{'aria-label':'Urutan'}),add=$('button',{type:'button'},'Tambah item'),upload=$('input',{type:'file'}),cards=$('div',{class:'pb-cards'}),count=$('p',{class:'pb-count'});
 ['all','Brand','Workspace','System','Uploaded'].forEach(v=>filter.append($('option',{value:v},v==='all'?'Semua kategori':v)));
 [['name','Nama'],['newest','Terbaru'],['favorite','Favorit dahulu']].forEach(([v,t])=>sorter.append($('option',{value:v},t)));
 const isFont=key==='font-library'; upload.accept=isFont?'.woff,.woff2,.ttf,.otf':'image/*';
 tools.append(search,filter,sorter,add,upload); root.replaceChildren(tools,count,cards);
 function visible(){let a=rows.filter(x=>(x.name+' '+x.category).toLowerCase().includes(query)&&(category==='all'||x.category===category));if(sort==='name')a.sort((x,y)=>x.name.localeCompare(y.name));if(sort==='newest')a.reverse();if(sort==='favorite')a.sort((x,y)=>Number(y.favorite)-Number(x.favorite));return a;}
 function render(){cards.replaceChildren();const list=visible();count.textContent=list.length+' ditampilkan · '+rows.length+' total';if(!list.length)cards.append($('p',{class:'pb-empty'},'Tidak ada item yang cocok.'));
 list.forEach(item=>{const card=$('article',{class:'pb-item'}),preview=$('div',{class:'pb-preview'},item.type==='folder'?'📁':isFont?'Aa':'▧');if(item.url){const img=$('img',{src:item.url,alt:item.name});preview.replaceChildren(img)}
 const heading=$('h3',{},item.name),meta=$('p',{class:'pb-meta'},item.category+' · '+item.visibility),actions=$('div',{class:'pb-actions'});
 const fav=$('button',{type:'button'},item.favorite?'★ Favorit':'☆ Favorit');fav.onclick=()=>{item.favorite=!item.favorite;save();render()};
 const pub=$('button',{type:'button'},item.visibility==='public'?'Jadikan privat':'Jadikan publik');pub.onclick=()=>{item.visibility=item.visibility==='public'?'private':'public';save();render()};
 const del=$('button',{type:'button'},'Hapus');del.onclick=()=>{if(confirm('Hapus item lokal ini?')){rows=rows.filter(x=>x.id!==item.id);save();render()}};
 const previewBtn=$('button',{type:'button'},'Pratinjau');previewBtn.onclick=()=>{const dialog=$('dialog',{class:'pb-full'});if(item.url)dialog.append($('img',{src:item.url,alt:item.name}));dialog.append($('h3',{},item.name));const close=$('button',{type:'button'},'Tutup');close.onclick=()=>dialog.close();dialog.append(close);document.body.append(dialog);dialog.showModal();dialog.onclose=()=>dialog.remove()};
 actions.append(previewBtn,fav,pub,del);card.append(preview,heading,meta,actions);cards.append(card)});}
 search.oninput=()=>{query=search.value.toLowerCase().trim();render()};filter.onchange=()=>{category=filter.value;render()};sorter.onchange=()=>{sort=sorter.value;render()};
 add.onclick=()=>{const name=prompt('Nama item atau folder baru:');if(!name||!name.trim())return;rows.push({id:String(Date.now()),name:name.trim(),category:'Uploaded',visibility:'private',favorite:false,type:key==='folder-manager'?'folder':isFont?'font':'image'});save();render()};
 upload.onchange=()=>{const file=upload.files?.[0];if(!file)return;if(isFont&&!/\.(woff2?|ttf|otf)$/i.test(file.name)){alert('Format font tidak didukung.');return}if(!isFont&&!file.type.startsWith('image/')){alert('Pilih gambar.');return}
 const url=URL.createObjectURL(file),item={id:String(Date.now()),name:file.name,category:'Uploaded',visibility:'private',favorite:false,url,type:isFont?'font':'image'};
 if(isFont){const family='PBFont'+Date.now(),face=new FontFace(family,'url('+url+')');face.load().then(f=>{document.fonts.add(f);item.family=family;rows.push(item);save();render()}).catch(()=>alert('Font gagal dibaca.'))}else{rows.push(item);save();render()}};
 if(key==='folder-manager'){const form=$('form',{class:'pb-tools'}),name=$('input',{placeholder:'Nama folder',required:'required'}),button=$('button',{type:'submit'},'Buat folder');form.append(name,button);form.onsubmit=e=>{e.preventDefault();if(!name.value.trim())return;rows.push({id:String(Date.now()),name:name.value.trim(),category:'Uploaded',visibility:'private',favorite:false,type:'folder'});name.value='';save();render()};root.insertBefore(form,tools)}
 if(key==='form-gallery'){const note=$('p',{},'Galeri formulir: gunakan Tambah item untuk membuat rancangan formulir, lalu tandai favorit atau ubah status publikasi.');root.append(note)}
 if(key==='gallery-administration'){const note=$('p',{},'Administrasi: tinjau jumlah item, ubah status publik/privat, hapus data lokal, dan gunakan pencarian untuk audit koleksi.');root.append(note)}
 const status=document.getElementById('status');if(status)status.textContent=title+' aktif · penyimpanan browser siap.';render();
})();
