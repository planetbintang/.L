/* REIC OS Integration Core — browser desktop service layer.
   Provides persistent IndexedDB storage, process tracking, service registry and a single app-launch route.
   It is a web runtime layer, not a native hardware kernel. */
(()=>{'use strict';
const VERSION='1.1.0',DB_NAME='planetbintang-reic-os',DB_VERSION=1;
const state={bootedAt:new Date().toISOString(),ready:false,storage:'opening',backend:'unconfigured',lastError:null};
const services=new Map(),processes=new Map(),listeners=new Set();let dbPromise;
const now=()=>new Date().toISOString(),id=()=> 'reic-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,8);
function emit(type,detail={}){const event={type,detail,time:now()};listeners.forEach(fn=>{try{fn(event)}catch(e){console.error('[REIC]',e)}});document.dispatchEvent(new CustomEvent('reic:os-event',{detail:event}));}
function openDB(){if(dbPromise)return dbPromise;dbPromise=new Promise((resolve,reject)=>{if(!('indexedDB'in window)){state.storage='unavailable';reject(new Error('IndexedDB tidak didukung browser ini.'));return;}const req=indexedDB.open(DB_NAME,DB_VERSION);req.onupgradeneeded=()=>{const d=req.result;for(const name of ['kv','files','apps','processes','settings','audit'])if(!d.objectStoreNames.contains(name))d.createObjectStore(name,{keyPath:'key'});};req.onsuccess=()=>{state.storage='indexeddb';resolve(req.result)};req.onerror=()=>{state.storage='unavailable';reject(req.error||new Error('Gagal membuka REICDB'));};});return dbPromise;}
async function transact(store,mode,work){const d=await openDB();return new Promise((resolve,reject)=>{const tx=d.transaction(store,mode),s=tx.objectStore(store);let result;try{result=work(s)}catch(e){reject(e);return;}tx.oncomplete=()=>resolve(result?.result??result);tx.onerror=()=>reject(tx.error||new Error('REICDB transaction gagal'));tx.onabort=()=>reject(tx.error||new Error('REICDB transaction dibatalkan'));});}
const REICDB=Object.freeze({
 version:VERSION,
 async get(store,key){const d=await openDB();return new Promise((resolve,reject)=>{const r=d.transaction(store,'readonly').objectStore(store).get(String(key));r.onsuccess=()=>resolve(r.result?.value??null);r.onerror=()=>reject(r.error);});},
 async put(store,key,value){if(!['kv','files','apps','processes','settings','audit'].includes(store))throw new Error('Ruang REICDB tidak dikenal: '+store);const d=await openDB();return new Promise((resolve,reject)=>{const tx=d.transaction(store,'readwrite');tx.objectStore(store).put({key:String(key),value,updatedAt:now()});tx.oncomplete=()=>resolve({ok:true,store,key:String(key)});tx.onerror=()=>reject(tx.error);});},
 async delete(store,key){const d=await openDB();return new Promise((resolve,reject)=>{const tx=d.transaction(store,'readwrite');tx.objectStore(store).delete(String(key));tx.oncomplete=()=>resolve(true);tx.onerror=()=>reject(tx.error);});},
 async list(store){const d=await openDB();return new Promise((resolve,reject)=>{const r=d.transaction(store,'readonly').objectStore(store).getAll();r.onsuccess=()=>resolve(r.result||[]);r.onerror=()=>reject(r.error);});},
 async status(){try{await openDB();return {available:true,engine:'IndexedDB',database:DB_NAME,version:DB_VERSION};}catch(e){return {available:false,engine:'unavailable',error:e.message};}}
});
const REICProcessManager=Object.freeze({
 start(name,meta={}){const pid=id(),p={pid,name:String(name),state:'running',startedAt:now(),updatedAt:now(),meta};processes.set(pid,p);REICDB.put('processes',pid,p).catch(e=>state.lastError=e.message);emit('process:start',p);return pid;},
 stop(pid,reason='closed'){const p=processes.get(pid);if(!p)return false;p.state='stopped';p.reason=reason;p.updatedAt=now();processes.delete(pid);REICDB.put('processes',pid,p).catch(e=>state.lastError=e.message);emit('process:stop',p);return true;},
 list(){return [...processes.values()].map(x=>({...x}));},
 get(pid){const p=processes.get(pid);return p?{...p}:null;},
 get count(){return processes.size;}
});
const REICKernel=Object.freeze({
 name:'REIC Kernel',version:VERSION,mode:'browser-service-kernel',
 getState:()=>({...state,services:[...services.keys()],processCount:processes.size}),
 registerService(name,service){if(services.has(name))return services.get(name);services.set(name,service);emit('service:registered',{name});return service;},
 service(name){return services.get(name)||null;},
 on(listener){listeners.add(listener);return()=>listeners.delete(listener);},
 emit
});
const REICRuntime={version:VERSION,mode:'web-application-runtime',launch(name,meta={}){const existing=[...processes.values()].find(p=>p.name===name&&p.state==='running');if(existing)return existing.pid;const pid=REICProcessManager.start(name,meta);emit('runtime:launch',{name,pid});return pid;},close(pid){return REICProcessManager.stop(pid);},getProcesses:()=>REICProcessManager.list()};
window.REICDB=REICDB;window.REICProcessManager=REICProcessManager;window.REICKernel=REICKernel;window.REICRuntime=REICRuntime;
REICKernel.registerService('storage',REICDB);REICKernel.registerService('process-manager',REICProcessManager);REICKernel.registerService('runtime',REICRuntime);
const baseOpen=()=>window.PB_REIC?.openApp;
function integrateRuntime(){const original=baseOpen();if(typeof original!=='function'||original.__reicWrapped)return false;
const wrapped=function(name){name=String(name||'').trim();if(!name)return null;
 const before=new Set(document.querySelectorAll('.reic-app-window'));const returned=original.call(this,name);const result=returned instanceof Element?returned:[...document.querySelectorAll('.reic-app-window')].reverse().find(w=>!before.has(w))||null;
 if(name==='RILEMANAJER'||name==='RILE MANAJER'){
  const host=result?.querySelector?.('.reic-app-content');
  if(host&&!result.dataset.reicManagerMounted){
   result.dataset.reicManagerMounted='1';
   host.innerHTML='<section id="file-window" class="reic-file-manager"><aside class="rm-sidebar"><button type="button" data-folder="Beranda">Beranda</button><button type="button" data-folder="acct">Akun</button><button type="button" data-folder="sys">Sistem</button><button type="button" data-folder="system_ext">Penyimpanan Sementara</button><button type="button" data-folder="cache">Cache</button><button type="button" data-folder="config">Konfigurasi</button><button type="button" data-folder="media">Media</button><button type="button" data-folder="data">Data</button><button type="button" data-folder="repositori">Repositori</button></aside><div class="file-main"><div id="path">/ Beranda</div><input id="search" type="search" placeholder="Cari berkas…" aria-label="Cari berkas"><div id="items" class="rm-items" aria-live="polite"></div><div id="status" role="status">RILEMANAJER siap.</div></div></section>';
   if(typeof window.REIC_RILEMANAJER_BOOT==='function')window.REIC_RILEMANAJER_BOOT();
  }
 }
 if(name==='Pengelola Proses'){
  const host=result?.querySelector?.('.reic-app-content');
  if(host){host.innerHTML='<div class="reic-kernel-panel"><h2>Pengelola Proses REIC</h2><p>Proses aplikasi yang sedang berjalan pada sesi desktop ini.</p><div class="reic-os-process-list" data-process-list></div><button type="button" data-process-refresh>Perbarui daftar</button><p data-process-status role="status">Process Manager aktif.</p></div>';const draw=()=>{const list=host.querySelector('[data-process-list]');list.replaceChildren();const rows=REICProcessManager.list();rows.forEach(p=>{const row=document.createElement('article');row.className='reic-os-process';const label=document.createElement('span');label.textContent=p.name+' · '+p.pid;const state=document.createElement('small');state.textContent=p.state;row.append(label,state);list.append(row)});host.querySelector('[data-process-status]').textContent=rows.length+' proses aktif';};host.querySelector('[data-process-refresh]').onclick=draw;draw();REICKernel.on(draw);}
 }
 if(name==='Penyimpanan'){
  const host=result?.querySelector?.('.reic-app-content');
  if(host){host.innerHTML='<div class="reic-kernel-panel"><h2>REICDB · Penyimpanan</h2><p>Penyimpanan persisten lokal berbasis IndexedDB untuk sesi dan aplikasi desktop.</p><div data-db-state>Memeriksa REICDB…</div><button type="button" data-db-refresh>Periksa ulang</button><p>Ruang data: berkas, aplikasi, konfigurasi, proses, audit, dan data umum.</p></div>';const check=async()=>{const st=await REICDB.status();host.querySelector('[data-db-state]').textContent=st.available?'AKTIF · '+st.engine+' · '+st.database:st.error;};host.querySelector('[data-db-refresh]').onclick=check;check();}
 }
 const pid=REICRuntime.launch(name,{windowTitle:name});const win=result instanceof Element?result:null;if(win){win.dataset.reicPid=pid;}
 return result;};
wrapped.__reicWrapped=true;window.PB_REIC.openApp=wrapped;window.PB_REIC.openApplication=wrapped;return true;}
function init(){openDB().then(()=>{state.ready=true;emit('storage:ready',{engine:'IndexedDB',database:DB_NAME});}).catch(e=>{state.lastError=e.message;emit('storage:error',{message:e.message});});
 let tries=0;const timer=setInterval(()=>{if(integrateRuntime()||++tries>30)clearInterval(timer);},100);
 const observer=new MutationObserver(records=>{records.forEach(record=>record.removedNodes.forEach(node=>{if(node.nodeType!==1)return;const removed=[node,...node.querySelectorAll?.('.reic-app-window[data-reic-pid]')||[]];removed.forEach(w=>{if(w.matches?.('.reic-app-window[data-reic-pid]'))REICRuntime.close(w.dataset.reicPid);});}));});observer.observe(document.body,{childList:true,subtree:true});
 document.addEventListener('reic:launch',e=>{const n=e.detail?.name;if(n)emit('runtime:request',{name:n});});
 document.addEventListener('reic:os-event',e=>{const status=document.querySelector('#desktopSystemStatus');if(status&&e.detail?.type==='storage:ready')status.textContent='REIC CORE AKTIF · REICDB SIAP';});
 window.addEventListener('online',()=>{state.backend='online';emit('network:online')});window.addEventListener('offline',()=>{state.backend='offline';emit('network:offline')});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();