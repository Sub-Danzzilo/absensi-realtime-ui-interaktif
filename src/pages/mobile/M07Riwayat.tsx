import { useCallback, useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { CalendarDays, ChevronDown, History } from "lucide-react";
import type { Absensi } from "@/types";
import { MATA_KULIAH, MAHASISWA_DEMO } from "@/data/seed";
import { S } from "@/constants/strings";
import { getRiwayat } from "@/services/absensiService";
import { formatTanggalPendek } from "@/lib/format";
import { useDataBerubah } from "@/lib/useDataBerubah";
import { useAuth } from "@/store/authStore";
import TopBar from "@/components/layout/TopBar";
import Badge from "@/components/ui/Badge";
import FilterChip from "@/components/ui/FilterChip";
import Skeleton from "@/components/ui/Skeleton";
import EmptyState from "@/components/ui/EmptyState";
import Button from "@/components/ui/Button";

export default function M07Riwayat() {
  const user = useAuth((s) => s.user);
  const [params, setParams] = useSearchParams();
  const mk = params.get("mk") ?? "";
  const tanggal = params.get("tanggal") ?? "";
  const [daftar, setDaftar] = useState<Absensi[]>([]);
  const [memuat, setMemuat] = useState(true);
  const [bukaTanggal, setBukaTanggal] = useState(false);

  const muat = useCallback(async () => {
    const r = await getRiwayat(user?.nim ?? MAHASISWA_DEMO.nim!, { kodeMK: mk || undefined, tanggal: tanggal || undefined });
    setDaftar(r);
    setMemuat(false);
  }, [user?.nim, mk, tanggal]);

  useEffect(() => {
    setMemuat(true);
    const t = setTimeout(() => void muat(), 300);
    return () => clearTimeout(t);
  }, [muat]);

  useDataBerubah(() => void muat());

  const setFilter = (kunci: string, nilai: string) => {
    const next = new URLSearchParams(params);
    if (nilai) next.set(kunci, nilai);
    else next.delete(kunci);
    setParams(next, { replace: true });
  };

  const hapusFilter = () => {
    setParams(new URLSearchParams(), { replace: true });
    setBukaTanggal(false);
  };

  const filterAktif = Boolean(mk || tanggal);
  const namaMKTerpilih = MATA_KULIAH.find((m) => m.kodeMK === mk)?.kodeMK;
  const keterangan = [namaMKTerpilih, tanggal].filter(Boolean).join(" · ");

  return (
    <div>
      <TopBar judul="Riwayat Kehadiran" kembaliKe="/m" />

      <div className="px-4 pt-4">
        <div className="flex flex-wrap items-center gap-2">
          <FilterChip aktif={!filterAktif} onClick={hapusFilter}>Semua</FilterChip>
          <div className={`relative inline-flex min-h-11 items-center rounded-full border ${mk ? "border-primary-600 bg-primary-100" : "border-neutral-300 bg-white"}`}>
            <select
              aria-label="Filter mata kuliah"
              value={mk}
              onChange={(e) => setFilter("mk", e.target.value)}
              className={`min-h-11 appearance-none bg-transparent pr-9 pl-4 text-sm font-medium outline-none focus-visible:outline-2 focus-visible:outline-primary-600 ${mk ? "text-primary-600" : "text-neutral-600"}`}
            >
              <option value="">Mata Kuliah</option>
              {MATA_KULIAH.map((m) => (
                <option key={m.kodeMK} value={m.kodeMK}>{m.kodeMK}</option>
              ))}
            </select>
            <ChevronDown size={18} strokeWidth={2} className="pointer-events-none absolute right-3 text-neutral-600" />
          </div>
          <FilterChip aktif={Boolean(tanggal)} onClick={() => setBukaTanggal((v) => !v)}>
            <CalendarDays size={18} strokeWidth={2} /> {tanggal || "Tanggal"}
          </FilterChip>
          {bukaTanggal && (
            <input
              type="date"
              aria-label="Filter tanggal"
              value={tanggal}
              onChange={(e) => setFilter("tanggal", e.target.value)}
              className="min-h-11 w-full rounded-control border border-neutral-300 bg-white px-3 text-sm focus-visible:outline-2 focus-visible:outline-primary-600"
            />
          )}
        </div>

        {filterAktif && (
          <div className="mt-3 flex items-center justify-between gap-2 text-sm">
            <span className="text-primary-600">Filter: {keterangan}</span>
            <button type="button" onClick={hapusFilter} className="min-h-11 font-semibold text-primary-600 hover:underline focus-visible:outline-2 focus-visible:outline-primary-600">
              Hapus filter
            </button>
          </div>
        )}

        <div className="mt-4 mb-2 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-neutral-900">Riwayat {namaMKTerpilih ?? "Terbaru"}</h2>
          {!memuat && <span className="text-xs text-neutral-600">{daftar.length} terbaru</span>}
        </div>

        {memuat ? (
          <div className="flex flex-col gap-2">
            <Skeleton className="h-[62px]" />
            <Skeleton className="h-[62px]" />
            <Skeleton className="h-[62px]" />
            <Skeleton className="h-[62px]" />
          </div>
        ) : daftar.length === 0 ? (
          <EmptyState
            ikon={History}
            judul={S.kosongRiwayat}
            deskripsi={filterAktif ? "Coba hapus filter untuk melihat semua riwayat." : "Riwayat absensi Anda akan muncul di sini."}
            aksi={filterAktif ? <Button variant="secondary" onClick={hapusFilter}>Hapus filter</Button> : undefined}
          />
        ) : (
          <>
            <div className="flex flex-col gap-2">
              {daftar.map((r) => (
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
            <p className="mt-3 mb-4 text-xs text-neutral-600">
              Menampilkan {daftar.length} riwayat terbaru{filterAktif && namaMKTerpilih ? ` untuk ${namaMKTerpilih}` : ""}
            </p>
          </>
        )}
      </div>
    </div>
  );
}
