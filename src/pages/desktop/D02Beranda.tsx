import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { PERTEMUAN_HARI_INI, namaMKPanjang } from "@/data/seed";
import { TOTAL_MAHASISWA_KELAS } from "@/constants/config";
import { getDasbor } from "@/services/absensiService";
import { cekSesiAktif } from "@/services/sesiService";
import { useDataBerubah } from "@/lib/useDataBerubah";
import PageHeader from "@/components/layout/PageHeader";
import StatCard from "@/components/ui/StatCard";
import Button from "@/components/ui/Button";

const JADWAL = [
  { kodeMK: "ADPL", nama: "Analisis dan Desain Perangkat Lunak", jam: "08.00–09.40", ruang: "Ruang 301", aksi: "Buka Sesi", tujuan: "/d/sesi/baru" },
  { kodeMK: "BDL", nama: "Basis Data Lanjut", jam: "10.00–11.40", ruang: "Ruang 204", aksi: "Lihat Dasbor", tujuan: "/d/dasbor" },
  { kodeMK: "PW", nama: "Pemrograman Web", jam: "13.00–14.40", ruang: "Lab 2", aksi: "Lihat Rekap", tujuan: "/d/rekap" },
];

export default function D02Beranda() {
  const navigate = useNavigate();
  const [hadir, setHadir] = useState(18);
  const [sesiAktif, setSesiAktif] = useState(false);

  const muat = useCallback(async () => {
    const [d, s] = await Promise.all([
      getDasbor(PERTEMUAN_HARI_INI.idPertemuan),
      cekSesiAktif(PERTEMUAN_HARI_INI.idPertemuan),
    ]);
    setSesiAktif(Boolean(s));
    // 10 kehadiran awal dari data dummy + 8 kehadiran kelas lain; kenaikan real-time ikut terhitung.
    setHadir(d ? 18 + Math.max(0, d.hadir - 10) : 18);
  }, []);

  useEffect(() => {
    void muat();
  }, [muat]);
  useDataBerubah(() => void muat());

  const persentase = Math.round((hadir / TOTAL_MAHASISWA_KELAS) * 100);

  return (
    <>
      <PageHeader judul="Beranda" subjudul="Kamis, 4 Desember 2026" />

      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-card bg-primary-600 p-6 text-white">
        <div>
          <h2 className="text-lg font-semibold">Mulai sesi absensi</h2>
          <p className="mt-1 text-sm opacity-85">
            ADPL · Pertemuan {PERTEMUAN_HARI_INI.pertemuanKe} · {PERTEMUAN_HARI_INI.jam} · {PERTEMUAN_HARI_INI.ruang}
          </p>
        </div>
        <Button
          className="bg-white text-primary-600 hover:bg-primary-100"
          onClick={() => navigate(sesiAktif ? "/d/sesi/aktif" : "/d/sesi/baru")}
        >
          {sesiAktif ? "Lihat Sesi Aktif" : "Buka Sesi"}
        </Button>
      </div>

      <div className="mb-6 grid gap-4 md:grid-cols-3">
        <StatCard label="Total mahasiswa" value={TOTAL_MAHASISWA_KELAS} />
        <StatCard label="Hadir hari ini" value={hadir} aksen="success" />
        <StatCard label="Persentase" value={`${persentase}%`} aksen="primary" />
      </div>

      <div className="rounded-card border border-neutral-300 bg-white p-6">
        <h3 className="mb-2 text-lg font-semibold text-neutral-900">Jadwal mengajar hari ini</h3>
        {JADWAL.map((j) => (
          <div key={j.kodeMK} className="flex flex-wrap items-center justify-between gap-3 border-t border-neutral-300 py-4 first:border-0">
            <div>
              <p className="font-semibold text-neutral-900">{j.nama}</p>
              <p className="text-sm text-neutral-600">{j.jam} · {j.ruang}</p>
            </div>
            <Button variant="secondary" ukuran="M" onClick={() => navigate(j.tujuan)}>{j.aksi}</Button>
          </div>
        ))}
      </div>

      <p className="mt-4 text-xs text-neutral-600">
        Kelas yang sedang dibuka: {namaMKPanjang(PERTEMUAN_HARI_INI.kodeMK)} · Pertemuan {PERTEMUAN_HARI_INI.pertemuanKe}
      </p>
    </>
  );
}
