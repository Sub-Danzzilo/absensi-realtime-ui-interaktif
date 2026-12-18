import type { SesiAbsensi, TokenQR } from "@/types";
import { S } from "@/constants/strings";
import { buatToken, QR_INTERVAL_DETIK } from "@/lib/qr";
import { baca, tulis, hapus } from "@/lib/storage";
import { publikasiSesi } from "@/lib/cloud";
import { LOKASI_KELAS } from "@/data/seed";

const K_SESI = "sesi";
const K_QR = "qr";

export async function getSesiTerkini(): Promise<SesiAbsensi | null> {
  return baca<SesiAbsensi | null>(K_SESI, null);
}

export async function getQR(): Promise<TokenQR | null> {
  return baca<TokenQR | null>(K_QR, null);
}

// SesiController: cekSesiAktif(), bukaSesi(), perbaruiQR(), tutupSesi()
export async function cekSesiAktif(idPertemuan: number): Promise<SesiAbsensi | null> {
  const sesi = baca<SesiAbsensi | null>(K_SESI, null);
  if (!sesi || sesi.idPertemuan !== idPertemuan || sesi.status !== "aktif") return null;
  if (Date.now() >= sesi.waktuTutup) {
    await tutupSesi(sesi.idSesi);
    return null;
  }
  return sesi;
}

export async function bukaSesi(
  idPertemuan: number,
  durasiMenit: number,
  radiusMeter: number,
  pusat?: { lat: number; lng: number },
): Promise<SesiAbsensi> {
  const aktif = await cekSesiAktif(idPertemuan);
  if (aktif) throw new Error(S.sesiSudahDibuka);
  if (!Number.isFinite(durasiMenit) || durasiMenit <= 0) throw new Error(S.errInputKosong);
  const sekarang = Date.now();
  const sesi: SesiAbsensi = {
    idSesi: sekarang,
    idPertemuan,
    durasiMenit,
    radiusMeter,
    waktuBuka: sekarang,
    waktuTutup: sekarang + durasiMenit * 60_000,
    status: "aktif",
    latitude: pusat?.lat ?? LOKASI_KELAS.lat,
    longitude: pusat?.lng ?? LOKASI_KELAS.lng,
  };
  tulis(K_SESI, sesi);
  await perbaruiQR(sesi.idSesi);
  return sesi;
}

export async function perbaruiQR(idSesi: number): Promise<string> {
  const sesi = baca<SesiAbsensi | null>(K_SESI, null);
  if (!sesi || sesi.idSesi !== idSesi || sesi.status !== "aktif") throw new Error(S.sesiBelumDibuka);
  const sekarang = Date.now();
  const qr: TokenQR = {
    idSesi,
    token: buatToken(idSesi),
    dibuatPada: sekarang,
    kedaluwarsaPada: sekarang + QR_INTERVAL_DETIK * 1000,
  };
  tulis(K_QR, qr);
  publikasiSesi();
  return qr.token;
}

export async function tutupSesi(idSesi: number): Promise<void> {
  const sesi = baca<SesiAbsensi | null>(K_SESI, null);
  if (!sesi || sesi.idSesi !== idSesi) return;
  if (sesi.status !== "ditutup") {
    tulis(K_SESI, { ...sesi, status: "ditutup" } satisfies SesiAbsensi);
  }
  hapus(K_QR);
  publikasiSesi();
}
