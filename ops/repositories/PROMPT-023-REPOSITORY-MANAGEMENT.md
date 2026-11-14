# Prompt 023 — Manajemen Repositori

Status: standar inventaris dan tata kelola; tidak membuat, menghapus, atau mengubah repositori secara otomatis.

1. Gunakan identitas repositori kanonis berupa owner dan nama repo dari GitHub.
2. Catat URL, visibilitas, branch default, bahasa utama, dan status arsip dari sumber tepercaya.
3. Simpan HEAD SHA dan waktu snapshot untuk setiap inventaris.
4. Pisahkan repositori publik dan privat; jangan menampilkan metadata privat pada halaman publik.
5. Kelompokkan repositori berdasarkan produk, layanan, library, dokumentasi, dan infrastruktur.
6. Tetapkan pemilik teknis dan penanggung jawab bisnis untuk setiap repositori penting.
7. Gunakan branch pengembangan untuk perubahan dan pull request untuk review.
8. Lindungi branch produksi melalui aturan review dan pemeriksaan wajib yang tersedia.
9. Wajibkan deskripsi, README, lisensi yang sesuai, dan petunjuk kontribusi.
10. Catat dependensi, workflow, Pages, dan integrasi eksternal yang benar-benar terdeteksi.
11. Deteksi repositori duplikat berdasarkan identitas GitHub, bukan kemiripan nama saja.
12. Tandai repositori tidak aktif berdasarkan aktivitas bertanggal; jangan mengarsipkan otomatis.
13. Audit akses kolaborator dan token melalui kontrol GitHub, bukan dengan menyalin secret ke sistem.
14. Gunakan perubahan destruktif hanya setelah konfirmasi eksplisit dan backup yang tervalidasi.
15. Publikasikan laporan inventaris dengan timestamp, sumber, dan batas kelengkapan.

## Siklus pengelolaan

- Discover: ambil daftar repo dan metadata yang diizinkan.
- Classify: kelompokkan berdasarkan fungsi dan tingkat kritikalitas.
- Review: periksa branch, workflow, akses, dan dokumentasi.
- Change: ajukan perubahan melalui branch dan pull request.
- Archive: lakukan hanya dengan persetujuan pemilik dan pemeriksaan dependensi.

Inventaris snapshot bukan cerminan real-time; tampilkan waktu pembaruan dan status paginasi.
