import { create } from "zustand";

export interface AlurAbsen {
  idSesi?: number;
  token?: string;
  lat?: number;
  lng?: number;
  fotoDataUrl?: string;
}

interface AbsensiState {
  alur: AlurAbsen;
  setAlur: (patch: Partial<AlurAbsen>) => void;
  resetAlur: () => void;
}

// State langkah absen (lokasi -> QR -> foto) untuk Stepper dan pengiriman data.
export const useAbsensi = create<AbsensiState>((set) => ({
  alur: {},
  setAlur: (patch) => set((s) => ({ alur: { ...s.alur, ...patch } })),
  resetAlur: () => set({ alur: {} }),
}));
