// Mengikuti Class Diagram - Domain. Ubah di sini dulu kalau model berubah.
export type Peran = "mahasiswa" | "dosen";
export type StatusKehadiran = "Hadir" | "Terlambat" | "Belum Hadir";

export interface Pengguna { idPengguna: number; username: string; nama: string; role: Peran; nim?: string; nidn?: string }
export interface MataKuliah { kodeMK: string; namaMK: string }
export interface Pertemuan { idPertemuan: number; kodeMK: string; pertemuanKe: number; tanggal: string; jam: string; ruang: string }
export interface SesiAbsensi {
  idSesi: number; idPertemuan: number; durasiMenit: number; radiusMeter: number;
  waktuBuka: number; waktuTutup: number; status: "aktif" | "ditutup";
  // Pusat area absensi (posisi perangkat dosen saat membuka sesi). Opsional untuk data lama.
  latitude?: number; longitude?: number;
}
export interface QRCodeToken { token: string; dibuatPada: number; kedaluwarsaPada: number }
export interface TokenQR extends QRCodeToken { idSesi: number }
export interface Absensi {
  idAbsensi: number; idSesi: number; nim: string; waktu: number;
  latitude: number; longitude: number; fotoDataUrl?: string; status: StatusKehadiran;
  // Field tambahan untuk tampilan (opsional agar model inti tetap sama dengan Class Diagram)
  kodeMK?: string; pertemuanKe?: number; ruang?: string;
}
export interface LogSinkronisasi { idLog: number; waktu: number; status: "berhasil" | "gagal"; keterangan: string }
export type HasilAbsensi = "berhasil" | "sesi-belum-dibuka" | "lokasi-luar" | "qr-tidak-valid" | "foto-tidak-valid";

export interface BarisDasbor {
  nim: string; nama: string; status: StatusKehadiran; waktu: number | null;
  idAbsensi: number | null; latitude?: number; longitude?: number; fotoDataUrl?: string;
}
export interface DataDasbor {
  sesi: SesiAbsensi; hadir: number; belumHadir: number; persentase: number; daftar: BarisDasbor[];
}
export interface BarisRekap {
  nim: string; nama: string; sel: (StatusKehadiran | null)[]; total: number; persentase: number;
}
export interface DataRekap {
  kodeMK: string; periode: string; rataRata: number; mahasiswa: BarisRekap[]; jumlahData: number;
}
