// Sinkronisasi real-time antar tab (dosen di satu tab, mahasiswa di tab lain) untuk demo tanpa backend.
const ch = typeof BroadcastChannel !== "undefined" ? new BroadcastChannel("absensi-rt") : null;
export const kirim = (tipe: string, data?: unknown) => ch?.postMessage({ tipe, data });
export const dengar = (fn: (m: { tipe: string; data?: unknown }) => void) => {
  const h = (e: MessageEvent) => fn(e.data as { tipe: string; data?: unknown });
  ch?.addEventListener("message", h);
  return () => ch?.removeEventListener("message", h);
};
