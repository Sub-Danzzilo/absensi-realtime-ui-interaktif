import type { BarisRekap, DataRekap, StatusKehadiran } from "@/types";
import { NAMA_REKAP } from "@/data/seed";

// RekapController: getRekap()
export async function getRekap(kodeMK: string, periode: string): Promise<DataRekap> {
  await new Promise((r) => setTimeout(r, 350));
  const mahasiswa: BarisRekap[] = NAMA_REKAP.map((m, i) => {
    const sel: (StatusKehadiran | null)[] = Array.from({ length: 16 }, (_, j) => {
      if (j > 7) return null;
      const k = (i * 7 + j * 5) % 11;
      if (k === 3) return "Terlambat";
      if (k === 6) return "Belum Hadir";
      return "Hadir";
    });
    const total = sel.filter((s) => s === "Hadir" || s === "Terlambat").length;
    return {
      nim: m.nim,
      nama: m.nama,
      sel,
      total,
      persentase: Math.round((total / 8) * 100),
    };
  });
  const rataRata = Math.round(mahasiswa.reduce((sum, m) => sum + m.persentase, 0) / (mahasiswa.length || 1));
  const jumlahData = mahasiswa.reduce((sum, m) => sum + m.total, 0) * 4;
  return { kodeMK, periode, rataRata, mahasiswa, jumlahData };
}
