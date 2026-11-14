# Prompt 021 — Analitik PlanetBintang

Status: fondasi spesifikasi dan model metrik; belum merupakan dashboard telemetri live.

1. Tetapkan tujuan analitik untuk kesehatan sistem, kualitas layanan, aktivitas repositori, dan kesiapan rilis.
2. Pisahkan metrik operasional, metrik produk, dan metrik keamanan.
3. Gunakan event terstruktur dengan `eventId`, `eventType`, `occurredAt`, `source`, dan `schemaVersion`.
4. Jangan mengumpulkan kata sandi, token, private key, isi file privat, atau data pribadi yang tidak diperlukan.
5. Agregasikan metrik pada sisi server tepercaya sebelum menampilkannya kepada pengguna.
6. Tandai setiap nilai dengan sumber, waktu pengambilan, dan status kesegaran.
7. Bedakan data live, snapshot, estimasi, dan data yang belum tersedia.
8. Sediakan metrik jumlah repositori, branch, workflow, deployment, dan perubahan berdasarkan snapshot yang tervalidasi.
9. Sediakan metrik ketersediaan layanan hanya jika pemeriksaan health endpoint benar-benar dijalankan.
10. Hitung tingkat keberhasilan workflow dari run yang selesai, bukan dari run yang masih berjalan.
11. Terapkan rentang waktu, pagination, dan batas agregasi untuk mencegah query berlebihan.
12. Batasi akses dashboard sesuai peran; data sensitif hanya untuk operator yang berwenang.
13. Simpan definisi metrik dan versi skema agar hasil historis dapat ditafsirkan.
14. Uji data kosong, duplikat event, timestamp tidak valid, dan sumber yang kedaluwarsa.
15. Rilis dashboard hanya setelah sumber data, otorisasi, dan akurasi metrik diverifikasi.

## Model metrik awal

| Metrik | Definisi | Sumber yang diizinkan |
|---|---|---|
| Repository count | Jumlah repo pada snapshot | Inventaris GitHub |
| Workflow success rate | Run sukses / run selesai | GitHub Actions |
| Deployment status | Status run Pages untuk commit terkait | GitHub Actions |
| Snapshot freshness | Waktu snapshot terakhir | Metadata snapshot |
| Open change count | PR terbuka pada repositori terpilih | GitHub Pull Requests |

Semua metrik di atas harus menampilkan label snapshot dan timestamp. Jangan menampilkan angka contoh seolah-olah data live.
