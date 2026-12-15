import { useCallback, useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { FileQuestion } from "lucide-react";
import type { Absensi } from "@/types";
import { LOKASI_KELAS, namaMKPanjang } from "@/data/seed";
import { getDetail } from "@/services/absensiService";
import { formatJam, formatTanggalPendek } from "@/lib/format";
import TopBar from "@/components/layout/TopBar";
import Badge from "@/components/ui/Badge";
import Skeleton from "@/components/ui/Skeleton";
import EmptyState from "@/components/ui/EmptyState";
import PetaIlustrasi from "@/components/ui/PetaIlustrasi";
import FotoPlaceholder from "@/components/ui/FotoPlaceholder";

export default function M08Detail() {
  const { id } = useParams<{ id: string }>();
  const [data, setData] = useState<Absensi | null>(null);
  const [memuat, setMemuat] = useState(true);

  const muat = useCallback(async () => {
    try {
      setData(await getDetail(Number(id)));
    } catch {
      setData(null);
    } finally {
      setMemuat(false);
    }
  }, [id]);

  useEffect(() => {
    void muat();
  }, [muat]);

  return (
    <div className="min-h-screen pb-6">
      <TopBar judul="Detail Kehadiran" kembaliKe="/m/riwayat" />

      {memuat ? (
        <div className="flex flex-col gap-3 px-4 pt-4">
          <Skeleton className="h-24" />
          <Skeleton className="h-40" />
          <Skeleton className="h-56" />
        </div>
      ) : !data ? (
        <div className="px-4 pt-6">
          <EmptyState ikon={FileQuestion} judul="Data tidak ditemukan" deskripsi="Detail kehadiran ini tidak tersedia." />
        </div>
      ) : (
        <div className="flex flex-col gap-3 px-4 pt-4">
          <div className="flex items-center justify-between">
            <span className="text-sm text-neutral-600">Status kehadiran</span>
            <Badge status={data.status} />
          </div>

          <div className="rounded-card border border-neutral-300 bg-white p-4">
            <p className="text-xs text-neutral-600">Mata Kuliah</p>
            <h2 className="mt-0.5 font-semibold text-neutral-900">{namaMKPanjang(data.kodeMK)}</h2>
            <div className="mt-4 grid grid-cols-3 gap-2">
              <div>
                <p className="text-xs text-neutral-600">Tanggal</p>
                <p className="text-sm text-neutral-900">{formatTanggalPendek(data.waktu)}</p>
              </div>
              <div>
                <p className="text-xs text-neutral-600">Pertemuan</p>
                <p className="text-sm text-neutral-900">{data.pertemuanKe}</p>
              </div>
              <div>
                <p className="text-xs text-neutral-600">Waktu absen</p>
                <p className="text-sm text-neutral-900">{data.status === "Belum Hadir" ? "-" : formatJam(data.waktu)}</p>
              </div>
            </div>
          </div>

          <div className="rounded-card border border-neutral-300 bg-white p-4">
            <h3 className="font-semibold text-neutral-900">Lokasi</h3>
            <p className="mb-3 text-sm text-neutral-600">{data.ruang ?? LOKASI_KELAS.nama}</p>
            <PetaIlustrasi
              status={data.status === "Belum Hadir" ? "belum" : "valid"}
              label={data.status === "Belum Hadir" ? "Area kelas" : "Posisi"}
              caption={data.status === "Belum Hadir" ? "Peta ilustrasi · Mahasiswa tidak hadir" : "Peta ilustrasi · Posisi saat absensi"}
            />
          </div>

          <div className="rounded-card border border-neutral-300 bg-white p-4">
            <h3 className="mb-3 font-semibold text-neutral-900">Foto bukti</h3>
            <div className="flex justify-center">
              <FotoPlaceholder fotoDataUrl={data.fotoDataUrl} label="Hasil foto placeholder" className="h-[220px] w-[150px]" />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
