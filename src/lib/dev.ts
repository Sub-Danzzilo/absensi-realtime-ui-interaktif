import { baca, tulis } from "./storage";

export interface DevConfig {
  posisiLuar: boolean;
  izinLokasi: boolean;
  izinKamera: boolean;
  fotoValid: boolean;
  qrKedaluwarsa: boolean;
  syncGagal: boolean;
}

export const DEV_DEFAULT: DevConfig = {
  posisiLuar: false,
  izinLokasi: true,
  izinKamera: true,
  fotoValid: true,
  qrKedaluwarsa: false,
  syncGagal: false,
};

export function bacaDev(): DevConfig {
  return { ...DEV_DEFAULT, ...baca<Partial<DevConfig>>("dev", {}) };
}

export function setDev(patch: Partial<DevConfig>) {
  tulis("dev", { ...bacaDev(), ...patch });
}

// Mode dev bisa dinyalakan lewat tombol di halaman awal (atau tetap lewat URL ?dev=1).
const K_MODE_DEV = "absensi_devmode";
const EVENT_MODE_DEV = "absensi:devmode";

export function modeDevAktif(): boolean {
  try {
    return sessionStorage.getItem(K_MODE_DEV) === "1";
  } catch {
    return false;
  }
}

export function setModeDev(aktif: boolean) {
  try {
    if (aktif) sessionStorage.setItem(K_MODE_DEV, "1");
    else sessionStorage.removeItem(K_MODE_DEV);
  } catch {
    // sessionStorage tidak tersedia: abaikan
  }
  window.dispatchEvent(new Event(EVENT_MODE_DEV));
}

export function onModeDevBerubah(fn: () => void): () => void {
  window.addEventListener(EVENT_MODE_DEV, fn);
  return () => window.removeEventListener(EVENT_MODE_DEV, fn);
}
