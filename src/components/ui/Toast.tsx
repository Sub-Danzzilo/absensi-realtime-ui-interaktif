import { create } from "zustand";
import { CheckCircle2, Info, TriangleAlert, XCircle } from "lucide-react";

type JenisToast = "success" | "warning" | "danger" | "info";
interface ToastItem { id: number; pesan: string; jenis: JenisToast }

const useToast = create<{ items: ToastItem[]; tambah: (pesan: string, jenis: JenisToast) => void; hapus: (id: number) => void }>((set) => ({
  items: [],
  tambah: (pesan, jenis) => {
    const id = Date.now() + Math.random();
    set((s) => ({ items: [...s.items, { id, pesan, jenis }] }));
    setTimeout(() => set((s) => ({ items: s.items.filter((i) => i.id !== id) })), 3000);
  },
  hapus: (id) => set((s) => ({ items: s.items.filter((i) => i.id !== id) })),
}));

export function tampilkanToast(pesan: string, jenis: JenisToast = "success") {
  useToast.getState().tambah(pesan, jenis);
}

const GAYA: Record<JenisToast, { bg: string; ikon: typeof CheckCircle2; warna: string }> = {
  success: { bg: "bg-success-bg", ikon: CheckCircle2, warna: "text-success" },
  warning: { bg: "bg-warning-bg", ikon: TriangleAlert, warna: "text-warning" },
  danger: { bg: "bg-danger-bg", ikon: XCircle, warna: "text-danger" },
  info: { bg: "bg-primary-100", ikon: Info, warna: "text-primary-600" },
};

export default function Toast() {
  const { items, hapus } = useToast();
  if (items.length === 0) return null;
  return (
    <div className="pointer-events-none fixed top-5 left-1/2 z-[100] flex w-full max-w-sm -translate-x-1/2 flex-col items-center gap-2 px-4" aria-live="polite">
      {items.map((t) => {
        const g = GAYA[t.jenis];
        const Ikon = g.ikon;
        return (
          <button
            key={t.id}
            type="button"
            onClick={() => hapus(t.id)}
            className={`pointer-events-auto flex w-full items-center gap-2 rounded-control px-4 py-3 text-left text-sm font-semibold text-neutral-900 shadow-lg ${g.bg}`}
          >
            <Ikon size={18} strokeWidth={2} className={g.warna} />
            {t.pesan}
          </button>
        );
      })}
    </div>
  );
}
