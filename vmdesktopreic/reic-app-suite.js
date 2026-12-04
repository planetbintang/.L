(()=>{'use strict';
const groups={
'Sistem & Pengaturan':['Pusat Kontrol','Preferensi Desktop','Pengelola Perangkat','Monitor Sistem','Pengelola Proses','Layanan Sistem','Pengelola Pengguna','Akun & Profil','Pusat Notifikasi','Pemulihan Sistem'],
'Berkas & Penyimpanan':['File Manager Pro','REIC Explorer Pro','Pencarian Berkas','Pengelola Arsip','Pembersih Penyimpanan','Analisis Disk','Sinkronisasi Berkas','Backup Center','Pemulihan Berkas','Berbagi Berkas'],
'Produktivitas':['Dokumen REIC','Pengolah Kata','Spreadsheet','Presentasi','Catatan','Daftar Tugas','Kalender','Agenda Harian','Manajemen Proyek','Papan Kanban'],
'Internet & Komunikasi':['REIC Browser','Email Client','Kontak','Pesan','Konferensi Video','Feed Reader','Unduhan','Pengelola Kata Sandi','Bookmark Manager','Transfer File'],
'Pengembangan':['Code Studio','Editor Teks','IDE REIC','Terminal','Git Client','API Workbench','JSON Studio','Markdown Editor','Debugger','Build Manager'],
'Web & Infrastruktur':['VendorDomain','Web Server','Domain Center','DNS Manager','SSL Manager','Hosting Manager','Database Admin','Cloud Console','Container Manager','Virtual Machine','Deployment Center'],
'Jaringan':['Network Monitor','Wi-Fi Manager','LAN Scanner','IP Calculator','DNS Lookup','Ping Tool','Route Inspector','Bandwidth Monitor','Firewall Console','VPN Manager'],
'Keamanan':['Security Center','Permission Manager','Audit Log','Integrity Checker','Malware Scan Center','Encryption Studio','Certificate Manager','Access Control','Privacy Dashboard','Incident Response'],
'Grafis & Desain':['REIC Paint','Image Editor','Vector Studio','Photo Viewer','Screenshot Tool','Color Picker','Icon Studio','UI Designer','Diagram Studio','3D Viewer'],
'Audio & Musik':['Audio Player','Music Library','Voice Recorder','Audio Editor','Sound Mixer','Podcast Studio','Metronome','Playlist Manager','Text to Speech','Audio Converter'],
'Video & Kamera':['Video Player','Video Editor','Media Converter','Screen Recorder','Webcam Studio','Subtitle Editor','Video Library','GIF Studio','Streaming Studio','Storyboard'],
'Data & Analitik':['Data Explorer','CSV Studio','Chart Builder','Analytics Dashboard','Log Analyzer','Report Studio','Query Workbench','Data Importer','Data Exporter','Statistics Lab'],
'Pendidikan & Riset':['E-Book Reader','PDF Reader','PDF Annotator','Research Notebook','Flashcards','Language Trainer','Math Lab','Citation Manager','Study Planner','Knowledge Base'],
'Utilitas':['Calculator','Unit Converter','Clock','Alarm','Stopwatch','World Clock','Clipboard Manager','QR Studio','Barcode Reader','System Information'],
'Game & Hiburan':['Game Center','Puzzle Lab','Chess Board','Sudoku','Gamepad Tester','Wallpaper Studio','Comic Reader','Radio Player','Trivia','Relaxation Timer']
};
const descriptions={
'Sistem & Pengaturan':'Kelola komponen desktop, preferensi, proses, dan status sesi REIC.',
'Berkas & Penyimpanan':'Kelola ruang kerja, dokumen, arsip, pencarian, dan cadangan lokal.',
'Produktivitas':'Buat dan atur dokumen, catatan, jadwal, tugas, serta proyek.',
'Internet & Komunikasi':'Kelola komunikasi, tautan, unduhan, kontak, dan transfer.',
'Pengembangan':'Ruang kerja untuk menulis, memeriksa, dan mengelola kode serta API.',
'Web & Infrastruktur':'Kelola konfigurasi web, domain, server, database, dan deployment.',
'Jaringan':'Peralatan pemeriksaan jaringan dan informasi konektivitas.',
'Keamanan':'Pusat pemeriksaan, kebijakan akses, audit, dan perlindungan data.',
'Grafis & Desain':'Ruang kerja visual untuk gambar, ikon, warna, dan rancangan antarmuka.',
'Audio & Musik':'Kelola pustaka audio, rekaman, dan pekerjaan suara.',
'Video & Kamera':'Kelola pemutaran, pustaka, rekaman, dan penyuntingan video.',
'Data & Analitik':'Impor, telaah, olah, dan sajikan data.',
'Pendidikan & Riset':'Baca, catat, pelajari, dan kelola bahan penelitian.',
'Utilitas':'Peralatan praktis untuk perhitungan, waktu, dan tugas harian.',
'Game & Hiburan':'Pusat permainan ringan dan hiburan desktop.'
};
const apps=[];Object.entries(groups).forEach(([category,names])=>names.forEach((name,i)=>apps.push({id:'reic-'+String(apps.length+1).padStart(3,'0'),name,category,description:descriptions[category],icon:['▣','◈','⌘','◎','▤','◇','⌁','◉','✧','▦'][i]})));
const root=document.querySelector('.desktop-stage');if(!root)return;
const host=document.createElement('div');host.id='reic-app-host';root.append(host);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function launch(name){const app=apps.find(x=>x.name===name);if(!app)return false;
if(document.querySelector('[data-reic-app="'+app.id+'"]'))return true;
const win=document.createElement('section');win.className='reic-app-window'+(name==='VendorDomain'?' reic-vendordomain-window':'');win.dataset.reicApp=app.id;
if(name==='VendorDomain'){
win.innerHTML='<header class="reic-app-title"><span>◈ &nbsp;VENDORDOMAIN · ENTERPRISE CONTROL CENTER</span><nav><button data-minimize aria-label="Minimalkan">−</button><button data-close-app aria-label="Tutup">×</button></nav></header><div class="reic-vendordomain-frame"><iframe title="VendorDomain Enterprise Control Center" src="../vendordomain/dashboard/index.html" loading="eager" allow="clipboard-read; clipboard-write; fullscreen" referrerpolicy="strict-origin-when-cross-origin"></iframe></div>';
host.append(win);
win.querySelector('[data-close-app]').onclick=()=>win.remove();
win.querySelector('[data-minimize]').onclick=()=>win.classList.toggle('is-minimized');
win.addEventListener('pointerdown',()=>{host.querySelectorAll('.reic-app-window').forEach(x=>x.style.zIndex='1');win.style.zIndex='2';});
return true;
}
win.innerHTML='<header class="reic-app-title"><span>'+esc(app.icon)+' &nbsp;'+esc(app.name)+'</span><nav><button data-minimize aria-label="Minimalkan">−</button><button data-close-app aria-label="Tutup">×</button></nav></header><div class="reic-app-meta">'+esc(app.category.toUpperCase())+' · REIC DESKTOP APP</div><div class="reic-app-body"><h2>'+esc(app.name)+'</h2><p>'+esc(app.description)+'</p><div class="reic-app-toolbar"><button data-new>BARU</button><button data-save>SIMPAN</button><button data-export>EKSPOR TXT</button><span data-state>Siap digunakan</span></div><textarea aria-label="Area kerja '+esc(app.name)+'" placeholder="Mulai bekerja di '+esc(app.name)+'…"></textarea><div class="reic-app-foot">Penyimpanan lokal browser · Data contoh tidak dikirim ke server</div></div>';
host.append(win);const area=win.querySelector('textarea'),key='reic.app.'+app.id;area.value=localStorage.getItem(key)||'';
win.querySelector('[data-close-app]').onclick=()=>win.remove();
win.querySelector('[data-minimize]').onclick=()=>{win.classList.toggle('is-minimized');};
win.querySelector('[data-save]').onclick=()=>{localStorage.setItem(key,area.value);win.querySelector('[data-state]').textContent='Tersimpan di perangkat';};
win.querySelector('[data-new]').onclick=()=>{if(!area.value||confirm('Kosongkan area kerja ini?')){area.value='';area.focus();}};
win.querySelector('[data-export]').onclick=()=>{const blob=new Blob([area.value],{type:'text/plain;charset=utf-8'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=app.id+'.txt';a.click();URL.revokeObjectURL(url);};
win.addEventListener('pointerdown',()=>{host.querySelectorAll('.reic-app-window').forEach(x=>x.style.zIndex='1');win.style.zIndex='2';});
return true;
}
document.addEventListener('reic:launch',e=>{if(window.PB_REIC?.openApp)return;launch(e.detail&&e.detail.name)});
window.REICAppSuite=Object.freeze({apps:Object.freeze(apps),launch,count:apps.length,categories:Object.keys(groups)});
})();