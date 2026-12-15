import { dengar, kirim } from "./broadcast";

// Semua data mock disimpan di localStorage dengan awalan "absensi:".
export const PREFIX = "absensi:";
export const EVENT_UPDATE = "absensi:update";

export function baca<T>(kunci: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(PREFIX + kunci);
    return raw === null ? fallback : (JSON.parse(raw) as T);
  } catch {
    return fallback;
  }
}

export function tulis(kunci: string, nilai: unknown) {
  try {
    localStorage.setItem(PREFIX + kunci, JSON.stringify(nilai));
  } catch {
    // localStorage penuh / tidak tersedia: abaikan agar UI tetap jalan
  }
  window.dispatchEvent(new Event(EVENT_UPDATE));
  kirim("update", { kunci });
}

export function hapus(kunci: string) {
  localStorage.removeItem(PREFIX + kunci);
  window.dispatchEvent(new Event(EVENT_UPDATE));
  kirim("update", { kunci });
}

export function resetDataDemo() {
  const kunci: string[] = [];
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (k && k.startsWith(PREFIX)) kunci.push(k);
  }
  kunci.forEach((k) => localStorage.removeItem(k));
  window.dispatchEvent(new Event(EVENT_UPDATE));
  kirim("update", {});
}

// Dengarkan perubahan data dari tab yang sama (custom event), tab lain (storage), dan BroadcastChannel.
export function onDataBerubah(fn: () => void): () => void {
  const onStorage = (e: StorageEvent) => {
    if (e.key === null || e.key.startsWith(PREFIX)) fn();
  };
  window.addEventListener(EVENT_UPDATE, fn);
  window.addEventListener("storage", onStorage);
  const off = dengar(() => fn());
  return () => {
    window.removeEventListener(EVENT_UPDATE, fn);
    window.removeEventListener("storage", onStorage);
    off();
  };
}
