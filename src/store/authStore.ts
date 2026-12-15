import { create } from "zustand";
import type { Pengguna } from "@/types";

interface AuthState {
  user: Pengguna | null;
  setUser: (u: Pengguna | null) => void;
  logout: () => void;
}

// Sesi login disimpan di sessionStorage agar tiap tab bisa login sebagai peran berbeda
// (tab dosen dan tab mahasiswa berdampingan untuk demo real-time).
const K_AUTH = "absensi:auth";

function bacaAuth(): Pengguna | null {
  try {
    const raw = sessionStorage.getItem(K_AUTH);
    return raw ? (JSON.parse(raw) as Pengguna) : null;
  } catch {
    return null;
  }
}

function simpanAuth(u: Pengguna | null) {
  try {
    if (u) sessionStorage.setItem(K_AUTH, JSON.stringify(u));
    else sessionStorage.removeItem(K_AUTH);
  } catch {
    // sessionStorage tidak tersedia: abaikan
  }
}

export const useAuth = create<AuthState>((set) => ({
  user: bacaAuth(),
  setUser: (user) => {
    simpanAuth(user);
    set({ user });
  },
  logout: () => {
    simpanAuth(null);
    set({ user: null });
  },
}));
