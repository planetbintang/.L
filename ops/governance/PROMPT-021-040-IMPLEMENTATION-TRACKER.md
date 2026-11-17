# SISTEM PELACAKAN IMPLEMENTASI DAN BUKTI

Status: sistem tata kelola dan rancangan penguatan. Belum menyatakan kontrol runtime telah aktif.

1. Gunakan satu register pusat untuk menghubungkan Prompt 021–040 ke issue, PR, path kode, owner, dan acceptance criteria.
2. Setiap item diberi ID unik dan satu status: planned, in-progress, implemented-unverified, verified, blocked, atau deferred.
3. Status verified hanya boleh diberikan setelah ada bukti yang dapat diperiksa dan terikat pada commit SHA.
4. Pisahkan bukti dokumentasi, bukti build, bukti unit test, bukti integration test, bukti browser, dan bukti produksi.
5. Setiap requirement harus memiliki expected result dan negative test untuk jalur gagal atau tanpa izin.
6. Catat dependensi lintas prompt agar pekerjaan API, identity, storage, gallery, dan sync tidak berjalan tanpa fondasi keamanan.
7. Gunakan satu owner teknis per deliverable dan satu reviewer yang tidak menjadi penulis utama untuk perubahan berisiko.
8. Catat risiko, dampak, kemungkinan, mitigasi, pemilik mitigasi, dan tanggal review.
9. Tambahkan link artefak CI, laporan test, screenshot uji, log sanitasi, serta URL deployment bila tersedia.
10. Jangan menyimpan token, password, data pribadi, atau dump database sebagai bukti pelaksanaan.
11. Gunakan label scope: docs-only, frontend, backend, data-migration, infrastructure, security, dan release.
12. Setiap PR harus menyebutkan requirement yang ditutup, requirement yang belum ditutup, dan perubahan yang tidak termasuk scope.
13. Periksa base branch dan status ahead/behind sebelum review; branch yang tertinggal wajib diperbarui dari `io` terbaru.
14. Jangan menandai pekerjaan selesai hanya karena file prompt, mockup, menu, atau placeholder telah dibuat.
15. Terbitkan laporan status berkala dengan jumlah planned, in-progress, verified, blocked, serta daftar bukti yang masih kurang.
