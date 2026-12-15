import { X } from "lucide-react";
import type { BarisDasbor } from "@/types";
import { LOKASI_KELAS } from "@/data/seed";
import { formatJamMenit } from "@/lib/format";
import Badge from "@/components/ui/Badge";
import PetaIlustrasi from "@/components/ui/PetaIlustrasi";
import FotoPlaceholder from "@/components/ui/FotoPlaceholder";

interface D06DetailPanelProps {
  baris: BarisDasbor;
  onTutup: () => void;
}

// D-06: panel samping 420px di atas D-05.
export default function D06DetailPanel({ baris, onTutup }: D06DetailPanelProps) {
  const hadir = baris.status !== "Belum Hadir";
  return (
    <div className="fixed inset-0 z-40 flex justify-end" role="presentation">
      <button type="button" aria-label="Tutup panel detail" onClick={onTutup} className="absolute inset-0 bg-neutral-900/40" />
      <aside role="dialog" aria-modal="true" aria-label={`Detail ${baris.nama}`} className="relative z-10 flex h-full w-full max-w-[420px] flex-col overflow-y-auto border-l border-neutral-300 bg-white p-8 shadow-2xl">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-neutral-900">{baris.nama}</h2>
            <p className="mt-0.5 text-sm text-neutral-600">NIM {baris.nim}</p>
          </div>
          <button
            type="button"
            onClick={onTutup}
            aria-label="Tutup"
            className="grid h-11 w-11 shrink-0 place-items-center rounded-control border border-neutral-300 text-neutral-600 hover:bg-neutral-100 focus-visible:outline-2 focus-visible:outline-primary-600"
          >
            <X size={18} strokeWidth={2} />
          </button>
        </div>

        <div className="mt-3"><Badge status={baris.status} /></div>

        <div className="mt-5 divide-y divide-neutral-300 border-y border-neutral-300 text-sm">
          <div className="flex items-center justify-between py-3.5">
            <span className="text-neutral-600">Waktu absen</span>
            <b>{baris.waktu ? `${formatJamMenit(baris.waktu)}${baris.status === "Terlambat" ? " (telat)" : ""}` : "-"}</b>
          </div>
          <div className="flex items-center justify-between py-3.5">
            <span className="text-neutral-600">Lokasi</span>
            <b>{baris.latitude ? "Gedung A, R.301" : LOKASI_KELAS.nama}</b>
          </div>
        </div>

        <div className="mt-4">
          <PetaIlustrasi
            status={hadir ? "valid" : "belum"}
            label={hadir ? "Posisi" : "Area kelas"}
            caption={hadir ? "Peta ilustrasi · titik mahasiswa" : "Peta ilustrasi · Mahasiswa belum hadir"}
            tinggi="h-[150px]"
          />
        </div>

        <p className="mt-5 mb-2 text-sm text-neutral-600">Foto bukti</p>
        <FotoPlaceholder fotoDataUrl={baris.fotoDataUrl} label={hadir ? "Hasil foto placeholder" : "Belum ada foto"} className="h-[200px] w-full" />
      </aside>
    </div>
  );
}
