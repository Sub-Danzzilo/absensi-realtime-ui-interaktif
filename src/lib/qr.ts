import type { SesiAbsensi, TokenQR } from "@/types";
import { bacaDev } from "./dev";

// Dynamic QR: token acak + kedaluwarsa singkat. Perbarui tiap QR_INTERVAL_DETIK.
export const QR_INTERVAL_DETIK = 15;
export const buatToken = (idSesi: number) => `ABS-${idSesi}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

export function isValid(token: string, sesi: SesiAbsensi, qr: TokenQR | null): boolean {
  if (bacaDev().qrKedaluwarsa) return false;
  if (!qr || qr.idSesi !== sesi.idSesi || qr.token !== token) return false;
  return Date.now() < qr.kedaluwarsaPada;
}
