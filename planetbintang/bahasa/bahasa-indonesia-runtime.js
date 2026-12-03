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
  Object.assign(padananKata, {
    'overview':'ikhtisar','dashboard':'dasbor','workspace':'ruang kerja','workspaces':'ruang kerja',
    'performance':'kinerja','performances':'kinerja','speed':'kecepatan','memory':'memori',
    'processor':'prosesor','cpu':'prosesor','gpu':'prosesor grafis','disk':'cakram',
    'drive':'penggerak','partition':'partisi','filesystem':'sistem berkas','filemanager':'pengelola berkas',
    'uploading':'mengunggah','downloading':'mengunduh','saving':'menyimpan','saved':'tersimpan',
    'deleted':'dihapus','removed':'dihapus','created':'dibuat','updated':'diperbarui',
    'edited':'diubah','added':'ditambahkan','selected':'dipilih','selection':'pilihan',
    'selecting':'memilih','choose':'pilih','chosen':'terpilih','searching':'mencari',
    'searches':'pencarian','keyword':'kata kunci','keywords':'kata kunci','query':'kueri',
    'filtering':'penyaringan','filtered':'tersaring','sorting':'pengurutan','sorted':'terurut',
    'ascending':'menaik','descending':'menurun','ascendingorder':'urutan menaik',
    'descendingorder':'urutan menurun','start':'mulai','started':'dimulai','starting':'memulai',
    'stop':'hentikan','stopped':'dihentikan','stopping':'menghentikan','restart':'mulai ulang',
    'restarting':'memulai ulang','shutdown':'matikan','power':'daya','on':'aktif','off':'nonaktif',
    'enable':'aktifkan','disable':'nonaktifkan','enabled':'diaktifkan','disabled':'dinonaktifkan',
    'install':'pasang','installing':'memasang','installed':'terpasang','uninstall':'hapus pemasangan',
    'upgrade':'tingkatkan','upgrading':'meningkatkan','upgraded':'ditingkatkan',
    'update':'perbarui','updating':'memperbarui','updated':'diperbarui',
    'backup':'cadangan','backups':'cadangan','restore':'pulihkan','restoring':'memulihkan',
    'restored':'dipulihkan','recovery':'pemulihan','recover':'pulihkan',
    'connect':'hubungkan','connecting':'menghubungkan','connected':'terhubung',
    'disconnect':'putuskan','disconnected':'terputus','connection':'koneksi',
    'networking':'jaringan','internet':'internet','wireless':'nirkabel','wired':'berkabel',
    'ethernet':'ethernet','address':'alamat','port':'porta','ports':'porta','protocol':'protokol',
    'request':'permintaan','requests':'permintaan','response':'tanggapan','responses':'tanggapan',
    'responsecode':'kode tanggapan','statuscode':'kode status','timeout':'waktu habis',
    'retry':'coba ulang','retries':'percobaan ulang','attempt':'percobaan','attempts':'percobaan',
    'authentication':'autentikasi','authorization':'otorisasi','authenticate':'autentikasi',
    'authorize':'beri otorisasi','credential':'kredensial','credentials':'kredensial',
    'session':'sesi','sessions':'sesi','cookie':'kuki','cookies':'kuki',
    'cache':'tembolok','caching':'penembolokan','cached':'tersimpan di tembolok',
    'queue':'antrean','queues':'antrean','queued':'dalam antrean','job':'tugas','jobs':'tugas',
    'task':'tugas','tasks':'tugas','schedule':'jadwal','scheduled':'terjadwal',
    'scheduler':'penjadwal','trigger':'pemicu','triggers':'pemicu','event':'peristiwa',
    'events':'peristiwa','listener':'pendengar','listeners':'pendengar','handler':'penangan',
    'handlers':'penangan','callback':'fungsi panggil balik','callbacks':'fungsi panggil balik',
    'response':'tanggapan','request':'permintaan','payload':'muatan','header':'tajuk',
    'headers':'tajuk','body':'isi','endpoint':'titik akhir','endpoints':'titik akhir',
    'route':'rute','routes':'rute','routing':'perutean','router':'perute',
    'template':'templat','templates':'templat','theme':'tema','themes':'tema',
    'style':'gaya','styles':'gaya','stylesheet':'lembar gaya','layout':'tata letak',
    'layouts':'tata letak','design':'rancangan','designer':'perancang','color':'warna',
    'colour':'warna','background':'latar','foreground':'latar depan','border':'batas',
    'shadow':'bayangan','font':'huruf','fonts':'huruf','size':'ukuran','width':'lebar',
    'height':'tinggi','margin':'jarak luar','padding':'jarak dalam','spacing':'spasi',
    'alignment':'perataan','align':'ratakan','left':'kiri','right':'kanan','top':'atas',
    'bottom':'bawah','center':'tengah','middle':'tengah','horizontal':'mendatar',
    'vertical':'tegak','responsive':'adaptif','mobile':'seluler','desktop':'komputer',
    'tablet':'tablet','screen':'layar','display':'tampilan','window':'jendela',
    'windows':'jendela','panel':'panel','panels':'panel','widget':'komponen mini',
    'widgets':'komponen mini','component':'komponen','components':'komponen',
    'element':'elemen','elements':'elemen','button':'tombol','buttons':'tombol',
    'input':'masukan','inputs':'masukan','textarea':'area teks','label':'label',
    'labels':'label','placeholder':'teks petunjuk','tooltip':'teks bantuan',
    'modal':'jendela dialog','dialog':'dialog','popup':'jendela sembul',
    'dropdown':'menu tarik turun','tab':'tab','tabs':'tab','accordion':'akordeon',
    'carousel':'karusel','slider':'penggeser','checkbox':'kotak centang',
    'radio':'pilihan tunggal','toggle':'sakelar','switch':'sakelar',
    'submit':'kirim','reset':'atur ulang','validation':'validasi','validate':'validasi',
    'validated':'tervalidasi','required':'wajib','optional':'opsional','mandatory':'wajib',
    'field':'kolom','fields':'kolom','form':'formulir','forms':'formulir',
    'placeholder':'teks petunjuk','empty':'kosong','blank':'kosong','filled':'terisi',
    'success':'berhasil','successful':'berhasil','failure':'kegagalan','failed':'gagal',
    'error':'kesalahan','errors':'kesalahan','warning':'peringatan','warnings':'peringatan',
    'notice':'pemberitahuan','notices':'pemberitahuan','alert':'peringatan',
    'alerts':'peringatan','info':'informasi','information':'informasi',
    'debug':'awakutu','debugging':'pengawakutuan','trace':'lacak','tracing':'pelacakan',
    'log':'catatan','logs':'catatan','logging':'pencatatan','logger':'pencatat',
    'report':'laporan','reports':'laporan','summary':'ringkasan','statistics':'statistik',
    'statistic':'statistik','metric':'metrik','metrics':'metrik','chart':'bagan',
    'charts':'bagan','graph':'grafik','graphs':'grafik','diagram':'diagram',
    'exporting':'mengekspor','importing':'mengimpor','exported':'diekspor','imported':'diimpor',
    'downloaded':'diunduh','uploaded':'diunggah','uploading':'mengunggah',
    'browse':'jelajahi','browsing':'menjelajah','explore':'jelajahi','explorer':'penjelajah',
    'discover':'temukan','discovery':'penemuan','find':'temukan','found':'ditemukan',
    'notfound':'tidak ditemukan','missing':'tidak ditemukan','unknown':'tidak dikenal',
    'untitled':'tanpa judul','unnamed':'tanpa nama','untouched':'belum diubah',
    'draft':'draf','published':'diterbitkan','publish':'terbitkan','publishing':'menerbitkan',
    'release':'rilis','released':'dirilis','versioning':'pengelolaan versi',
    'changelog':'catatan perubahan','changes':'perubahan','change':'ubah',
    'compare':'bandingkan','comparison':'perbandingan','diff':'perbedaan',
    'merge':'gabungkan','merged':'digabungkan','branch':'cabang','branches':'cabang',
    'commit':'komit','commits':'komit','push':'kirim perubahan','pull':'ambil perubahan',
    'clone':'klon','cloning':'mengklon','fork':'garpu','repository':'repositori',
    'repositories':'repositori','issue':'masalah','issues':'masalah','ticket':'tiket',
    'tickets':'tiket','bug':'galat','bugs':'galat','fix':'perbaiki','fixed':'diperbaiki',
    'patch':'tambalan','hotfix':'perbaikan cepat','feature':'fitur','features':'fitur',
    'enhancement':'peningkatan','improvement':'penyempurnaan','improvements':'penyempurnaan',
    'roadmap':'peta jalan','milestone':'tonggak','milestones':'tonggak',
    'tasklist':'daftar tugas','checklist':'daftar periksa','todo':'perlu dikerjakan',
    'done':'selesai','doing':'sedang dikerjakan','blocked':'terhambat',
    'progress':'kemajuan','percentage':'persentase','completed':'rampung',
    'incomplete':'belum selesai','remaining':'tersisa','elapsed':'berlalu',
    'duration':'durasi','estimate':'perkiraan','estimated':'diperkirakan',
    'minute':'menit','minutes':'menit','hour':'jam','hours':'jam','day':'hari','days':'hari',
    'week':'pekan','weeks':'pekan','month':'bulan','months':'bulan','year':'tahun','years':'tahun',
    'today':'hari ini','yesterday':'kemarin','tomorrow':'besok','now':'sekarang',
    'never':'tidak pernah','always':'selalu','sometimes':'terkadang','often':'sering',
    'before':'sebelum','after':'sesudah','during':'selama','until':'hingga','since':'sejak',
    'between':'di antara','inside':'di dalam','outside':'di luar','above':'di atas','below':'di bawah',
    'greater':'lebih besar','smaller':'lebih kecil','equal':'sama','equals':'sama dengan',
    'contains':'memuat','starts':'dimulai','ends':'diakhiri','matches':'cocok',
    'is':'adalah','are':'adalah','was':'adalah','were':'adalah','be':'menjadi',
    'has':'memiliki','have':'memiliki','had':'telah memiliki','do':'lakukan','does':'melakukan',
    'did':'telah melakukan','can':'dapat','could':'dapat','may':'boleh','might':'mungkin',
    'must':'harus','should':'sebaiknya','would':'akan','will':'akan',
    'not':'tidak','no':'tidak','yes':'ya','and':'dan','or':'atau','but':'tetapi',
    'if':'jika','else':'selain','then':'maka','when':'ketika','where':'di mana',
    'what':'apa','which':'yang mana','who':'siapa','why':'mengapa','how':'bagaimana',
    'your':'Anda','you':'Anda','we':'kami','our':'kami','they':'mereka','their':'mereka',
    'this':'ini','that':'itu','these':'ini','those':'itu','each':'setiap','every':'setiap',
    'other':'lainnya','another':'lainnya','same':'sama','different':'berbeda',
    'new':'baru','old':'lama','latest':'terbaru','current':'saat ini','previous':'sebelumnya',
    'next':'berikutnya','first':'pertama','last':'terakhir','all':'semua','any':'apa pun',
    'some':'beberapa','many':'banyak','few':'sedikit','more':'lebih banyak','less':'lebih sedikit',
    'free':'gratis','paid':'berbayar','price':'harga','cost':'biaya','amount':'jumlah',
    'total':'jumlah','subtotal':'jumlah sementara','tax':'pajak','discount':'potongan harga',
    'invoice':'tagihan','receipt':'bukti pembayaran','balance':'saldo','credit':'kredit',
    'debit':'debit','currency':'mata uang','method':'metode','methods':'metode',
    'automatic':'otomatis','automatically':'secara otomatis','manual':'manual',
    'default':'bawaan','custom':'khusus','customize':'sesuaikan','customization':'penyesuaian',
    'advanced':'lanjutan','basic':'dasar','general':'umum','general settings':'pengaturan umum',
    'preferences':'preferensi','preference':'preferensi','options':'opsi','option':'opsi',
    'configuration':'konfigurasi','configurations':'konfigurasi','configure':'atur',
    'setup':'penyiapan','initialize':'inisialisasi','initialization':'inisialisasi',
    'initializing':'menginisialisasi','initialized':'diinisialisasi',
    'system requirements':'persyaratan sistem','requirements':'persyaratan',
    'compatibility':'kesesuaian','compatible':'sesuai','incompatible':'tidak sesuai',
    'supported':'didukung','unsupported':'tidak didukung','deprecated':'tidak disarankan',
    'experimental':'eksperimental','beta':'beta','stable':'stabil','unstable':'tidak stabil',
    'secure':'aman','insecure':'tidak aman','encrypted':'terenkripsi','encryption':'enkripsi',
    'decrypted':'terdekripsi','decrypt':'dekripsi','hash':'nilai hash','signature':'tanda tangan',
    'certificate':'sertifikat','certificates':'sertifikat','firewall':'tembok api',
    'policy':'kebijakan','policies':'kebijakan','rule':'aturan','rules':'aturan',
    'limit':'batas','limits':'batas','quota':'kuota','usage':'penggunaan','capacity':'kapasitas',
    'resource':'sumber daya','resources':'sumber daya','allocation':'alokasi',
    'allocated':'dialokasikan','available':'tersedia','used':'digunakan','unused':'tidak digunakan',
    'free space':'ruang kosong','disk space':'ruang cakram','memory usage':'penggunaan memori',
    'processes':'proses','thread':'utas','threads':'utas','worker':'pekerja','workers':'pekerja',
    'container':'wadah','containers':'wadah','image':'citra','images':'citra',
    'package':'paket','packages':'paket','dependency':'kebergantungan','dependencies':'kebergantungan',
    'install package':'pasang paket','package manager':'pengelola paket',
    'environment variable':'variabel lingkungan','variables':'variabel',
    'terminal emulator':'emulator terminal','shell':'selubung perintah',
    'command line':'baris perintah','command prompt':'prompt perintah',
    'script':'skrip','scripts':'skrip','source code':'kode sumber','source file':'berkas sumber',
    'binary file':'berkas biner','executable':'berkas yang dapat dijalankan',
    'native':'asli','compile':'kompilasi','compiled':'dikompilasi','compilation':'kompilasi',
    'interpreter':'penafsir','transpiler':'penerjemah kode','transpile':'terjemahkan kode',
    'syntax error':'kesalahan sintaks','runtime error':'kesalahan waktu jalan',
    'stack trace':'jejak tumpukan','memory leak':'kebocoran memori',
    'database connection':'koneksi basis data','connection failed':'koneksi gagal',
    'access denied':'akses ditolak','permission denied':'izin ditolak',
    'not authorized':'tidak memiliki otorisasi','unauthorized':'tanpa otorisasi',
    'page not found':'halaman tidak ditemukan','server error':'kesalahan peladen',
    'internal server error':'kesalahan internal peladen','bad request':'permintaan tidak benar',
    'service unavailable':'layanan tidak tersedia','network error':'kesalahan jaringan',
    'offline mode':'mode luring','online mode':'mode daring','maintenance mode':'mode pemeliharaan',
    'coming soon':'segera hadir','under construction':'sedang dibangun',
    'contact us':'hubungi kami','learn more':'pelajari lebih lanjut',
    'read more':'baca selengkapnya','get started':'mulai sekarang','get help':'dapatkan bantuan',
    'back to top':'kembali ke atas','go back':'kembali','go home':'ke beranda',
    'view details':'lihat rincian','view more':'lihat lainnya','show details':'tampilkan rincian',
    'hide details':'sembunyikan rincian','save changes':'simpan perubahan',
    'discard changes':'buang perubahan','unsaved changes':'perubahan belum disimpan',
    'are you sure':'apakah Anda yakin','please wait':'harap tunggu',
    'try again':'coba lagi','no results found':'hasil tidak ditemukan',
    'no data available':'data tidak tersedia','nothing to show':'tidak ada yang ditampilkan',
    'select all':'pilih semua','deselect all':'batalkan semua pilihan',
    'choose file':'pilih berkas','drag and drop':'seret dan lepaskan',
    'drop files here':'letakkan berkas di sini','browse files':'jelajahi berkas',
    'upload files':'unggah berkas','download file':'unduh berkas',
    'last modified':'terakhir diubah','last accessed':'terakhir diakses',
    'created on':'dibuat pada','updated on':'diperbarui pada',
    'powered by':'didukung oleh','made with':'dibuat dengan','all rights reserved':'hak cipta dilindungi'
  });
  const atribut = ['placeholder','title','aria-label','aria-description','alt'];
  const nilaiTombol = 'INPUT[type="button"],INPUT[type="submit"],INPUT[type="reset"]';
  const terlindungi = 'SCRIPT,STYLE,NOSCRIPT,TEXTAREA,CODE,PRE,KBD,SAMP,SVG';
  const normal = s => String(s).replace(/\s+/g,' ').trim();
  function terjemahkanNilai(value) {
    const key=normal(value);
    if(!key) return value;
    if(Object.prototype.hasOwnProperty.call(kamus,key)) {
      const translated=kamus[key];
      if(value===value.toUpperCase()) return translated.toLocaleUpperCase('id-ID');
      if(value===value.toLowerCase()) return translated.toLocaleLowerCase('id-ID');
      return translated;
    }
    return String(value).replace(/[\p{L}\p{N}_]+/gu, token => {
      const translated=padananKata[token.toLocaleLowerCase('en-US')];
      if(!translated) return token;
      if(token===token.toUpperCase()) return translated.toLocaleUpperCase('id-ID');
      if(token===token.toLowerCase()) return translated.toLocaleLowerCase('id-ID');
      return translated;
    });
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
      if (el.matches?.(nilaiTombol) && el.hasAttribute('value')) {
        const lama=el.getAttribute('value'), baru=terjemahkanNilai(lama);
        if(baru!==lama) el.setAttribute('value',baru);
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
