import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Users } from "lucide-react";
import type { DataDasbor } from "@/types";
import { LOKASI_KELAS, PERTEMUAN_HARI_INI } from "@/data/seed";
import { S } from "@/constants/strings";
import { getDasbor } from "@/services/absensiService";
import { formatJam } from "@/lib/format";
import { useDataBerubah } from "@/lib/useDataBerubah";
import PageHeader from "@/components/layout/PageHeader";
import StatCard from "@/components/ui/StatCard";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Skeleton from "@/components/ui/Skeleton";
import EmptyState from "@/components/ui/EmptyState";
import D06DetailPanel from "@/components/dosen/D06DetailPanel";

const KELAS = "min-h-11 rounded-control border border-neutral-300 bg-white px-3.5 py-2.5 text-sm text-neutral-900 focus-visible:outline-2 focus-visible:outline-primary-600";

export default function D05Dasbor() {
  const [params, setParams] = useSearchParams();
  const [data, setData] = useState<DataDasbor | null>(null);
  const [memuat, setMemuat] = useState(true);
  const [cari, setCari] = useState("");
  const mhsDipilih = params.get("mhs");

  const muat = useCallback(async () => {
    setData(await getDasbor(PERTEMUAN_HARI_INI.idPertemuan));
    setMemuat(false);
  }, []);

  useEffect(() => {
    void muat();
  }, [muat]);
  useDataBerubah(() => void muat());

  const daftar = useMemo(() => {
    const q = cari.trim().toLowerCase();
    const semua = data?.daftar ?? [];
    return q ? semua.filter((b) => b.nama.toLowerCase().includes(q) || b.nim.includes(q)) : semua;
  }, [data, cari]);

  const barisDipilih = data?.daftar.find((b) => b.nim === mhsDipilih) ?? null;
  const bukaDetail = (nim: string) => {
    const next = new URLSearchParams(params);
    next.set("mhs", nim);
    setParams(next, { replace: true });
  };
  const tutupDetail = () => {
    const next = new URLSearchParams(params);
    next.delete("mhs");
    setParams(next, { replace: true });
  };

  return (
    <>
      <PageHeader
        judul="Dasbor Kehadiran"
        subjudul={`ADPL · Pertemuan ${PERTEMUAN_HARI_INI.pertemuanKe}`}
        aksi={<Link to="/d/sesi/aktif"><Button ukuran="M">Lihat QR</Button></Link>}
      />

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <select aria-label="Mata kuliah" className={KELAS} defaultValue="ADPL">
          <option value="ADPL">ADPL</option>
        </select>
        <select aria-label="Pertemuan" className={KELAS} defaultValue="8">
          <option value="8">Pertemuan {PERTEMUAN_HARI_INI.pertemuanKe}</option>
        </select>
        <input
          aria-label="Cari nama atau NIM"
          placeholder="Cari nama atau NIM"
          value={cari}
          onChange={(e) => setCari(e.target.value)}
          className={`${KELAS} w-full sm:w-64`}
        />
        <span className="ml-auto flex items-center gap-1.5 text-xs font-semibold text-success">
          <span className="h-2 w-2 animate-pulse rounded-full bg-success" /> Real-time
        </span>
      </div>

      {memuat ? (
        <div className="flex flex-col gap-4">
          <div className="grid gap-4 md:grid-cols-3">
            <Skeleton className="h-28" /><Skeleton className="h-28" /><Skeleton className="h-28" />
          </div>
          <Skeleton className="h-72" />
        </div>
      ) : !data ? (
        <EmptyState
          ikon={Users}
          judul={S.kosongDasbor}
          deskripsi="Buka sesi absensi terlebih dahulu agar kehadiran mahasiswa tampil di sini."
          aksi={<Link to="/d/sesi/baru"><Button>Buka Sesi</Button></Link>}
        />
      ) : (
        <>
          <div className="mb-4 grid gap-4 md:grid-cols-3">
            <StatCard label="Hadir" value={data.hadir} aksen="success" />
            <StatCard label="Belum hadir" value={data.belumHadir} />
            <StatCard label="Persentase" value={`${data.persentase}%`} aksen="primary" />
          </div>

          <div className="overflow-x-auto rounded-card border border-neutral-300 bg-white px-5 py-2">
            <table className="w-full min-w-[640px] text-sm">
              <thead>
                <tr className="text-left text-xs text-neutral-600">
                  <th className="px-2 py-2.5 font-medium">NIM</th>
                  <th className="px-2 py-2.5 font-medium">Nama</th>
                  <th className="px-2 py-2.5 font-medium">Waktu absen</th>
                  <th className="px-2 py-2.5 font-medium">Status</th>
                  <th className="px-2 py-2.5" />
                </tr>
              </thead>
              <tbody>
                {daftar.map((b) => (
                  <tr key={b.nim} className="border-t border-neutral-300">
                    <td className="px-2 py-3">{b.nim}</td>
                    <td className="px-2 py-3 font-semibold text-neutral-900">{b.nama}</td>
                    <td className="px-2 py-3">{b.waktu ? `${formatJam(b.waktu)}${b.status === "Terlambat" ? " (telat)" : ""}` : "-"}</td>
                    <td className="px-2 py-3"><Badge status={b.status} /></td>
                    <td className="px-2 py-3 text-right">
                      <Button variant="secondary" ukuran="M" onClick={() => bukaDetail(b.nim)}>Detail</Button>
                    </td>
                  </tr>
                ))}
                {daftar.length === 0 && (
                  <tr><td colSpan={5} className="px-2 py-8 text-center text-neutral-600">Tidak ada mahasiswa yang cocok dengan pencarian.</td></tr>
                )}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-xs text-neutral-600">Lokasi kelas: {LOKASI_KELAS.nama} · {data.daftar.length} mahasiswa</p>
        </>
      )}

      {barisDipilih && <D06DetailPanel baris={barisDipilih} onTutup={tutupDetail} />}
    </>
  );
}
