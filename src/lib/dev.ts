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
