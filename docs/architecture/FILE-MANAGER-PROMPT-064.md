# File Manager — Prompt 064

Tanggal pemeriksaan: 2026-11-15  
Repository: `planetbintang/.L`  
Branch: `io`

## Tujuan
Menyelaraskan kontrak root File Manager dengan implementasi yang sudah berjalan, menjaga perbedaan antara pohon Git asli dan namespace virtual, serta menghindari klaim bahwa folder virtual adalah filesystem perangkat.

## Temuan
- File Manager utama dimuat dari `file-manager.js` oleh `index.html`.
- File Manager menggabungkan pohon repositori `.L` yang diindeks dengan shortcut namespace virtual. Folder nyata seperti `/data` diprioritaskan agar tidak tertutup oleh folder virtual bernama sama.
- Namespace yang digunakan antarmuka adalah `/acct`, `/sys`, `/system_ext`, `/cache`, `/config`, `/media`, dan `/data`; beberapa shortcut pendukung juga ditampilkan.
- File Manager menyediakan navigasi folder, filter ekstensi, pencarian, inspector, preferensi tampilan lokal, pratinjau kode sebagai teks, dan pratinjau HTML dalam iframe sandbox.
- `SYSTEM-ROOT-MAP.md` sudah menyebut `/system_ext` sebagai root staging kanonis.
- Sebaliknya, `data/system-root-map.json` sebelumnya memakai key salah eja `systsm_ext`, dan policy `/sys` juga menyebut salah eja tersebut. Ini membuat kontrak JSON berbeda dari UI dan dokumen Markdown.

## Implementasi Prompt 064
1. Mengganti key root JSON dari `systsm_ext` menjadi `system_ext`.
2. Mengoreksi policy `/sys` agar sumber rekonstruksi disebut sebagai `/system_ext` dan `/cache`.
3. Menetapkan `system_ext` sebagai nama kanonis dan menyimpan `systsm_ext` hanya sebagai alias kompatibilitas metadata lama.
4. Mengoreksi daftar `flow` JSON agar tahap pertama menggunakan `system_ext`, bukan alias historis `systsm_ext`.
5. Memperjelas metadata kompatibilitas: `systsm_ext` hanya alias baca untuk metadata lama; nama kanonis untuk seluruh path dan alur baru tetap `system_ext`.
6. Memperjelas di dokumen root bahwa alias lama tidak boleh digunakan untuk path, folder, route, atau properti baru.
7. Menegaskan bahwa `sys/system_ext` adalah mirror kompatibilitas di dalam `/sys`, bukan pengganti root staging `/system_ext`.
8. Tidak membuat file massal, tidak mengubah snapshot repositori, dan tidak mengklaim akses ke partisi Android atau server.

## Berkas yang diubah
- `data/system-root-map.json` (flow canonical diperbarui pada commit `e3bcc698c5cbe282855c74d2a22f0595fa15c106`)
- `SYSTEM-ROOT-MAP.md` (klarifikasi sebelumnya)

## Batasan dan verifikasi
- Perubahan kontrak root tersimpan di branch `io` pada commit `194f45482d88f8a493e9bb030f2a00d757e0688d`; klarifikasi dokumentasi menyusul pada commit `2532b0e78e6fbd4160f6f48a213e81b6368034ea`.
- Pemeriksaan konsistensi dilakukan dengan membandingkan JSON root map terhadap nama root yang dipakai `file-manager.js` dan tabel `SYSTEM-ROOT-MAP.md`.
- Belum ada workflow unit test khusus untuk File Manager root. Pemeriksaan browser langsung, navigasi setiap root, filter ekstensi, inspector, dan responsivitas masih perlu dilakukan setelah Pages menerbitkan commit terbaru.
- IndexedDB workspace, localStorage preferensi folder, dan snapshot GitHub tetap merupakan jalur data berbeda. File Manager tidak mendapat akses langsung ke penyimpanan Android atau filesystem server.

## Status
Prompt 064: kontrak nama root dan alur rekonstruksi kanonis diterapkan. Verifikasi UI/browser dan publikasi commit terbaru masih terbuka.
