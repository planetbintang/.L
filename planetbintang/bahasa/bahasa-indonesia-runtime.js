/* PlanetBintang — Lapisan Bahasa Indonesia global.
 * Menerjemahkan teks antarmuka yang terlihat; tidak mengubah kode, API, URL, ID, atau nama berkas.
 */
(() => {
  'use strict';
  if (window.PBBAHASA && window.PBBAHASA.aktif) return;
  const kamus = {
    'Dashboard':'Dasbor','Overview':'Ringkasan','Home':'Beranda','Home page':'Halaman utama',
    'Settings':'Pengaturan','Configuration':'Konfigurasi','Control Center':'Pusat Kendali',
    'System Control Center':'Pusat Kendali Sistem','Universal System Control Center':'Pusat Kendali Sistem Universal',
    'Search':'Cari','Search…':'Cari…','Search...':'Cari...','Submit':'Kirim','Send':'Kirim',
    'Cancel':'Batal','Close':'Tutup','Open':'Buka','Save':'Simpan','Edit':'Ubah','Delete':'Hapus',
    'Remove':'Hapus','Add':'Tambah','Create':'Buat','Update':'Perbarui','Refresh':'Muat ulang',
    'Reload':'Muat ulang','Back':'Kembali','Next':'Berikutnya','Previous':'Sebelumnya',
    'Continue':'Lanjutkan','Confirm':'Konfirmasi','Apply':'Terapkan','Reset':'Atur ulang',
    'Clear':'Bersihkan','Filter':'Saring','Sort':'Urutkan','Upload':'Unggah','Download':'Unduh',
    'Import':'Impor','Export':'Ekspor','Copy':'Salin','Paste':'Tempel','Select':'Pilih',
    'Select all':'Pilih semua','Choose file':'Pilih berkas','Browse':'Jelajahi',
    'Loading':'Memuat','Loading...':'Sedang memuat…','Please wait':'Harap tunggu',
    'Ready':'Siap','Success':'Berhasil','Failed':'Gagal','Error':'Kesalahan','Warning':'Peringatan',
    'Information':'Informasi','Status':'Status','Details':'Rincian','Description':'Deskripsi',
    'Name':'Nama','Title':'Judul','Type':'Jenis','Category':'Kategori','Language':'Bahasa',
    'Version':'Versi','Date':'Tanggal','Time':'Waktu','Size':'Ukuran','Path':'Jalur',
    'File':'Berkas','Files':'Berkas','Folder':'Folder','Folders':'Folder','Directory':'Direktori',
    'File Manager':'Pengelola Berkas','File System':'Sistem Berkas','Storage':'Penyimpanan',
    'Library':'Pustaka','Indonesian Library':'Pustaka BI','Indonesian Language Library':'Pustaka BI',
    'Dictionary':'Kamus','Dictionary Center':'Pusat Kamus','KBBI Center':'Pusat KBBI',
    'Word':'Kata','Words':'Kata','Definition':'Definisi','Meaning':'Makna',
    'Example':'Contoh','Examples':'Contoh','Vocabulary':'Kosakata','Corpus':'Pustaka BI',
    'Corpus Builder':'Pembangun Pustaka BI','Corpus Index':'Indeks Pustaka BI',
    'Repositories':'Repositori','Repository':'Repositori','Applications':'Aplikasi','Application':'Aplikasi',
    'Features':'Fitur','Feature':'Fitur','Modules':'Modul','Module':'Modul','Services':'Layanan',
    'Service':'Layanan','System':'Sistem','Platform':'Platform','Workspace':'Ruang kerja',
    'Browser':'Peramban','Web Browser':'Peramban web','Terminal':'Terminal','Console':'Konsol',
    'Runtime':'Waktu jalan','Engine':'Mesin','Compiler':'Kompilator','Binary':'Biner',
    'Build':'Bangun','Builder':'Pembangun','Deploy':'Terapkan','Deployment':'Penerapan',
    'Workflow':'Alur kerja','Automation':'Otomatisasi','Automated':'Otomatis','Manual':'Manual',
    'Network':'Jaringan','Server':'Peladen','Database':'Basis data','Data':'Data',
    'API Gateway':'Gerbang API','API':'API','Token Manager':'Pengelola Token',
    'Domain Management':'Pengelolaan Domain','Hosting & Server':'Hosting dan Peladen',
    'Billing & Payment':'Penagihan dan Pembayaran','Users':'Pengguna','User':'Pengguna',
    'Permissions':'Izin','Permission':'Izin','Security':'Keamanan','Privacy':'Privasi',
    'Analytics':'Analitik','Monitoring':'Pemantauan','Logs':'Catatan aktivitas','Log':'Catatan',
    'Activity':'Aktivitas','History':'Riwayat','Overview':'Ringkasan',
    'Public':'Publik','Private':'Pribadi','All':'Semua','None':'Tidak ada',
    'Enabled':'Diaktifkan','Disabled':'Dinonaktifkan','Active':'Aktif','Inactive':'Tidak aktif',
    'Online':'Daring','Offline':'Luring','Connected':'Terhubung','Disconnected':'Terputus',
    'No data available':'Data tidak tersedia','No results found':'Hasil tidak ditemukan',
    'Something went wrong':'Terjadi kesalahan','Try again':'Coba lagi',
    'Username':'Nama pengguna','Password':'Kata sandi','Email':'Surel','Sign in':'Masuk',
    'Log in':'Masuk','Sign out':'Keluar','Log out':'Keluar','Register':'Daftar',
    'Account':'Akun','Profile':'Profil','Help':'Bantuan','Documentation':'Dokumentasi',
    'Support':'Dukungan','About':'Tentang','More':'Lainnya','Menu':'Menu',
    'Dashboard settings':'Pengaturan dasbor','System settings':'Pengaturan sistem',
    'Create new':'Buat baru','New file':'Berkas baru','New folder':'Folder baru',
    'File name':'Nama berkas','Folder name':'Nama folder','Save changes':'Simpan perubahan',
    'Discard changes':'Buang perubahan','Are you sure?':'Apakah Anda yakin?',
    'Last updated':'Terakhir diperbarui','Created at':'Dibuat pada','Updated at':'Diperbarui pada',
    'Choose an option':'Pilih salah satu opsi','No items found':'Tidak ada item ditemukan',
    'Items':'Item','Total':'Jumlah','Refresh data':'Segarkan data','View all':'Lihat semua',
    'Show more':'Tampilkan lebih banyak','Show less':'Tampilkan lebih sedikit',
    'Language settings':'Pengaturan bahasa','Indonesian':'Bahasa Indonesia',
    'English':'Bahasa Inggris','Automatic':'Otomatis','Use Indonesian':'Gunakan Bahasa Indonesia',
    'PlanetBintang System':'Sistem PlanetBintang','System Library':'Pustaka Sistem',
    'REIC Core':'Inti REIC','REIC Runtime':'Waktu Jalan REIC','File Manager':'Pengelola Berkas'
  };
  const padananKata = {
    'dashboard':'dasbor','overview':'ringkasan','home':'beranda','settings':'pengaturan',
    'control':'kendali','center':'pusat','system':'sistem','universal':'semesta',
    'search':'pencarian','submit':'kirim','send':'kirim','cancel':'batal','close':'tutup',
    'open':'buka','save':'simpan','edit':'ubah','delete':'hapus','remove':'hapus','add':'tambah',
    'create':'buat','update':'perbarui','refresh':'segarkan','reload':'muat ulang',
    'back':'kembali','next':'berikutnya','previous':'sebelumnya','continue':'lanjutkan',
    'confirm':'konfirmasi','apply':'terapkan','reset':'atur ulang','clear':'bersihkan',
    'filter':'saringan','sort':'urutkan','upload':'unggah','download':'unduh','import':'impor',
    'export':'ekspor','copy':'salin','paste':'tempel','select':'pilih','choose':'pilih',
    'browse':'jelajahi','loading':'memuat','please':'silakan','wait':'tunggu','ready':'siap',
    'success':'berhasil','failed':'gagal','failure':'kegagalan','error':'kesalahan',
    'warning':'peringatan','information':'informasi','details':'rincian','description':'keterangan',
    'name':'nama','title':'judul','type':'jenis','category':'kategori','language':'bahasa',
    'version':'versi','date':'tanggal','time':'waktu','size':'ukuran','path':'jalur',
    'file':'berkas','files':'berkas','folder':'folder','folders':'folder','directory':'direktori',
    'manager':'pengelola','storage':'penyimpanan','library':'pustaka','dictionary':'kamus',
    'word':'kata','words':'kata','definition':'definisi','meaning':'makna','example':'contoh',
    'examples':'contoh','vocabulary':'kosakata','repository':'repositori','repositories':'repositori',
    'application':'aplikasi','applications':'aplikasi','feature':'fitur','features':'fitur',
    'module':'modul','modules':'modul','service':'layanan','services':'layanan',
    'platform':'platform','workspace':'ruang kerja','browser':'peramban','terminal':'terminal',
    'console':'konsol','runtime':'waktu jalan','engine':'mesin','compiler':'kompilator',
    'binary':'biner','build':'bangun','builder':'pembangun','deploy':'terapkan',
    'deployment':'penerapan','workflow':'alur kerja','automation':'otomatisasi',
    'automated':'otomatis','network':'jaringan','server':'peladen','database':'basis data',
    'data':'data','gateway':'gerbang','token':'token','domain':'domain','hosting':'hosting',
    'billing':'penagihan','payment':'pembayaran','user':'pengguna','users':'pengguna',
    'permission':'izin','permissions':'izin','security':'keamanan','privacy':'privasi',
    'analytics':'analitik','monitoring':'pemantauan','logs':'catatan','log':'catatan',
    'activity':'aktivitas','history':'riwayat','public':'publik','private':'pribadi',
    'all':'semua','none':'tidak ada','enabled':'diaktifkan','disabled':'dinonaktifkan',
    'active':'aktif','inactive':'tidak aktif','online':'daring','offline':'luring',
    'connected':'terhubung','disconnected':'terputus','available':'tersedia',
    'unavailable':'tidak tersedia','result':'hasil','results':'hasil','item':'butir',
    'items':'butir','total':'jumlah','count':'jumlah','show':'tampilkan','hide':'sembunyikan',
    'more':'lainnya','less':'lebih sedikit','view':'lihat','list':'daftar','grid':'kisi',
    'table':'tabel','row':'baris','column':'kolom','page':'halaman','pages':'halaman',
    'menu':'menu','navigation':'navigasi','sidebar':'bilah samping','header':'kepala',
    'footer':'kaki','content':'isi','message':'pesan','notification':'pemberitahuan',
    'notifications':'pemberitahuan','alert':'peringatan','help':'bantuan','support':'dukungan',
    'documentation':'dokumentasi','about':'tentang','profile':'profil','account':'akun',
    'username':'nama pengguna','password':'kata sandi','email':'surel','sign':'masuk',
    'login':'masuk','logout':'keluar','register':'daftar','administrator':'administrator',
    'admin':'admin','guest':'tamu','owner':'pemilik','role':'peran','roles':'peran',
    'permission':'izin','access':'akses','denied':'ditolak','granted':'diberikan',
    'required':'wajib','optional':'opsional','invalid':'tidak valid','valid':'valid',
    'empty':'kosong','full':'penuh','new':'baru','old':'lama','current':'saat ini',
    'latest':'terbaru','first':'pertama','last':'terakhir','start':'mulai','stop':'hentikan',
    'pause':'jeda','resume':'lanjutkan','run':'jalankan','execute':'eksekusi',
    'process':'proses','processing':'pemrosesan','complete':'selesai','completed':'diselesaikan',
    'pending':'tertunda','queued':'dalam antrean','running':'berjalan','stopped':'dihentikan',
    'failed':'gagal','retry':'coba lagi','again':'lagi','test':'uji','testing':'pengujian',
    'sample':'contoh','demo':'peragaan','preview':'pratinjau','production':'produksi',
    'development':'pengembangan','environment':'lingkungan','source':'sumber',
    'target':'sasaran','destination':'tujuan','origin':'asal','input':'masukan',
    'output':'keluaran','result':'hasil','code':'kode','syntax':'sintaks','command':'perintah',
    'commands':'perintah','keyword':'kata kunci','variable':'variabel','function':'fungsi',
    'class':'kelas','object':'objek','method':'metode','property':'properti',
    'properties':'properti','parameter':'parameter','argument':'argumen','return':'kembalikan',
    'true':'benar','false':'salah','null':'kosong','undefined':'tak terdefinisi',
    'and':'dan','or':'atau','not':'bukan','yes':'ya','no':'tidak','on':'aktif','off':'nonaktif',
    'with':'dengan','without':'tanpa','from':'dari','to':'ke','for':'untuk','by':'oleh',
    'of':'dari','in':'di','into':'ke dalam','at':'pada','as':'sebagai','is':'adalah',
    'are':'adalah','was':'adalah','were':'adalah','be':'menjadi','can':'dapat',
    'cannot':'tidak dapat','must':'harus','should':'sebaiknya','will':'akan',
    'welcome':'selamat datang','hello':'halo','thank':'terima kasih','thanks':'terima kasih',
    'please':'silakan','try':'coba','again':'lagi','choose':'pilih','select':'pilih',
    'language':'bahasa','indonesian':'bahasa Indonesia','english':'bahasa Inggris'
  };
  const atribut = ['placeholder','title','aria-label','aria-description','alt'];
  const terlindungi = 'SCRIPT,STYLE,NOSCRIPT,TEXTAREA,CODE,PRE,KBD,SAMP,SVG';
  const normal = s => String(s).replace(/\s+/g,' ').trim();
  function terjemahkanNilai(value) {
    const key = normal(value);
    if (!key) return value;
    if (Object.prototype.hasOwnProperty.call(kamus,key)) {
      const translated=kamus[key];
      if (value === value.toUpperCase()) return translated.toLocaleUpperCase('id-ID');
      if (value === value.toLowerCase()) return translated.toLocaleLowerCase('id-ID');
      return translated;
    }
    const frasa=Object.keys(kamus).sort((a,b)=>b.length-a.length);
    let hasil=String(value);
    for (const sumber of frasa) {
      const tujuan=kamus[sumber];
      const pola=sumber.replace(/[.*+?^${}()|[\]\\]/g,'\\  function terjemahkanNilai(value) {
    const key = normal(value);
    if (!key || !Object.prototype.hasOwnProperty.call(kamus,key)) return value;
    const translated = kamus[key];
    if (value === value.toUpperCase()) return translated.toLocaleUpperCase('id-ID');
    if (value === value.toLowerCase()) return translated.toLocaleLowerCase('id-ID');
    return translated;
  }');
      hasil=hasil.replace(new RegExp('(^|[^\\p{L}\\p{N}_])('+pola+')(?=$|[^\\p{L}\\p{N}_])','giu'),
        (utuh,batas,kata)=>batas+(kata===kata.toUpperCase()?tujuan.toLocaleUpperCase('id-ID'):kata===kata.toLowerCase()?tujuan.toLocaleLowerCase('id-ID'):tujuan));
    }
    const kata=Object.keys(padananKata).sort((a,b)=>b.length-a.length);
    for (const sumber of kata) {
      const tujuan=padananKata[sumber];
      const pola=sumber.replace(/[.*+?^${}()|[\]\\]/g,'\\  function terjemahkanNilai(value) {
    const key = normal(value);
    if (!key || !Object.prototype.hasOwnProperty.call(kamus,key)) return value;
    const translated = kamus[key];
    if (value === value.toUpperCase()) return translated.toLocaleUpperCase('id-ID');
    if (value === value.toLowerCase()) return translated.toLocaleLowerCase('id-ID');
    return translated;
  }');
      hasil=hasil.replace(new RegExp('(^|[^\\p{L}\\p{N}_])('+pola+')(?=$|[^\\p{L}\\p{N}_])','giu'),
        (utuh,batas,k)=>batas+(k===k.toUpperCase()?tujuan.toLocaleUpperCase('id-ID'):k===k.toLowerCase()?tujuan.toLocaleLowerCase('id-ID'):tujuan));
    }
    return hasil;
  }
  function proses(root=document) {
    if (!root || root.nodeType === 1 && root.closest?.('[data-pb-bahasa="off"]')) return;
    const doc = root.ownerDocument || document;
    const walker = doc.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        const p=node.parentElement;
        if (!p || p.closest(terlindungi) || p.closest('[data-pb-bahasa="off"]')) return NodeFilter.FILTER_REJECT;
        if (!normal(node.nodeValue)) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    const nodes=[]; while(walker.nextNode()) nodes.push(walker.currentNode);
    for (const node of nodes) {
      const old=node.nodeValue, next=terjemahkanNilai(old);
      if (next !== old) node.nodeValue=next;
    }
    const elements = root.nodeType===1 ? [root,...root.querySelectorAll('*')] : root.querySelectorAll('*');
    for (const el of elements) {
      if (el.closest?.(terlindungi) || el.closest?.('[data-pb-bahasa="off"]')) continue;
      for (const attr of atribut) if (el.hasAttribute(attr)) {
        const old=el.getAttribute(attr), next=terjemahkanNilai(old);
        if (next!==old) el.setAttribute(attr,next);
      }
    }
  }
  const api = {
    aktif:true, bahasa:'id-ID', kamus,
    terjemahkan:proses,
    daftarkan(padanan){ if (padanan && typeof padanan==='object') Object.assign(kamus,padanan); proses(); },
    setBahasa(kode='id-ID'){ this.bahasa=kode; document.documentElement.lang=kode; if(kode==='id-ID')proses(); },
    padanan(teks){ return terjemahkanNilai(teks); }
  };
  window.PBBAHASA=api;
  document.documentElement.lang='id';
  if (document.readyState==='loading') document.addEventListener('DOMContentLoaded',()=>proses(),{once:true});
  else proses();
  const observer=new MutationObserver(records=>{
    for(const record of records) {
      if(record.type==='childList') record.addedNodes.forEach(node=>{
        if(node.nodeType===Node.ELEMENT_NODE || node.nodeType===Node.TEXT_NODE) proses(node);
      });
      else if(record.type==='characterData') proses(record.target.parentElement || document);
    }
  });
  observer.observe(document.documentElement,{subtree:true,childList:true,characterData:true});
  window.dispatchEvent(new CustomEvent('pb:bahasa-siap',{detail:{bahasa:'id-ID'}}));
})();
