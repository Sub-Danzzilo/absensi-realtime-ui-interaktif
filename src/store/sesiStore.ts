import { create } from "zustand";
import type { SesiAbsensi, TokenQR } from "@/types";
import { getQR, getSesiTerkini } from "@/services/sesiService";

interface SesiState {
  sesi: SesiAbsensi | null;
  qr: TokenQR | null;
  siap: boolean;
  muat: () => Promise<void>;
}

export const useSesi = create<SesiState>((set) => ({
  sesi: null,
  qr: null,
  siap: false,
  muat: async () => {
    const [sesi, qr] = await Promise.all([getSesiTerkini(), getQR()]);
    set({ sesi, qr, siap: true });
  },
}));
