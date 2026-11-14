# Prompt 027 — Optimasi Performa dan Kecepatan

Status: strategi pengukuran dan optimasi; belum ada hasil benchmark runtime dari dokumen ini.

1. Tetapkan baseline performa sebelum mengubah aset atau arsitektur.
2. Ukur Core Web Vitals: LCP, INP, dan CLS pada halaman prioritas.
3. Ukur ukuran transfer, jumlah request, waktu respons, dan penggunaan memori.
4. Optimalkan gambar dengan dimensi responsif dan format modern bila didukung.
5. Terapkan lazy loading untuk media non-kritis di luar viewport.
6. Prioritaskan pemuatan font dan aset yang benar-benar dibutuhkan pada tampilan awal.
7. Pecah JavaScript berdasarkan halaman atau fitur jika ukuran bundle membenarkannya.
8. Hindari duplikasi library, event listener, dan pemrosesan DOM berulang.
9. Gunakan caching aset statis dengan strategi versi/hash yang aman.
10. Minimalkan layout shift dengan menetapkan dimensi media dan ruang komponen.
11. Batasi animasi berat dan hormati prefers-reduced-motion.
12. Gunakan pagination atau virtualisasi untuk daftar data besar.
13. Ukur query dan respons API di backend; tambahkan indeks hanya berdasarkan pola query nyata.
14. Uji performa pada perangkat kelas rendah dan jaringan lambat.
15. Bandingkan hasil sebelum/sesudah dan tolak optimasi yang merusak aksesibilitas atau fungsi.

## Prosedur pengukuran

- Catat URL, perangkat, jaringan, browser, waktu, dan versi commit.
- Jalankan beberapa pengukuran dan laporkan median serta variasinya.
- Pisahkan hasil lab dan data lapangan.
- Simpan artefak laporan agar regresi dapat dibandingkan.

Target angka harus ditetapkan setelah baseline terukur; jangan mengarang skor performa.
