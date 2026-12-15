import { useCallback, useEffect, useState } from "react";
import { Download } from "lucide-react";
import type { DataRekap } from "@/types";
import { MATA_KULIAH, PERTEMUAN_HARI_INI } from "@/data/seed";
import { JUMLAH_PERTEMUAN } from "@/constants/config";
import { S } from "@/constants/strings";
import { getRekap } from "@/services/rekapService";
import { sinkronkan } from "@/services/sinkronisasiService";
import PageHeader from "@/components/layout/PageHeader";
import Button from "@/components/ui/Button";
import Skeleton from "@/components/ui/Skeleton";
import { tampilkanToast } from "@/components/ui/Toast";
import D08SyncDialog, { type StatusSync } from "@/components/dosen/D08SyncDialog";

const KELAS = "min-h-11 rounded-control border border-neutral-300 bg-white px-3.5 py-2.5 text-sm text-neutral-900 focus-visible:outline-2 focus-visible:outline-primary-600";

const warnaDot = (status: string | null) => {
  if (status === "Hadir") return "bg-success";
  if (status === "Terlambat") return "bg-warning";
  if (status === "Belum Hadir") return "bg-neutral-300";
  return "bg-neutral-100";
};

export default function D07Rekap() {
  const [kodeMK, setKodeMK] = useState(PERTEMUAN_HARI_INI.kodeMK);
  const [periode, setPeriode] = useState("Semester Ganjil 2026");
  const [rekap, setRekap] = useState<DataRekap | null>(null);
  const [memuat, setMemuat] = useState(true);
  const [sync, setSync] = useState<StatusSync>("tutup");
  const [waktuSelesai, setWaktuSelesai] = useState<number | undefined>(undefined);

  const muat = useCallback(async () => {
    setMemuat(true);
    const data = await getRekap(kodeMK, periode);
    setRekap(data);
    setMemuat(false);
  }, [kodeMK, periode]);

  useEffect(() => {
    void muat();
  }, [muat]);

  const jumlahData = rekap?.jumlahData ?? 0;

  const ekspor = () => {
    if (!rekap) return;
    const header = ["NIM", "Nama", ...Array.from({ length: JUMLAH_PERTEMUAN }, (_, i) => `P${i + 1}`), "Total", "%"];
    const baris = rekap.mahasiswa.map((m) => [m.nim, m.nama, ...m.sel.map((s) => s ?? "-"), `${m.total}/8`, `${m.persentase}%`]);
    const csv = [header, ...baris].map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `rekap-${kodeMK}-${periode.replace(/\s+/g, "-")}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const konfirmasiSync = async () => {
    setSync("proses");
    try {
      const log = await sinkronkan();
      setWaktuSelesai(log.waktu);
      setSync("berhasil");
      tampilkanToast(S.syncBerhasil, "success");
    } catch {
      setSync("gagal");
      tampilkanToast(S.syncGagal, "danger");
    }
  };

  return (
    <>
      <PageHeader judul="Rekapitulasi Presensi" subjudul={`ADPL · ${periode}`} />

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <select aria-label="Mata kuliah" value={kodeMK} onChange={(e) => setKodeMK(e.target.value)} className={`${KELAS} w-64`}>
          {MATA_KULIAH.map((m) => (
            <option key={m.kodeMK} value={m.kodeMK}>{m.namaMK} ({m.kodeMK})</option>
          ))}
        </select>
        <select aria-label="Periode" value={periode} onChange={(e) => setPeriode(e.target.value)} className={`${KELAS} w-52`}>
          <option value="Semester Ganjil 2026">Semester Ganjil 2026</option>
          <option value="Semester Genap 2026">Semester Genap 2026</option>
        </select>
        <span className="ml-auto text-sm text-neutral-600">
          Rata-rata kehadiran kelas <b className="text-neutral-900">{rekap ? `${rekap.rataRata}%` : "-"}</b>
        </span>
        <Button variant="secondary" ukuran="M" onClick={ekspor} disabled={!rekap}>
          <Download size={16} strokeWidth={2} /> Ekspor
        </Button>
        <Button ukuran="M" onClick={() => setSync("konfirmasi")} disabled={!rekap}>Sinkronisasi ke SIAKAD</Button>
      </div>

      {memuat ? (
        <div className="rounded-card border border-neutral-300 bg-white p-6">
          <Skeleton className="mb-2 h-8" />
          <Skeleton className="mb-2 h-8" />
          <Skeleton className="mb-2 h-8" />
          <Skeleton className="mb-2 h-8" />
          <Skeleton className="h-8" />
        </div>
      ) : rekap ? (
        <div className="overflow-x-auto rounded-card border border-neutral-300 bg-white px-4 py-2">
          <table className="w-full min-w-[980px] text-[13px]">
            <thead>
              <tr className="text-neutral-600">
                <th className="px-2 py-2.5 text-left font-medium">Nama</th>
                {Array.from({ length: JUMLAH_PERTEMUAN }, (_, i) => (
                  <th key={i} className="px-1 py-2.5 text-center text-xs font-medium">P{i + 1}</th>
                ))}
                <th className="px-2 py-2.5 text-left font-medium">Total</th>
                <th className="px-2 py-2.5 text-left font-medium">%</th>
              </tr>
            </thead>
            <tbody>
              {rekap.mahasiswa.map((m) => (
                <tr key={m.nim} className="border-t border-neutral-300">
                  <td className="px-2 py-3 font-semibold text-neutral-900 whitespace-nowrap">{m.nama}</td>
                  {m.sel.map((s, j) => (
                    <td key={j} className="px-1 py-3 text-center">
                      {s ? <span className={`inline-block h-3.5 w-3.5 rounded-full ${warnaDot(s)}`} title={`P${j + 1}: ${s}`} /> : null}
                    </td>
                  ))}
                  <td className="px-2 py-3 whitespace-nowrap">{m.total}/8</td>
                  <td className="px-2 py-3 font-semibold whitespace-nowrap">{m.persentase}%</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="flex flex-wrap gap-4 border-t border-neutral-300 px-2 py-3 text-xs text-neutral-600">
            <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded-full bg-success" /> Hadir</span>
            <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded-full bg-warning" /> Terlambat</span>
            <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded-full bg-neutral-300" /> Belum Hadir</span>
          </div>
        </div>
      ) : null}

      <p className="mt-3 text-xs text-neutral-600">
        Total {jumlahData} data presensi · terakhir disinkronkan {waktuSelesai ? "baru saja" : "-"}
      </p>

      <D08SyncDialog
        status={sync}
        kodeMK={kodeMK}
        jumlahData={jumlahData}
        waktuSelesai={waktuSelesai}
        onBatal={() => setSync("tutup")}
        onKonfirmasi={() => void konfirmasiSync()}
        onSelesai={() => setSync("tutup")}
      />
    </>
  );
}
