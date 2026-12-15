import type { Absensi, MataKuliah, Pengguna, Pertemuan, StatusKehadiran } from "@/types";

// Akun demo. Mahasiswa: 25091397078 / mahasiswa123  |  Dosen: budi / dosen123
export const AKUN = [
  { username: "25091397078", password: "mahasiswa123", user: { idPengguna: 1, username: "25091397078", nama: "Muhammad Riski", role: "mahasiswa", nim: "25091397078" } as Pengguna },
  { username: "budi", password: "dosen123", user: { idPengguna: 2, username: "budi", nama: "Dr. Budi Santoso, M.Kom", role: "dosen", nidn: "0012345678" } as Pengguna },
];
export const MAHASISWA_DEMO = AKUN[0].user;
export const DOSEN_DEMO = AKUN[1].user;

export const MATA_KULIAH: MataKuliah[] = [
  { kodeMK: "ADPL", namaMK: "Analisis dan Desain Perangkat Lunak" },
  { kodeMK: "BDL", namaMK: "Basis Data Lanjut" },
  { kodeMK: "PW", namaMK: "Pemrograman Web" },
];
export const namaMK = (kodeMK?: string) => MATA_KULIAH.find((m) => m.kodeMK === kodeMK)?.namaMK ?? kodeMK ?? "-";
export const namaMKPanjang = (kodeMK?: string) => {
  const mk = MATA_KULIAH.find((m) => m.kodeMK === kodeMK);
  return mk ? `${mk.namaMK} (${mk.kodeMK})` : (kodeMK ?? "-");
};

// Titik pusat kelas (Gedung A, Ruang 301) untuk validasi radius.
export const LOKASI_KELAS = { lat: -7.3141, lng: 112.7285, nama: "Gedung A, Ruang 301" };
export const PERTEMUAN_HARI_INI: Pertemuan = { idPertemuan: 8, kodeMK: "ADPL", pertemuanKe: 8, tanggal: "2026-12-04", jam: "08.00–09.40", ruang: "Gedung A, Ruang 301" };

// 12 mahasiswa dummy (NIM 25091397070..81), status awal dari prototipe.
export const MAHASISWA_DUMMY: { nim: string; nama: string }[] = [
  "Ahmad Fauzi", "Bunga Lestari", "Citra Dewi", "Dimas Pratama", "Eka Putri", "Fajar Nugroho",
  "Gita Savitri", "Hendra Wijaya", "Indah Permata", "Joko Susilo", "Kartika Sari", "Lukman Hakim",
].map((nama, i) => ({ nim: `250913970${String(70 + i).padStart(2, "0")}`, nama }));

// H=Hadir, T=Terlambat, B=Belum Hadir (10 hadir/terlambat, 2 belum hadir)
export const STATUS_DUMMY: StatusKehadiran[] = [
  "Hadir", "Hadir", "Terlambat", "Hadir", "Belum Hadir", "Hadir",
  "Hadir", "Terlambat", "Belum Hadir", "Hadir", "Hadir", "Hadir",
];

export const NAMA_REKAP: { nim: string; nama: string }[] = [
  ...MAHASISWA_DUMMY.slice(0, 8),
  { nim: "25091397079", nama: "Maya Anggraini" },
];

const waktu = (tahun: number, bulan: number, hari: number, jam: number, menit: number) =>
  new Date(tahun, bulan - 1, hari, jam, menit).getTime();

const riwayat = (
  idAbsensi: number, kodeMK: string, pertemuanKe: number, jam: number, menit: number,
  tanggal: [number, number, number], status: StatusKehadiran,
): Absensi => ({
  idAbsensi, idSesi: 100 + idAbsensi, nim: MAHASISWA_DEMO.nim!, waktu: waktu(tanggal[0], tanggal[1], tanggal[2], jam, menit),
  latitude: LOKASI_KELAS.lat, longitude: LOKASI_KELAS.lng, status, kodeMK, pertemuanKe, ruang: "Gedung A, Ruang 301",
  fotoDataUrl: status === "Belum Hadir" ? undefined : "placeholder",
});

// 7 item riwayat demo (urut terbaru -> terlama).
export const RIWAYAT_SEED: Absensi[] = [
  riwayat(1, "ADPL", 8, 8, 3, [2026, 12, 4], "Hadir"),
  riwayat(2, "ADPL", 7, 8, 5, [2026, 12, 3], "Hadir"),
  riwayat(3, "BDL", 7, 10, 12, [2026, 12, 2], "Terlambat"),
  riwayat(4, "PW", 7, 13, 4, [2026, 12, 1], "Hadir"),
  riwayat(5, "ADPL", 6, 8, 2, [2026, 11, 26], "Hadir"),
  riwayat(6, "BDL", 6, 10, 0, [2026, 11, 25], "Belum Hadir"),
  riwayat(7, "PW", 6, 13, 6, [2026, 11, 24], "Hadir"),
];

export const RINGKASAN_MAHASISWA = { hadir: 18, terlambat: 2, persentase: 80, diikuti: 20, total: 25 };
