import {REIC_SYSTEMS_31_50} from "../../integration/31-50/system-registry.mjs";
const DETAILS={
41:"Keamanan, autentikasi, sesi, proteksi akses, dan pemeriksaan integritas",
42:"Hak akses pengguna, peran, kapabilitas, dan evaluasi izin",
43:"Catatan aktivitas, perubahan, jejak keputusan, dan verifikasi audit",
44:"Validasi struktur, pengujian, regresi, aksesibilitas, dan gerbang kualitas",
45:"Paket rilis, persetujuan, checkpoint, promosi, dan rollback",
47:"Kondisi layanan, anomali, peringatan, dan riwayat notifikasi",
48:"Anggaran CPU, memori, penyimpanan, kuota, dan kapasitas",
49:"Konfigurasi, pengelolaan operasional, status layanan, dan riwayat perubahan",
50:"Evaluasi metrik, usulan perbaikan, eksperimen terkontrol, dan persetujuan"
};
export const SYSTEMS_41_50=Object.freeze(REIC_SYSTEMS_31_50.filter(s=>s.id>=41&&s.id<=50).map(s=>Object.freeze({...s,scope:DETAILS[s.id]??"Cakupan belum ditetapkan"})));
export const RESERVED_SYSTEMS=Object.freeze([{id:46,name:"Nomor dicadangkan",status:"reserved",scope:"Tidak ditetapkan dalam registri; tidak dibuat sebagai sistem aktif."}]);
