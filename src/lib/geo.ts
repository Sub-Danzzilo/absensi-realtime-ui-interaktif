import { LOKASI_KELAS } from "@/data/seed";
import { S } from "@/constants/strings";
import { bacaDev } from "./dev";

export function jarakMeter(a: { lat: number; lng: number }, b: { lat: number; lng: number }): number {
  const R = 6371000, rad = (d: number) => (d * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat), dLng = rad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

// Default: perangkat asli (GPS + kamera). Set VITE_MOCK_HW=true untuk simulasi penuh tanpa izin perangkat.
export const MOCK_HW = import.meta.env.VITE_MOCK_HW === "true";

export interface Posisi { lat: number; lng: number }

export async function getPosisi(): Promise<Posisi> {
  const dev = bacaDev();
  // Mode mock, atau dipaksa di luar radius lewat panel dev.
  if (MOCK_HW || dev.posisiLuar) {
    const geser = dev.posisiLuar ? 0.0025 : 0.00005;
    await new Promise((r) => setTimeout(r, 700));
    return { lat: LOKASI_KELAS.lat + geser, lng: LOKASI_KELAS.lng };
  }
  return new Promise<Posisi>((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error(S.lokasiLuar));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (p) => resolve({ lat: p.coords.latitude, lng: p.coords.longitude }),
      () => reject(new Error(S.lokasiLuar)),
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 0 },
    );
  });
}
