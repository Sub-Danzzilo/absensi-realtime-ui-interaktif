import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import type { Absensi, SesiAbsensi } from "@/types";
import { PERTEMUAN_HARI_INI, RINGKASAN_MAHASISWA, namaMKPanjang } from "@/data/seed";
import { S } from "@/constants/strings";
import { cekSesiAktif } from "@/services/sesiService";
import { getRiwayat } from "@/services/absensiService";
import { formatTanggalPendek } from "@/lib/format";
import { useDataBerubah } from "@/lib/useDataBerubah";
import { useAuth } from "@/store/authStore";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import StatCard from "@/components/ui/StatCard";
import Skeleton from "@/components/ui/Skeleton";

export default function M02Beranda() {
  const user = useAuth((s) => s.user);
  const navigate = useNavigate();
  const [sesi, setSesi] = useState<SesiAbsensi | null>(null);
  const [riwayat, setRiwayat] = useState<Absensi[]>([]);
  const [memuat, setMemuat] = useState(true);

  const muat = useCallback(async () => {
    const [s, r] = await Promise.all([
      cekSesiAktif(PERTEMUAN_HARI_INI.idPertemuan),
      getRiwayat(user?.nim ?? ""),
    ]);
    setSesi(s);
    setRiwayat(r.slice(0, 3));
    setMemuat(false);
  }, [user?.nim]);

  useEffect(() => {
    void muat();
  }, [muat]);
  useDataBerubah(() => void muat());

  const sesiAktif = Boolean(sesi);

  return (
    <div className="px-4 pt-5 pb-4">
      <header className="mb-4">
        <h1 className="text-2xl font-bold text-neutral-900">Halo, {user?.nama ?? "Muhammad Riski"}</h1>
        <p className="text-xs text-neutral-600">NIM {user?.nim ?? "25091397078"}</p>
      </header>

      <div className="mb-2 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-neutral-900">Kelas Hari Ini</h2>
        <Badge status={sesiAktif ? "Hadir" : "Belum Hadir"} label={sesiAktif ? S.sesiDibukaBadge : S.sesiBelumDibuka} variasi={sesiAktif ? "success" : "neutral"} />
      </div>

      <div className="rounded-card border border-neutral-300 bg-white p-4">
        <h3 className="font-semibold text-neutral-900">{namaMKPanjang(PERTEMUAN_HARI_INI.kodeMK)}</h3>
        <p className="mt-1 text-sm text-neutral-600">
          Pertemuan {PERTEMUAN_HARI_INI.pertemuanKe} · {PERTEMUAN_HARI_INI.jam}
        </p>
        <p className="mt-1 text-xs text-neutral-600">{PERTEMUAN_HARI_INI.ruang}</p>
      </div>

      <Button penuh className="mt-3" disabled={!sesiAktif || memuat} onClick={() => navigate("/m/absen")}>
        Absen Sekarang
      </Button>

      <h2 className="mt-6 mb-2 text-lg font-semibold text-neutral-900">Ringkasan Kehadiran</h2>
      <div className="grid grid-cols-3 gap-2">
        <StatCard label="Hadir" value={RINGKASAN_MAHASISWA.hadir} className="p-3" />
        <StatCard label="Terlambat" value={RINGKASAN_MAHASISWA.terlambat} className="p-3" />
        <StatCard label="Persentase" value={`${RINGKASAN_MAHASISWA.persentase}%`} className="p-3" />
      </div>
      <p className="mt-2 text-xs text-neutral-600">
        {RINGKASAN_MAHASISWA.diikuti} dari {RINGKASAN_MAHASISWA.total} perkuliahan diikuti
      </p>

      <div className="mt-6 mb-2 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-neutral-900">Riwayat Terakhir</h2>
        <Link to="/m/riwayat" className="text-sm font-semibold text-primary-600 hover:underline">
          Lihat semua
        </Link>
      </div>

      {memuat ? (
        <div className="flex flex-col gap-2">
          <Skeleton className="h-[62px]" />
          <Skeleton className="h-[62px]" />
          <Skeleton className="h-[62px]" />
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {riwayat.map((r) => (
            <Link
              key={r.idAbsensi}
              to={`/m/riwayat/${r.idAbsensi}`}
              className="flex items-center justify-between gap-2 rounded-card border border-neutral-300 bg-white px-4 py-3 hover:border-primary-600 focus-visible:outline-2 focus-visible:outline-primary-600"
            >
              <div>
                <p className="text-sm font-semibold text-neutral-900">{r.kodeMK}</p>
                <p className="text-xs text-neutral-600">
                  Pert. {r.pertemuanKe} · {formatTanggalPendek(r.waktu)}
                </p>
              </div>
              <Badge status={r.status} />
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
