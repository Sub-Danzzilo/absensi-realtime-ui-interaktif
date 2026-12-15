import { useCallback, useEffect, useState } from "react";
import { Navigate, useNavigate, useParams } from "react-router-dom";
import { Check, QrCode, X } from "lucide-react";
import type { Absensi, HasilAbsensi } from "@/types";
import { MAHASISWA_DEMO, RIWAYAT_SEED, namaMKPanjang } from "@/data/seed";
import { S } from "@/constants/strings";
import { getRiwayat } from "@/services/absensiService";
import { formatJam, formatTanggalPanjang } from "@/lib/format";
import { useAuth } from "@/store/authStore";
import TopBar from "@/components/layout/TopBar";
import Stepper from "@/components/ui/Stepper";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import FotoPlaceholder from "@/components/ui/FotoPlaceholder";

const HASIL_VALID: HasilAbsensi[] = ["berhasil", "sesi-belum-dibuka", "lokasi-luar", "qr-tidak-valid", "foto-tidak-valid"];

const INFO_GAGAL: Record<Exclude<HasilAbsensi, "berhasil">, { judul: string; sub: string; aksi: string; tujuan: string; step: number }> = {
  "sesi-belum-dibuka": { judul: S.sesiBelumDibuka, sub: "Hubungi dosen atau coba lagi nanti", aksi: "Coba Lagi", tujuan: "/m/absen", step: 0 },
  "lokasi-luar": { judul: S.lokasiLuar, sub: "Dekati ruang kelas lalu coba lagi", aksi: "Coba Lagi", tujuan: "/m/absen", step: 0 },
  "qr-tidak-valid": { judul: S.qrTidakValid, sub: "QR sudah kedaluwarsa, scan ulang", aksi: "Scan Ulang", tujuan: "/m/absen/qr", step: 1 },
  "foto-tidak-valid": { judul: S.fotoTidakValid, sub: "Foto kurang jelas, ambil ulang", aksi: "Ambil Ulang", tujuan: "/m/absen/foto", step: 2 },
};

const LANGKAH = ["Lokasi", "QR", "Foto"];

export default function M06Status() {
  const { hasil } = useParams<{ hasil: string }>();
  const navigate = useNavigate();
  const user = useAuth((s) => s.user);
  const [terakhir, setTerakhir] = useState<Absensi | null>(null);

  const muat = useCallback(async () => {
    const daftar = await getRiwayat(user?.nim ?? MAHASISWA_DEMO.nim!);
    const baru = daftar.find((d) => d.idAbsensi > RIWAYAT_SEED.length);
    setTerakhir(baru ?? daftar[0] ?? null);
  }, [user?.nim]);

  useEffect(() => {
    if (hasil === "berhasil") void muat();
  }, [hasil, muat]);

  if (!hasil || !HASIL_VALID.includes(hasil as HasilAbsensi)) {
    return <Navigate to="/m" replace />;
  }

  if (hasil === "berhasil") {
    const data = terakhir;
    return (
      <div className="flex min-h-screen flex-col">
        <TopBar judul="Absensi" kembaliKe="/m" kanan={<QrCode size={22} strokeWidth={2} className="mr-2 text-neutral-900" />} />
        <div className="px-4 pt-3">
          <Stepper langkah={LANGKAH} aktif={3} />
        </div>

        <div className="flex flex-1 flex-col px-4 pt-5 pb-4">
          <div className="flex flex-col items-center text-center">
            <span className="grid h-20 w-20 place-items-center rounded-full bg-success text-white">
              <Check size={40} strokeWidth={2.5} />
            </span>
            <h1 className="mt-4 text-2xl font-bold text-neutral-900">{S.absensiBerhasil}</h1>
            <p className="mt-1 text-sm text-neutral-600">Kehadiran Anda telah tercatat.</p>
          </div>

          {data && (
            <div className="mt-5 rounded-card border border-neutral-300 bg-white p-4">
              <Badge status={data.status} />
              <h2 className="mt-2 font-semibold text-neutral-900">{namaMKPanjang(data.kodeMK)}</h2>
              <p className="mt-1 text-sm text-neutral-600">
                Pertemuan {data.pertemuanKe} · {formatTanggalPanjang(data.waktu)}
              </p>
              <p className="mt-1 text-xs text-neutral-600">{data.ruang ?? "Gedung A, Ruang 301"}</p>
              <div className="mt-4 flex items-center gap-3">
                <FotoPlaceholder fotoDataUrl={data.fotoDataUrl} label="" className="h-16 w-16 shrink-0" />
                <div>
                  <p className="text-xs text-neutral-600">Waktu absen</p>
                  <p className="text-lg font-bold text-neutral-900">{formatJam(data.waktu)}</p>
                  <p className="text-xs text-neutral-600">Foto bukti · Live Photo</p>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="px-4 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
          <Button penuh onClick={() => navigate("/m")}>Kembali ke Beranda</Button>
          <button
            type="button"
            onClick={() => navigate("/m/riwayat")}
            className="mt-3 min-h-11 w-full rounded-control text-sm font-semibold text-primary-600 hover:underline focus-visible:outline-2 focus-visible:outline-primary-600"
          >
            Lihat Riwayat
          </button>
        </div>
      </div>
    );
  }

  const info = INFO_GAGAL[hasil as Exclude<HasilAbsensi, "berhasil">];
  return (
    <div className="flex min-h-screen flex-col">
      <TopBar judul="Absensi" kembaliKe="/m" />
      <div className="px-4 pt-3">
        <Stepper langkah={LANGKAH} aktif={info.step} gagal={info.step} />
      </div>

      <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
        <span className="grid h-20 w-20 place-items-center rounded-full bg-danger text-white">
          <X size={40} strokeWidth={2.5} />
        </span>
        <h1 className="mt-4 text-2xl font-bold text-neutral-900">{info.judul}</h1>
        <p className="mt-1 text-sm text-neutral-600">{info.sub}</p>
      </div>

      <div className="flex flex-col gap-3 px-4 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
        <Button penuh onClick={() => navigate(info.tujuan)}>{info.aksi}</Button>
        <Button variant="secondary" penuh onClick={() => navigate("/m")}>Kembali ke Beranda</Button>
      </div>
    </div>
  );
}
