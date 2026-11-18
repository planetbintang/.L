(()=>{'use strict';
const $=s=>document.querySelector(s),API_KEY='vd-portal-api',TOKEN_KEY='vd-account-session',CONFIG_KEY='vd-dashboard-preferences';
let registry=null,active=1,account=null,health=null,members=[],busy=false;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const base=()=>{try{return(localStorage.getItem(API_KEY)||'').replace(/\/+$/,'')}catch{return''}};
const token=()=>{try{return sessionStorage.getItem(TOKEN_KEY)||''}catch{return''}};
const num=v=>Number.isFinite(Number(v))?Number(v).toLocaleString('id-ID'):'—';
const card=(title,body,tag='')=>'<article class="card"><div class="card-head"><h3>'+esc(title)+'</h3>'+(tag?'<span class="state-tag">'+esc(tag)+'</span>':'')+'</div>'+body+'</article>';
const metric=(label,value,note='')=>'<div class="detail-metric"><small>'+esc(label)+'</small><strong>'+esc(value)+'</strong><span>'+esc(note)+'</span></div>';
const link=(label,url)=>'<a href="'+esc(url)+'" target="_blank" rel="noopener">'+esc(label)+' ↗</a>';
async function api(path,authenticated=true,options={}){
 const b=base();if(!b)throw Error('Backend belum dikonfigurasi. Hubungkan API HTTPS dari Portal VendorDomain.');
 const headers={accept:'application/json',...(options.body?{'content-type':'application/json'}:{})};if(authenticated&&token())headers.authorization='Bearer '+token();
 const hostingBase=b.toLowerCase().endsWith('/api/hosting'),apiPath=hostingBase&&String(path).startsWith('/api/')?String(path).slice(4):path;
 const r=await fetch(b+apiPath,{...options,headers,cache:'no-store'}),d=await r.json().catch(()=>({error:'Respons API tidak valid.'}));
 if(!r.ok)throw Error(d.error||'HTTP '+r.status);return d;
}
function metricCards(){
 const c=account?.counts||{},items=[['DOMAIN AKTIF',c.activeDomains,'Domain berstatus aktif'],['DOMAIN WORKSPACE',c.domains,'Domain milik tenant'],['MEMBER WORKSPACE',c.members,'Jumlah membership'],['FILE MANAGER',c.files,'Metadata file REIC']];
 $('.metrics').innerHTML=items.map(([label,value,note])=>'<article><small>'+label+'</small><strong>'+(account?num(value):'—')+'</strong><span>'+(account?note:'Login melalui portal untuk data tenant')+'</span></article>').join('');
}
function menu(q=''){
 if(!registry)return;const term=q.toLocaleLowerCase('id-ID');
 $('#menu').innerHTML=registry.modules.filter(m=>(m.code+' '+m.name+' '+m.function).toLocaleLowerCase('id-ID').includes(term)).map(m=>'<button class="menu-item '+(m.id===active?'active':'')+'" data-id="'+m.id+'"><em>'+m.code+'</em><span>'+esc(m.name)+'</span></button>').join('');
 $('#menu').querySelectorAll('button').forEach(b=>b.onclick=()=>open(Number(b.dataset.id)));
}
const specs={
 1:{state:'Ringkasan terintegrasi',source:'Account overview + health API',description:'Pusat kendali tenant. Angka hanya muncul setelah sesi dan sumber data terautentikasi tersedia.'},
 2:{state:'Sebagian tersedia',source:'Health API + account overview',description:'Menggabungkan kesiapan backend, status database yang dilaporkan backend, dan ringkasan tenant.'},
 3:{state:'Data tenant',source:'GET /api/account/overview',description:'Menampilkan total domain dan domain aktif dari workspace. Status pending dan kedaluwarsa tidak ditebak bila API belum menyediakannya.'},
 4:{state:'Data tenant',source:'GET /api/account/members',description:'Daftar anggota hanya untuk workspace yang sedang diakses dan dibatasi oleh izin sesi.'},
 5:{state:'Menunggu integrasi billing',source:'Registrar / order ledger',description:'Grafik penjualan memerlukan catatan order yang tervalidasi, status pembayaran, refund, dan rekonsiliasi.'},
 6:{state:'Menunggu integrasi billing',source:'Payment provider + ledger',description:'Pendapatan belum dihitung dari keranjang atau estimasi. Diperlukan ledger pembayaran dan rekonsiliasi.'},
 7:{state:'Menunggu analytics',source:'Web analytics provider',description:'Trafik pengunjung memerlukan analytics yang dikonfigurasi, consent, dan kebijakan retensi.'},
 8:{state:'Menunggu DNS provider',source:'DNS provider API',description:'Statistik zona dan record memerlukan koneksi provider DNS dan otorisasi per domain.'},
 9:{state:'Menunggu certificate manager',source:'ACME / certificate provider',description:'Status SSL dan masa berlaku memerlukan inventory sertifikat yang disinkronkan dari backend.'},
 10:{state:'Menunggu hosting provider',source:'Hosting / compute metrics',description:'CPU, RAM, dan storage memerlukan agent atau API infrastruktur; browser tidak mengarang angka resource.'},
 11:{state:'Menunggu website monitor',source:'Website inventory + monitor',description:'Performa website membutuhkan daftar website dan pengukuran uptime/latency dari server.'},
 12:{state:'Menunggu server monitor',source:'Server agent / metrics API',description:'Status server memerlukan heartbeat, telemetry, dan pemeriksaan health dari infrastruktur.'},
 13:{state:'Menunggu inventory cloud',source:'Cloud inventory API',description:'Pemetaan resource hanya menampilkan layanan yang terdaftar dan dapat diverifikasi dari provider.'},
 14:{state:'Aktivitas tenant',source:'GET /api/account/overview',description:'Timeline aktivitas yang tersedia dari audit tenant. Riwayat lengkap memerlukan endpoint audit khusus.'},
 15:{state:'Aktivitas tenant',source:'GET /api/account/overview',description:'Aktivitas pengguna ditampilkan sesuai catatan yang diberikan API, tanpa membuka aktivitas tenant lain.'},
 16:{state:'Menunggu audit administrator',source:'Admin audit endpoint',description:'Aktivitas administrator memerlukan audit trail khusus dengan actor, role, target, dan correlation ID.'},
 17:{state:'Health check',source:'GET /health',description:'Health endpoint menguji keterjangkauan API. Ini bukan bukti seluruh layanan bisnis tersedia.'},
 18:{state:'Menunggu server monitor',source:'Server heartbeat API',description:'Kesehatan server produksi memerlukan heartbeat dan alarm dari server-side monitoring.'},
 19:{state:'Status yang dilaporkan API',source:'GET /health',description:'Menampilkan informasi database/storage bila disediakan backend. Health check tidak menggantikan backup-restore drill.'},
 20:{state:'Health check',source:'GET /health',description:'Memeriksa endpoint backend yang dikonfigurasi. Endpoint provider lain belum dianggap aktif.'},
 21:{state:'Registry REIC lokal',source:'dashboard/registry.json + 25 module bundles',description:'Status ini mengukur pemuatan registry dashboard dan definisi modul, bukan status runtime server-side.'},
 22:{state:'Menunggu announcement API',source:'Announcement service',description:'Pusat informasi siap menampilkan pengumuman tenant setelah sumber publikasi dan hak akses disediakan.'},
 23:{state:'Menunggu alert manager',source:'Monitoring / incident API',description:'Peringatan produksi harus berasal dari monitoring server, severity, timestamp, dan status acknowledgment.'},
 24:{state:'Laporan parsial',source:'Account overview + activity',description:'Ringkasan hanya berisi data yang tersedia. Laporan transaksi, pendapatan, dan trafik menunggu sumber masing-masing.'},
 25:{state:'Preferensi lokal',source:'localStorage perangkat ini',description:'Mengatur preferensi tampilan dashboard di perangkat ini. Sinkronisasi lintas perangkat memerlukan endpoint backend.'}
};
function detailContent(m){
 const c=account?.counts||{},logs=account?.recentActivity||[],s=specs[m.id]||{state:'Terdaftar',source:'REIC registry',description:m.function};
 let body='';
 if(m.id===1||m.id===2||m.id===24){
  body+=card('RINGKASAN TENANT','<div class="detail-metrics">'+metric('Domain aktif',account?num(c.activeDomains):'—','Sumber: account API')+metric('Seluruh domain',account?num(c.domains):'—','Sumber: account API')+metric('Membership',account?num(c.members):'—','Bukan jumlah seluruh akun platform')+metric('File metadata',account?num(c.files):'—','File Manager tenant')+'</div>',account?'DATA API':'LOGIN DIPERLUKAN');
  body+=card('KESEHATAN BACKEND','<p>'+(health?.ok?'Health endpoint merespons.':'Backend belum terhubung atau belum diuji.')+'</p><p class="muted">'+esc(health?.service||'')+' '+esc(health?.version||'')+'</p>',health?.ok?'RESPONS':'BELUM DIUJI');
 }
 if(m.id===3)body+=card('STATISTIK DOMAIN','<div class="detail-metrics">'+metric('Domain terdaftar',account?num(c.domains):'—','Total dalam tenant')+metric('Domain aktif',account?num(c.activeDomains):'—','Status aktif dari API')+metric('Pending','—','Belum tersedia dari API')+metric('Kedaluwarsa','—','Belum tersedia dari API')+'</div><p class="muted">Tidak ada status domain yang disimpulkan dari total domain.</p>',account?'DATA TENANT':'LOGIN DIPERLUKAN');
 if(m.id===4)body+=card('ANGGOTA WORKSPACE','<div class="detail-metrics">'+metric('Membership',account?num(c.members):'—','Jumlah keanggotaan tenant')+metric('Baris anggota',members.length?num(members.length):'—','Daftar API anggota')+'</div><div class="table-scroll"><table><thead><tr><th>NAMA</th><th>EMAIL</th><th>PERAN</th><th>STATUS</th></tr></thead><tbody>'+(members.map(x=>'<tr><td>'+esc(x.displayName)+'</td><td>'+esc(x.email)+'</td><td>'+esc(x.role)+'</td><td>'+esc(x.status)+'</td></tr>').join('')||'<tr><td colspan="4">Login dan pastikan endpoint anggota tersedia.</td></tr>')+'</tbody></table></div>',token()?'TENANT':'LOGIN DIPERLUKAN');
 if([14,15,16].includes(m.id))body+=card('LOG AKTIVITAS',''+(logs.length?'<div class="activity-list">'+logs.map(x=>'<div class="activity-row"><b>'+esc(x.action||'Aktivitas')+'</b><small>'+esc(x.resourceType||'')+' · '+esc(x.createdAt?new Date(x.createdAt).toLocaleString('id-ID'):'')+'</small></div>').join('')+'</div>':'<p class="muted">Belum ada catatan aktivitas dari API untuk sesi ini.</p>'),logs.length?'DATA API':'KOSONG');
 if(m.id===17||m.id===18||m.id===19||m.id===20||m.id===21){
  const state=m.id===21?(registry?'Registry termuat':'Registry belum termuat'):health?.ok?'Health API merespons':'Belum tersedia';
  const info=m.id===19?(health?.database||health?.storage||'Backend belum melaporkan status database/storage.'):m.id===21?(registry?registry.modules.length+' modul terdaftar · '+registry.physicalFiles+' entri file pada registry.':''):m.id===20?(health?.service||'Endpoint health belum merespons.'):m.id===18?'Server memerlukan heartbeat provider.':(health?.service||'');
  body+=card('STATUS PEMERIKSAAN','<div class="detail-metrics">'+metric('Status',state,'Tidak menyimpulkan status komponen lain')+metric('Informasi',info||'Belum ada data tambahan','Dari sumber yang terhubung')+'</div>',health?.ok||m.id===21&&registry?'TERSEDIA':'BELUM TERHUBUNG');
 }
 if(m.id===25){
  let p={};try{p=JSON.parse(localStorage.getItem(CONFIG_KEY)||'{}')}catch{}
  body+=card('PREFERENSI DASHBOARD','<form id="prefsForm" class="prefs-form"><label for="refreshEvery">Interval refresh (detik)</label><select id="refreshEvery"><option value="0">Manual saja</option><option value="30">30 detik</option><option value="60">60 detik</option><option value="300">5 menit</option></select><label class="checkline"><input id="compactMode" type="checkbox"> Tampilan ringkas</label><button class="primary" type="submit">SIMPAN PREFERENSI</button><output id="prefsResult"></output></form><p class="muted">Preferensi hanya tersimpan pada browser/perangkat ini; belum disinkronkan ke server.</p>','LOKAL');
 }
 if(m.id===22)body+=card('PUSAT INFORMASI','<p>Belum ada endpoint pengumuman yang terhubung. Informasi sistem resmi harus dipublikasikan melalui layanan announcement dengan pencatatan pembuat dan waktu publikasi.</p>', 'MENUNGGU API');
 if(m.id===23)body+=card('PUSAT PERINGATAN','<p>'+(health?.ok?'Tidak ada feed alert yang dikonfigurasi. Health check API merespons, tetapi bukan pemeriksaan seluruh layanan.':'Belum ada sumber monitoring yang terhubung.')+'</p>','MENUNGGU MONITORING');
 if([5,6,7,8,9,10,11,12,13].includes(m.id))body+=card('DATA PRODUKSI BELUM TERHUBUNG','<p>'+esc(s.description)+'</p><p class="muted">Provider: '+esc(s.source)+'. Tidak ada nilai contoh yang ditampilkan sebagai transaksi, pendapatan, trafik, DNS, SSL, hosting, website, server, atau resource produksi.</p>','INTEGRASI DIPERLUKAN');
 if(m.id===1)body+=card('PINTASAN OPERASIONAL','<div class="action-row"><button type="button" data-action="refresh">UJI KONEKSI</button><button type="button" data-action="registry">BUKA REGISTRY LOOKUP</button><a href="../enterprise/index.html">WORKSPACE ↗</a><a href="../cloud/index.html">CENTRAL CLOUD ↗</a></div>');
 if(m.id===2||m.id===24)body+=card('KETERSEDIAAN SUMBER','<p>Account API: '+(account?'tersedia':'belum terautentikasi')+' · Health API: '+(health?.ok?'merespons':'belum terverifikasi')+' · Registrar: menunggu provider · DNS: menunggu provider · Billing: menunggu provider.</p>');
 if(m.id>=351&&m.id<=375)body+='<div class="card"><div class="card-head"><h3>WORKSPACE BILLING TENANT</h3><span class="state-tag">API PERSISTEN</span></div><div id="billingWorkspace"></div></div>';
 const fileLinks=(m.files||[]).map(f=>'<a href="'+esc(m.path+f)+'" target="_blank" rel="noopener">'+esc(f)+'</a>').join(' · ');
 body+=card('FUNGSI & LAYOUT','<p>'+esc(m.function)+'.</p><p class="muted">'+esc(m.layout)+'</p>');
 body+=card('KONTRAK FILE MODUL','<div class="file-links">'+fileLinks+'</div><p class="muted">10 file fisik terdaftar untuk modul ini: dua REIC, dua REICSS, dua REICJS, dua REICDB, dan dua REICG.</p>');
 body+=card('SUMBER DATA & STATUS INTEGRASI','<p><b>'+esc(s.state)+'</b></p><p class="muted">'+esc(s.source)+'</p><p class="muted">'+(account?'Sesi akun tersedia untuk tenant yang sedang login.':'Login melalui Portal VendorDomain untuk mengakses data tenant.')+'</p>');
 return body;
}
async function loadBillingModule(module){
 const host=$('#billingModuleData');if(!host)return;
 if(!token()){host.innerHTML='<p class="muted">Login diperlukan untuk melihat data keuangan tenant.</p>';return}
 host.textContent='Memuat data tenant…';
 try{
  const data=await api('/billing/'+module.id),rows=data.records||[];
  host.innerHTML='<div class="table-scroll"><table><thead><tr><th>CATATAN</th><th>STATUS</th><th>NOMINAL</th><th>DIPERBARUI</th></tr></thead><tbody>'+
   (rows.map(r=>'<tr><td><b>'+esc(r.title)+'</b><small>'+esc(r.detail||'')+'</small></td><td>'+esc(r.status)+'</td><td>'+(r.amountMinor===null?'—':esc(Number(r.amountMinor).toLocaleString('id-ID',{style:'currency',currency:r.currency||'IDR'})))+'</td><td>'+esc(r.updatedAt?new Date(r.updatedAt).toLocaleString('id-ID'):'')+'</td></tr>').join('')||'<tr><td colspan="4">Belum ada catatan pada modul ini.</td></tr>')+'</tbody></table></div>';
  host.insertAdjacentHTML('beforeend','<form id="billingRecordForm" class="prefs-form"><h4>TAMBAH CATATAN MODUL</h4><label>Judul</label><input name="title" required maxlength="180"><label>Detail</label><input name="detail" maxlength="3000"><label>Nominal (IDR)</label><input name="amount" type="number" min="0" step="1"><button class="primary" type="submit">SIMPAN KE WORKSPACE TENANT</button><output id="billingRecordResult"></output></form>');
  $('#billingRecordForm').onsubmit=async e=>{e.preventDefault();const form=e.currentTarget,fd=new FormData(form),amount=String(fd.get('amount')||'').trim();try{await api('/billing/'+module.id,true,{method:'POST',body:JSON.stringify({title:fd.get('title'),detail:fd.get('detail'),...(amount?{amountMinor:Number(amount)}:{}),currency:'IDR',status:'draft'})});$('#billingRecordResult').textContent='Catatan tersimpan pada tenant aktif.';await loadBillingModule(module)}catch(err){$('#billingRecordResult').textContent=err.message}};
 }catch(error){host.textContent='Tidak dapat memuat data billing: '+error.message}
}

async function renderBilling(m){
 const id=m.id,host=$('#billingWorkspace');if(!host)return;
 host.innerHTML='<div class="detail-metrics"><div class="detail-metric"><small>STATUS BACKEND BILLING</small><strong id="billingState">MEMUAT</strong><span>Database tenant terautentikasi</span></div><div class="detail-metric"><small>RECORD MENU</small><strong id="billingCount">—</strong><span>Data tersimpan untuk menu '+id+'</span></div></div><div id="billingSummary"></div><form id="billingRecordForm" class="prefs-form"><label for="billingName">Nama / referensi</label><input id="billingName" maxlength="180" required placeholder="Nama layanan atau referensi"><label for="billingDetail">Keterangan</label><textarea id="billingDetail" maxlength="2000" rows="3" placeholder="Keterangan operasional"></textarea><label for="billingAmount">Nominal IDR (opsional, rupiah bulat)</label><input id="billingAmount" type="number" min="0" step="1" placeholder="Contoh: 2500000"><button class="primary" type="submit">SIMPAN RECORD TENANT</button><output id="billingResult"></output></form><div class="table-scroll"><table><thead><tr><th>NAMA / REFERENSI</th><th>STATUS</th><th>NOMINAL</th><th>WAKTU</th></tr></thead><tbody id="billingRows"><tr><td colspan="4">Memuat data...</td></tr></tbody></table></div>';
 const rows=$('#billingRows'),state=$('#billingState'),count=$('#billingCount'),result=$('#billingResult'),summary=$('#billingSummary');
 const request=async(path,method='GET',body)=>{const b=base();if(!b)throw Error('Backend API belum dikonfigurasi.');const headers={accept:'application/json',authorization:'Bearer '+token()};if(body!==undefined)headers['content-type']='application/json';const target=b+'/billing/'+path;const r=await fetch(target,{method,headers,body:body===undefined?undefined:JSON.stringify(body),cache:'no-store'});const d=await r.json().catch(()=>({error:'Respons API tidak valid.'}));if(!r.ok)throw Error(d.error||'HTTP '+r.status);return d};
 const load=async()=>{
  try{
   if([351,352,375].includes(id)){const d=await request('summary');const x=d.invoices||{};summary.innerHTML='<div class="detail-metrics">'+metric('Invoice',num(x.total||0),'Total tenant')+metric('Lunas',num(x.paid||0),'Status paid')+metric('Belum lunas',num(x.open||0),'Issued / pending / overdue')+metric('Pembayaran tercatat','Rp '+num(d.ledger?.received||0),'Ledger terverifikasi')+'</div>';}
   if(id===363){const d=await request('invoices');rows.innerHTML=(d.invoices||[]).map(x=>'<tr><td><b>'+esc(x.invoiceNumber)+'</b><br><small>'+esc(x.customerName)+'</small></td><td>'+esc(x.status)+'</td><td>Rp '+num(x.totalMinor)+'</td><td>'+esc(x.createdAt?new Date(x.createdAt).toLocaleString('id-ID'):'')+'</td></tr>').join('')||'<tr><td colspan="4">Belum ada invoice.</td></tr>';count.textContent=num(d.invoices?.length||0);state.textContent='TERHUBUNG';return;}
   if([365,366,367,368].includes(id)){const d=await request('payments');let p=d.payments||[];if(id===367)p=p.filter(x=>x.status==='pending');if(id===368)p=p.filter(x=>['settlement','capture'].includes(x.status));rows.innerHTML=p.map(x=>'<tr><td><b>'+esc(x.orderId)+'</b><br><small>'+esc(x.provider)+'</small></td><td>'+esc(x.status)+'</td><td>Rp '+num(x.amountMinor)+'</td><td>'+esc(x.createdAt?new Date(x.createdAt).toLocaleString('id-ID'):'')+'</td></tr>').join('')||'<tr><td colspan="4">Belum ada transaksi pembayaran tercatat.</td></tr>';count.textContent=num(p.length);state.textContent='TERHUBUNG';return;}
   const d=await request(String(id));const records=d.records||[];rows.innerHTML=records.map(x=>'<tr><td><b>'+esc(x.resourceName)+'</b><br><small>'+esc(x.detail||'')+'</small></td><td>'+esc(x.status)+'</td><td>'+(x.amountMinor===null?'—':'Rp '+num(x.amountMinor))+'</td><td>'+esc(x.createdAt?new Date(x.createdAt).toLocaleString('id-ID'):'')+'</td></tr>').join('')||'<tr><td colspan="4">Belum ada data. Tambahkan record operasional di atas.</td></tr>';count.textContent=num(records.length);state.textContent='TERHUBUNG';
  }catch(e){state.textContent='BELUM TERHUBUNG';count.textContent='—';rows.innerHTML='<tr><td colspan="4">'+esc(e.message)+'</td></tr>';summary.textContent='';}
 };
 const form=$('#billingRecordForm');
 if(id===363){
  form.innerHTML='<label for="invoiceCustomer">Nama pelanggan</label><input id="invoiceCustomer" maxlength="180" required><label for="invoiceEmail">Email pelanggan</label><input id="invoiceEmail" type="email" maxlength="254"><label for="invoiceDescription">Deskripsi item</label><input id="invoiceDescription" maxlength="240" required><label for="invoiceQuantity">Kuantitas</label><input id="invoiceQuantity" type="number" min="1" max="1000000" step="1" value="1" required><label for="invoicePrice">Harga satuan IDR</label><input id="invoicePrice" type="number" min="0" step="1" required><label for="invoiceTax">Pajak IDR</label><input id="invoiceTax" type="number" min="0" step="1" value="0"><button class="primary" type="submit">BUAT INVOICE</button><output id="billingResult"></output>';
  form.onsubmit=async e=>{e.preventDefault();try{const d=await request('invoices','POST',{customerName:$('#invoiceCustomer').value,customerEmail:$('#invoiceEmail').value,items:[{description:$('#invoiceDescription').value,quantity:Number($('#invoiceQuantity').value),unitPriceMinor:Number($('#invoicePrice').value)}],taxMinor:Number($('#invoiceTax').value)});$('#billingResult').textContent='Invoice '+d.invoice.invoiceNumber+' berhasil dibuat.';form.reset();await load();}catch(err){$('#billingResult').textContent=err.message;}};
 }else if(id===367){
  form.innerHTML='<label for="paymentInvoice">ID invoice</label><input id="paymentInvoice" required placeholder="UUID invoice"><button class="primary" type="submit">BUAT TAUTAN PEMBAYARAN</button><output id="billingResult"></output><p class="muted">Memerlukan MIDTRANS_SERVER_KEY di backend. Tidak ada transaksi contoh atau pembayaran simulasi.</p>';
  form.onsubmit=async e=>{e.preventDefault();try{const d=await request('payments','POST',{invoiceId:$('#paymentInvoice').value.trim()});$('#billingResult').innerHTML=d.redirectUrl?'Tautan pembayaran tersedia: <a href="'+esc(d.redirectUrl)+'" target="_blank" rel="noopener">BUKA MIDTRANS</a>':'Tautan pembayaran tidak tersedia.';await load();}catch(err){$('#billingResult').textContent=err.message;}};
 }else if(id===368){
  form.innerHTML='<p class="muted">Pembayaran berhasil hanya muncul setelah webhook penyedia pembayaran terverifikasi dan ledger diperbarui.</p>';
 }else{
  form.onsubmit=async e=>{e.preventDefault();const amount=$('#billingAmount').value;try{await request(String(id),'POST',{resourceName:$('#billingName').value.trim(),detail:$('#billingDetail').value.trim(),...(amount!==''?{amountMinor:Number(amount)}:{})});$('#billingResult').textContent='Record tersimpan di database tenant.';form.reset();await load();}catch(err){$('#billingResult').textContent=err.message;}};
 }
 await load();
}
function open(id){
 active=id;const m=registry?.modules.find(x=>x.id===id);if(!m)return;
 menu($('#filter').value);$('#title').textContent=m.name;$('#description').textContent=m.function;
 $('#body').innerHTML=detailContent(m);
 const workspace=m.workspacePath?'<div class="card"><div class="card-head"><h3>WORKSPACE AKTIF · '+esc(m.code)+'</h3><span class="state-tag">FILE REIC</span></div><p class="muted">Layout dan fungsi dijalankan dari file sistem modul. Data server tetap dibatasi ke tenant akun aktif.</p><a class="primary" style="display:inline-block;padding:11px 14px;text-decoration:none" href="'+esc(m.workspacePath)+'">BUKA WORKSPACE '+esc(m.code)+' ↗</a></div>':'';$('#body').insertAdjacentHTML('afterbegin',workspace);
 if(m.id>=351&&m.id<=375)renderBilling(m);
 const form=$('#prefsForm');if(form){let p={};try{p=JSON.parse(localStorage.getItem(CONFIG_KEY)||'{}')}catch{}$('#refreshEvery').value=String(p.refreshEvery??0);$('#compactMode').checked=!!p.compactMode;form.onsubmit=e=>{e.preventDefault();const next={refreshEvery:Number($('#refreshEvery').value),compactMode:$('#compactMode').checked};localStorage.setItem(CONFIG_KEY,JSON.stringify(next));document.body.classList.toggle('compact-dashboard',next.compactMode);$('#prefsResult').textContent='Preferensi tersimpan di perangkat ini.'}}
 $('#body').querySelectorAll('[data-action="refresh"]').forEach(b=>b.onclick=check);
 $('#body').querySelectorAll('[data-action="registry"]').forEach(b=>{$( '#registryQuery').focus();$('#registryQuery').scrollIntoView({behavior:'smooth',block:'center'})});
}
function renderMembers(){
 const body=$('#memberRows');if(!body)return;
 if(!token()){body.innerHTML='<tr><td colspan="4">Login melalui Portal VendorDomain untuk melihat anggota workspace.</td></tr>';return}
 body.innerHTML=members.map(m=>'<tr><td>'+esc(m.displayName)+'</td><td>'+esc(m.email)+'</td><td>'+esc(m.role)+'</td><td>'+esc(m.status)+'</td></tr>').join('')||'<tr><td colspan="4">Belum ada anggota.</td></tr>';
}
function renderActivity(){
 const host=$('#activityFeed');if(!host)return;const logs=account?.recentActivity||[];
 host.innerHTML=logs.map(x=>'<div class="activity-row"><b>'+esc(x.action||'aktivitas')+'</b><small>'+esc(x.resourceType||'')+' · '+esc(x.createdAt?new Date(x.createdAt).toLocaleString('id-ID'):'')+'</small></div>').join('')||'<p>Belum ada aktivitas tercatat.</p>';
}
async function check(){
 if(busy)return;busy=true;$('#refresh').disabled=true;
 const b=base();
 if(!b){health=null;account=null;members=[];$('#state').textContent='API BELUM DIATUR';$('#message').textContent='Atur backend HTTPS dari Portal VendorDomain. Statistik tenant memerlukan sesi login.';metricCards();renderMembers();renderActivity();if(registry)open(active);busy=false;$('#refresh').disabled=false;return}
 try{
  const r=await fetch(b+'/health',{cache:'no-store'}),d=await r.json().catch(()=>({error:'Respons health tidak valid.'}));
  if(!r.ok||!d.ok)throw Error(d.error||'Health check gagal');health=d;
  $('#state').textContent='API TERJANGKAU';$('#state').style.color='var(--cyan)';
  $('#message').textContent=(d.service||'Backend')+' · '+(d.version||'versi tidak dilaporkan')+' · '+(d.time?new Date(d.time).toLocaleString('id-ID'):'waktu tidak dilaporkan')+'. Health API merespons; status registrar, DNS, pembayaran, dan layanan lain harus diperiksa terpisah.';
  if(token()){const [a,m]=await Promise.all([api('/api/account/overview'),api('/api/account/members')]);account=a;members=m.members||[]}else{account=null;members=[]}
 }catch(e){health=null;account=null;members=[];$('#state').textContent='GAGAL / TIDAK TERSEDIA';$('#state').style.color='var(--red)';$('#message').textContent=e.message}
 metricCards();renderMembers();renderActivity();if(registry)open(active);
 busy=false;$('#refresh').disabled=false;
}
async function registryLookup(){
 const q=$('#registryQuery').value.trim(),out=$('#registryResult');$('#pandiWhois').classList.add('hide');if(!q)return;out.textContent='Menghubungi sumber registri…';
 try{
  if(/^(?:AS)?\d+$/i.test(q)){const r=await fetch('https://rdap.apnic.net/autnum/'+encodeURIComponent(q.replace(/^AS/i,'')),{headers:{accept:'application/rdap+json, application/json'}}),j=await r.json();if(!r.ok)throw Error(j.title||'Record ASN tidak ditemukan');out.textContent=JSON.stringify(j,null,2);return}
  if((/^[0-9a-f:.]+$/i.test(q)&&q.includes(':'))||/^(\d{1,3}\.){3}\d{1,3}$/.test(q)){const r=await fetch('https://rdap.apnic.net/ip/'+encodeURIComponent(q),{headers:{accept:'application/rdap+json, application/json'}}),j=await r.json();if(!r.ok)throw Error(j.title||'Record IP tidak ditemukan');out.textContent=JSON.stringify(j,null,2);return}
  const domain=q.toLowerCase().replace(/^https?:\/\//,'').split('/')[0].replace(/\.$/,'');
  if(!/^(?=.{1,253}$)([a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/.test(domain))throw Error('Masukkan domain lengkap, alamat IP, atau ASN yang valid.');
  if(domain.endsWith('.id')){out.textContent='Domain .id berada pada namespace registri Indonesia. Lanjutkan pencarian WHOIS resmi PANDI. Lookup ini tidak memeriksa transaksi atau ketersediaan pendaftaran.';$('#pandiWhois').classList.remove('hide');return}
  const response=await fetch('https://data.iana.org/rdap/dns.json',{cache:'no-store'});if(!response.ok)throw Error('IANA RDAP bootstrap tidak dapat diakses.');
  const b=await response.json(),matches=(b.services||[]).filter(x=>x[0].some(t=>domain===t||domain.endsWith('.'+t))).sort((a,b)=>Math.max(...b[0].map(t=>t.length))-Math.max(...a[0].map(t=>t.length)));
  if(!matches.length)throw Error('Tidak ditemukan server RDAP pada bootstrap IANA untuk domain ini.');
  let failure;for(const endpoint of matches[0][1]){try{const r=await fetch(endpoint.replace(/\/$/,'')+'/domain/'+encodeURIComponent(domain),{headers:{accept:'application/rdap+json, application/json'}}),j=await r.json();if(r.ok){out.textContent=JSON.stringify(j,null,2);return}failure=Error(j.title||'RDAP HTTP '+r.status)}catch(e){failure=e}}
  throw failure||Error('Server RDAP tidak merespons.');
 }catch(e){out.textContent='Lookup gagal: '+e.message+' Jika layanan sumber membatasi akses browser, gunakan tautan resmi registry/provider.'}
}
$('#filter').addEventListener('input',e=>menu(e.target.value));
$('#refresh').addEventListener('click',check);
$('#connect').addEventListener('click',()=>{$('#apiUrl').value=base();$('#result').textContent='';$('#dlg').showModal()});
$('#cancel').addEventListener('click',()=>$('#dlg').close());
$('#apiForm').addEventListener('submit',async e=>{e.preventDefault();try{const u=new URL($('#apiUrl').value.trim());if(u.protocol!=='https:'||u.username||u.password||u.search||u.hash)throw Error('Gunakan URL HTTPS tanpa kredensial atau query.');localStorage.setItem(API_KEY,u.href.replace(/\/+$/,''));await check();if(health)$('#dlg').close()}catch(err){$('#result').textContent=err.message}});
$('#registryLookup').addEventListener('click',registryLookup);$('#registryQuery').addEventListener('keydown',e=>{if(e.key==='Enter')registryLookup()});
fetch('./registry.json').then(r=>{if(!r.ok)throw Error('Registry tidak dapat dimuat');return r.json()}).then(d=>{if(!Array.isArray(d.modules)||d.modules.length<300)throw Error('Registry dashboard belum memuat seluruh 300 menu terdaftar.');registry=d;const requested=Number(new URLSearchParams(location.search).get('module'));if(Number.isInteger(requested)&&d.modules.some(m=>m.id===requested))active=requested;menu();open(active)}).catch(e=>$('#body').textContent=e.message);
metricCards();check();
})();