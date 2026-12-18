import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { TriangleAlert } from "lucide-react";
import { MATA_KULIAH, PERTEMUAN_HARI_INI } from "@/data/seed";
import { DEFAULT_DURASI_MENIT, DEFAULT_RADIUS_METER, JUMLAH_PERTEMUAN, MAX_RADIUS_METER, MIN_RADIUS_METER } from "@/constants/config";
import { S } from "@/constants/strings";
import { bukaSesi, cekSesiAktif } from "@/services/sesiService";
import { ambilPusatLokasi } from "@/lib/geo";
import { useDataBerubah } from "@/lib/useDataBerubah";
import PageHeader from "@/components/layout/PageHeader";
import Button from "@/components/ui/Button";
import { tampilkanToast } from "@/components/ui/Toast";
import PetaIlustrasi from "@/components/ui/PetaIlustrasi";

const KELAS = "min-h-11 w-full rounded-control border border-neutral-300 bg-white px-3.5 py-2.5 text-sm text-neutral-900 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-primary-600";

export default function D03BukaSesi() {
  const navigate = useNavigate();
  const [kodeMK, setKodeMK] = useState(PERTEMUAN_HARI_INI.kodeMK);
  const [pertemuanKe, setPertemuanKe] = useState(PERTEMUAN_HARI_INI.pertemuanKe);
  const [durasi, setDurasi] = useState(String(DEFAULT_DURASI_MENIT));
  const [radius, setRadius] = useState(DEFAULT_RADIUS_METER);
  const [sudahAktif, setSudahAktif] = useState(false);
  const [galat, setGalat] = useState("");
  const [memuat, setMemuat] = useState(false);

  const cek = useCallback(async () => {
    const s = await cekSesiAktif(pertemuanKe);
    setSudahAktif(Boolean(s));
  }, [pertemuanKe]);

  useEffect(() => {
    void cek();
  }, [cek]);
  useDataBerubah(() => void cek());

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setGalat("");
    const menit = Number(durasi);
    if (!durasi.trim() || !Number.isFinite(menit) || menit <= 0) {
      setGalat(S.errInputKosong);
      return;
    }
    setMemuat(true);
    try {
      const pusat = await ambilPusatLokasi();
      await bukaSesi(pertemuanKe, menit, radius, pusat);
      tampilkanToast(S.sesiDibuka, "success");
      navigate("/d/sesi/aktif");
    } catch (err) {
      const pesan = err instanceof Error ? err.message : S.sesiSudahDibuka;
      setGalat(pesan);
      setSudahAktif(pesan === S.sesiSudahDibuka);
      tampilkanToast(pesan, "danger");
    } finally {
      setMemuat(false);
    }
  };

  return (
    <>
      <PageHeader judul="Buka Sesi Absensi" subjudul="Atur sesi sebelum QR Code ditampilkan" />

      {sudahAktif && (
        <div role="alert" className="mb-4 flex max-w-[640px] flex-wrap items-center justify-between gap-3 rounded-control bg-warning-bg px-4 py-3.5 text-sm font-semibold text-neutral-900">
          <span className="flex items-center gap-2">
            <TriangleAlert size={18} strokeWidth={2} className="text-warning" />
            {S.sesiSudahDibuka}. Tutup sesi yang aktif sebelum membuat yang baru.
          </span>
          <Link to="/d/sesi/aktif" className="font-semibold text-primary-600 hover:underline">Lihat Sesi Aktif</Link>
        </div>
      )}
      {galat && galat !== S.sesiSudahDibuka && (
        <div role="alert" className="mb-4 max-w-[640px] rounded-control bg-danger-bg px-4 py-3.5 text-sm text-danger">{galat}</div>
      )}

      <form onSubmit={onSubmit} noValidate className="max-w-[640px] rounded-card border border-neutral-300 bg-white p-6">
        <label htmlFor="mk" className="mb-1.5 block text-sm font-semibold">Mata kuliah</label>
        <select id="mk" value={kodeMK} onChange={(e) => setKodeMK(e.target.value)} className={`${KELAS} mb-4`}>
          {MATA_KULIAH.map((m) => (
            <option key={m.kodeMK} value={m.kodeMK}>{m.namaMK} ({m.kodeMK})</option>
          ))}
        </select>

        <label htmlFor="pertemuan" className="mb-1.5 block text-sm font-semibold">Pertemuan</label>
        <select id="pertemuan" value={pertemuanKe} onChange={(e) => setPertemuanKe(Number(e.target.value))} className={`${KELAS} mb-4`}>
          {Array.from({ length: JUMLAH_PERTEMUAN }, (_, i) => i + 1).map((n) => (
            <option key={n} value={n}>Pertemuan {n}</option>
          ))}
        </select>

        <label htmlFor="durasi" className="mb-1.5 block text-sm font-semibold">Durasi sesi (menit)</label>
        <input
          id="durasi"
          type="number"
          min={1}
          max={300}
          value={durasi}
          onChange={(e) => setDurasi(e.target.value)}
          className={`${KELAS} mb-4`}
        />

        <label htmlFor="radius" className="mb-1.5 block text-sm font-semibold">
          Radius lokasi: <span className="text-primary-600">{radius}</span> meter
        </label>
        <input
          id="radius"
          type="range"
          min={MIN_RADIUS_METER}
          max={MAX_RADIUS_METER}
          value={radius}
          onChange={(e) => setRadius(Number(e.target.value))}
          className="mb-4 w-full accent-primary-600"
        />

        <div className="mb-5">
          <PetaIlustrasi status="valid" caption={`Peta ilustrasi · Gedung A, Ruang 301 · radius ${radius} m`} />
        </div>

        <div className="flex flex-wrap gap-3">
          <Button type="submit" disabled={memuat || sudahAktif}>{memuat ? "Membuka..." : "Buka Sesi"}</Button>
          <Button type="button" variant="secondary" onClick={() => navigate("/d")}>Batal</Button>
        </div>
      </form>

      <p className="mt-4 text-xs text-neutral-600">
        {kodeMK === "ADPL" ? "Analisis dan Desain Perangkat Lunak" : kodeMK} · Pertemuan {pertemuanKe}
      </p>
    </>
  );
}
