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
  const atribut = ['placeholder','title','aria-label','aria-description','alt'];
  const terlindungi = 'SCRIPT,STYLE,NOSCRIPT,TEXTAREA,CODE,PRE,KBD,SAMP,SVG';
  const normal = s => String(s).replace(/\s+/g,' ').trim();
  function terjemahkanNilai(value) {
    const key = normal(value);
    if (!key || !Object.prototype.hasOwnProperty.call(kamus,key)) return value;
    const translated = kamus[key];
    if (value === value.toUpperCase()) return translated.toLocaleUpperCase('id-ID');
    if (value === value.toLowerCase()) return translated.toLocaleLowerCase('id-ID');
    return translated;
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
