# Leksikon Bahasa Indonesia PLANETBINTANG

Pusat leksikon dan bahasa pemrograman berinti Bahasa Indonesia.

## Prinsip data
- Entri berstatus **KBBI-terverifikasi** hanya boleh dimasukkan dari sumber yang pengguna berhak gunakan dan dapat dibuktikan asal serta izinnya.
- KBBI Daring menyatakan seluruh isinya dilindungi hak cipta. Proyek ini tidak menyalin atau mengikis massal isi KBBI.
- Kosakata tambahan, istilah teknis, dan usulan diberi status terpisah; tidak boleh diberi label resmi KBBI.
- Kapasitas 250.000 hingga jutaan entri adalah sasaran teknis penyimpanan/pengindeksan, bukan jumlah entri KBBI yang diklaim telah tersedia.

## Format JSONL
Satu objek per baris:
`{"kata":"contoh","huruf_pertama":"c","dua_huruf_awal":"co","kelas":"nomina","makna":"Makna ditulis sendiri atau digunakan dengan izin.","status":"tambahan","sumber":"kontributor","izin":"orisinal"}`

Status yang didukung: `kbbi-terverifikasi`, `tambahan`, `usulan`.
Kolom sumber, izin, dan tanggal wajib dipertahankan saat impor.

## Pengelompokan
Indeks dibentuk menurut huruf pertama A–Z, lalu dua huruf awal (aa, ab, ac, ...). Pencarian tidak membedakan kapitalisasi dan menormalkan Unicode.

## Menu dan alat
- `index.html`: menu leksikon, pencarian, indeks huruf, impor/ekspor JSONL.
- `bahasa/`: spesifikasi bahasa pemrograman berbahasa Indonesia.
- `alat/`: mesin penerjemah token sumber .bindo ke JavaScript dan rencana pemetaan nama.
- `data/contoh.jsonl`: contoh data orisinal, bukan salinan KBBI.

## Menggunakan data KBBI
Periksa dan verifikasi entri melalui [KBBI VI Daring](https://kbbi.kemendikdasmen.go.id/). Jangan mengambil atau menerbitkan ulang definisi KBBI tanpa izin/lisensi yang sesuai.
