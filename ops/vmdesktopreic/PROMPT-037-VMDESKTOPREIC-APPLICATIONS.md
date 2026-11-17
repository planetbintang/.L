# PROMPT 037 — VMDESKTOPREIC DAN APLIKASI DESKTOP

Status: spesifikasi implementasi dan kriteria penerimaan; bukan bukti fitur telah aktif.

1. Audit struktur aplikasi VMDESKTOPREIC pada path proyek dan catat entry point, aset, serta dependensi aktif.
2. Pertahankan target halaman `/vmdesktopreic/` dan pastikan seluruh tautan bekerja pada GitHub Pages project path.
3. Standarkan ekstensi dan pemetaan aset `.REIC`, `.REICCSS`, `.REICJS`, dan `.REICG` sesuai loader yang benar-benar tersedia.
4. Satukan pengelolaan perilaku desktop pada modul utama yang terdokumentasi dan hindari duplikasi event handler.
5. Pertahankan desktop 1920×1080 sebagai acuan desain sambil memastikan konten tetap tertampung pada layar portrait.
6. Pastikan tampilan landscape memperlihatkan area desktop secara utuh tanpa memotong kontrol penting.
7. Batasi aplikasi dan modal di dalam batas desktop; sediakan perilaku scroll internal untuk konten panjang.
8. Gunakan jendela aplikasi satu lapis yang dapat dipindah, difokuskan, diminimalkan, dan ditutup secara konsisten.
9. Atur urutan fokus jendela agar aplikasi aktif berada di depan tanpa menumpuk jendela kosong.
10. Pastikan shortcut aplikasi membuka satu instance sesuai aturan aplikasi, bukan membuat duplikasi tak terkendali.
11. Implementasikan enam tombol menu kiri sesuai spesifikasi terakhir, dengan slide teks dan tindakan buka/tutup yang konsisten.
12. Pertahankan sudut kotak, tampilan bersih, wallpaper yang terbaca, dan hindari toolbar bawah yang tidak diminta.
13. Pastikan kursor, keyboard, fokus visual, dan tombol sentuh memiliki perilaku yang setara.
14. Uji resize viewport, orientasi perangkat, drag window, tab order, serta kondisi tanpa aplikasi terbuka.
15. Jangan menyatakan desktop sebagai sistem operasi penuh; dokumentasikan fitur yang berjalan di browser dan dependensi backend yang belum tersedia.
