import type { Absensi, BarisDasbor, DataDasbor, HasilAbsensi, SesiAbsensi } from "@/types";
import {
  LOKASI_KELAS, MAHASISWA_DEMO, MAHASISWA_DUMMY, PERTEMUAN_HARI_INI, RIWAYAT_SEED, STATUS_DUMMY, namaMK,
} from "@/data/seed";
import { TERLAMBAT_MENIT } from "@/constants/config";
import { S } from "@/constants/strings";
import { MOCK_HW, jarakMeter } from "@/lib/geo";
import { isValid } from "@/lib/qr";
import { baca, tulis } from "@/lib/storage";
import { bacaDev } from "@/lib/dev";
import { formatTanggalISO } from "@/lib/format";
import { publikasiAbsensi } from "@/lib/cloud";
import { getQR, getSesiTerkini } from "./sesiService";

const K_ABSENSI = "absensi";
const K_FOTO = "foto";

const sesiAktifSekarang = async (): Promise<SesiAbsensi | null> => {
  const sesi = await getSesiTerkini();
  if (!sesi || sesi.status !== "aktif" || Date.now() >= sesi.waktuTutup) return null;
  return sesi;
};

const bacaSemua = (): Absensi[] => baca<Absensi[]>(K_ABSENSI, []);

// AbsensiController: validasiLokasi(), validasiQR(), validasiFoto(), simpanAbsensi(), getRiwayat(), getDasbor(), getDetail()
export async function validasiLokasi(lat: number, lng: number): Promise<boolean> {
  const sesi = await sesiAktifSekarang();
  if (!sesi) throw new Error(S.sesiBelumDibuka);
  const pusat = {
    lat: sesi.latitude ?? LOKASI_KELAS.lat,
    lng: sesi.longitude ?? LOKASI_KELAS.lng,
  };
  return jarakMeter({ lat, lng }, pusat) <= sesi.radiusMeter;
}

export async function validasiQR(token: string): Promise<boolean> {
  const sesi = await sesiAktifSekarang();
  if (!sesi) throw new Error(S.sesiBelumDibuka);
  const qr = await getQR();
  return isValid(token, sesi, qr);
}

export async function validasiFoto(fotoDataUrl: string): Promise<boolean> {
  if (!fotoDataUrl) return false;
  await new Promise((r) => setTimeout(r, MOCK_HW ? 1100 : 600));
  return bacaDev().fotoValid;
}

export async function simpanAbsensi(a: Omit<Absensi, "idAbsensi">): Promise<HasilAbsensi> {
  const sesi = await sesiAktifSekarang();
  if (!sesi) throw new Error(S.sesiBelumDibuka);
  if (a.idSesi !== sesi.idSesi) throw new Error(S.sesiBelumDibuka);

  const daftar = bacaSemua();
  // ID berbasis waktu agar unik lintas perangkat (HP mahasiswa mengirim ke dasbor dosen).
  const idAbsensi = daftar.reduce((maks, x) => Math.max(maks, x.idAbsensi + 1), Date.now());
  const terlambat = a.waktu > sesi.waktuBuka + TERLAMBAT_MENIT * 60_000;
  const pertemuanKe = sesi.idPertemuan;
  const kodeMK = PERTEMUAN_HARI_INI.kodeMK;
  const baru: Absensi = {
    ...a,
    idAbsensi,
    status: terlambat ? "Terlambat" : "Hadir",
    kodeMK,
    pertemuanKe,
    ruang: LOKASI_KELAS.nama,
  };
  tulis(K_ABSENSI, [...daftar, baru]);
  publikasiAbsensi(baru);
  return "berhasil";
}

export async function getRiwayat(nim: string, filter?: { kodeMK?: string; tanggal?: string }): Promise<Absensi[]> {
  const semua = [...RIWAYAT_SEED, ...bacaSemua().map((a) => ({ ...a, kodeMK: a.kodeMK ?? PERTEMUAN_HARI_INI.kodeMK }))]
    .filter((a) => a.nim === nim)
    .filter((a) => !filter?.kodeMK || a.kodeMK === filter.kodeMK)
    .filter((a) => !filter?.tanggal || formatTanggalISO(a.waktu) === filter.tanggal)
    .sort((a, b) => b.waktu - a.waktu);
  return semua;
}

export async function getDasbor(idPertemuan: number): Promise<DataDasbor | null> {
  const sesi = await getSesiTerkini();
  if (!sesi || sesi.idPertemuan !== idPertemuan) return null;

  const tersimpan = bacaSemua().filter((a) => a.idSesi === sesi.idSesi);
  // NIM mahasiswa demo (25091397078) beririsan dengan daftar dummy, jadi hanya satu baris per NIM.
  const baris: BarisDasbor[] = MAHASISWA_DUMMY
    .map((m, i) => ({ ...m, statusAwal: STATUS_DUMMY[i], urutan: i }))
    .filter((m) => m.nim !== MAHASISWA_DEMO.nim)
    .map((m) => ({
      nim: m.nim,
      nama: m.nama,
      status: m.statusAwal,
      waktu: m.statusAwal === "Belum Hadir" ? null : sesi.waktuBuka + (m.urutan % 6 + 1) * 60_000,
      idAbsensi: null,
    }));

  // Mahasiswa demo tampil sebagai baris tersendiri (awalnya Belum Hadir) agar kenaikan hadir real-time terlihat.
  baris.push({
    nim: MAHASISWA_DEMO.nim!,
    nama: MAHASISWA_DEMO.nama,
    status: "Belum Hadir",
    waktu: null,
    idAbsensi: null,
  });

  tersimpan.forEach((a) => {
    const idx = baris.findIndex((b) => b.nim === a.nim);
    const isi: BarisDasbor = {
      nim: a.nim,
      nama: idx >= 0 ? baris[idx].nama : "Muhammad Riski",
      status: a.status,
      waktu: a.waktu,
      idAbsensi: a.idAbsensi,
      latitude: a.latitude,
      longitude: a.longitude,
      fotoDataUrl: a.fotoDataUrl,
    };
    if (idx >= 0) baris[idx] = isi;
    else baris.push(isi);
  });

  const hadir = baris.filter((b) => b.status === "Hadir" || b.status === "Terlambat").length;
  const total = baris.length;
  return {
    sesi,
    hadir,
    belumHadir: total - hadir,
    persentase: total ? Math.round((hadir / total) * 100) : 0,
    daftar: baris,
  };
}

export async function getDetail(idAbsensi: number): Promise<Absensi> {
  const semua = [...RIWAYAT_SEED, ...bacaSemua().map((a) => ({ ...a, kodeMK: a.kodeMK ?? PERTEMUAN_HARI_INI.kodeMK }))];
  const data = semua.find((a) => a.idAbsensi === idAbsensi);
  if (!data) throw new Error("Data kehadiran tidak ditemukan");
  return data;
}

// Ambil foto terakhir (placeholder) untuk keperluan tampilan detail.
export const ambilFotoTerakhir = (): string | null => baca<string | null>(K_FOTO, null);
export const simpanFotoTerakhir = (dataUrl: string) => tulis(K_FOTO, dataUrl);
export const namaMataKuliah = namaMK;
