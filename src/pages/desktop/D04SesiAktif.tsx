import { useCallback, useEffect, useRef, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { QRCodeSVG } from "qrcode.react";
import { TriangleAlert } from "lucide-react";
import type { DataDasbor } from "@/types";
import { PERTEMUAN_HARI_INI, namaMKPanjang } from "@/data/seed";
import { S } from "@/constants/strings";
import { perbaruiQR, tutupSesi } from "@/services/sesiService";
import { getDasbor } from "@/services/absensiService";
import { formatMMSS } from "@/lib/format";
import { useDataBerubah } from "@/lib/useDataBerubah";
import { useSesi } from "@/store/sesiStore";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Dialog from "@/components/ui/Dialog";
import { tampilkanToast } from "@/components/ui/Toast";

export default function D04SesiAktif() {
  const navigate = useNavigate();
  const { sesi, qr, siap, muat } = useSesi();
  const [sekarang, setSekarang] = useState(() => Date.now());
  const [dasbor, setDasbor] = useState<DataDasbor | null>(null);
  const [dialogTutup, setDialogTutup] = useState(false);
  const [menutup, setMenutup] = useState(false);
  const qrMasihProses = useRef(false);

  const muatDasbor = useCallback(async (idPertemuan: number) => {
    setDasbor(await getDasbor(idPertemuan));
  }, []);

  useEffect(() => {
    void muat();
  }, [muat]);

  useDataBerubah(() => {
    void muat();
    if (sesi) void muatDasbor(sesi.idPertemuan);
  });

  // Jam berjalan tiap detik untuk countdown QR dan sisa waktu sesi.
  useEffect(() => {
    const t = setInterval(() => setSekarang(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  const idPertemuan = sesi?.idPertemuan;
  useEffect(() => {
    if (idPertemuan) void muatDasbor(idPertemuan);
  }, [idPertemuan, muatDasbor]);

  const aktif = sesi?.status === "aktif";
  const qrKedaluwarsa = aktif && qr && sekarang >= qr.kedaluwarsaPada;

  // Perbarui token QR tiap QR_INTERVAL_DETIK.
  useEffect(() => {
    if (!aktif || !sesi || !qrKedaluwarsa || qrMasihProses.current) return;
    qrMasihProses.current = true;
    perbaruiQR(sesi.idSesi)
      .then(() => muat())
      .catch(() => undefined)
      .finally(() => { qrMasihProses.current = false; });
  }, [aktif, sesi, qrKedaluwarsa, muat]);

  // Tutup sesi otomatis saat durasi habis.
  const waktuHabis = aktif && sesi && sekarang >= sesi.waktuTutup;
  useEffect(() => {
    if (!waktuHabis || !sesi || menutup) return;
    setMenutup(true);
    tutupSesi(sesi.idSesi)
      .then(() => {
        tampilkanToast(S.sesiBerakhir, "warning");
        return muat();
      })
      .finally(() => setMenutup(false));
  }, [waktuHabis, sesi, menutup, muat]);

  if (!siap) {
    return <div className="grid min-h-[60vh] place-items-center text-sm text-neutral-600">Memuat sesi...</div>;
  }
  if (!sesi) return <Navigate to="/d/sesi/baru" replace />;

  if (sesi.status === "ditutup") {
    return (
      <div className="grid min-h-[70vh] place-items-center">
        <div className="w-full max-w-md rounded-card border border-neutral-300 bg-white p-8 text-center">
          <span className="mx-auto mb-3 grid h-16 w-16 place-items-center rounded-full bg-neutral-100 text-neutral-600">
            <TriangleAlert size={28} strokeWidth={2} />
          </span>
          <h1 className="text-xl font-bold text-neutral-900">{S.sesiBerakhir}</h1>
          <p className="mt-1 mb-6 text-sm text-neutral-600">Sesi {namaMKPanjang(PERTEMUAN_HARI_INI.kodeMK)} · Pertemuan {sesi.idPertemuan} sudah ditutup.</p>
          <div className="flex flex-col gap-3">
            <Button penuh onClick={() => navigate("/d/rekap")}>Lihat Rekap</Button>
            <Button variant="secondary" penuh onClick={() => navigate("/d/sesi/baru")}>Buka Sesi Baru</Button>
          </div>
        </div>
      </div>
    );
  }

  const sisaDetikQR = qr ? Math.max(0, Math.ceil((qr.kedaluwarsaPada - sekarang) / 1000)) : 0;
  const sisaDetikSesi = Math.max(0, Math.ceil((sesi.waktuTutup - sekarang) / 1000));
  const total = dasbor?.daftar.length ?? 0;
  const hadir = dasbor?.hadir ?? 0;

  const konfirmasiTutup = async () => {
    setDialogTutup(false);
    await tutupSesi(sesi.idSesi);
    tampilkanToast(S.sesiDitutup, "success");
    await muat();
    navigate("/d/rekap");
  };

  return (
    <div className="grid items-center gap-8 py-2 lg:grid-cols-[1fr_360px] lg:gap-10">
      <div className="flex flex-col items-center text-center">
        <div className="mb-4 flex flex-col items-center">
          <Badge status="Hadir" label={S.sesiAktif} variasi="success" />
          <h1 className="mt-2 text-2xl font-bold text-neutral-900">ADPL · Pertemuan {sesi.idPertemuan}</h1>
        </div>

        <div className="w-full max-w-[400px] rounded-card border border-neutral-300 bg-white p-4 shadow-sm">
          {qr ? (
            <QRCodeSVG value={qr.token} size={400} level="M" bgColor="#ffffff" fgColor="#111111" marginSize={2} title="QR Code absensi" style={{ width: "100%", height: "auto" }} />
          ) : (
            <div className="grid aspect-square w-full place-items-center text-sm text-neutral-600">QR belum tersedia</div>
          )}
        </div>
        <p className="mt-3 text-sm text-neutral-600">Pindai QR ini dari aplikasi mahasiswa. Kode berubah berkala.</p>
      </div>

      <div className="flex flex-col gap-4">
        <div className="rounded-card border border-neutral-300 bg-white p-5 text-center">
          <span className="text-sm text-neutral-600">QR diperbarui dalam</span>
          <b className="mt-1 block text-4xl leading-tight font-bold text-neutral-900">{formatMMSS(sisaDetikQR)}</b>
        </div>
        <div className="rounded-card border border-neutral-300 bg-white p-5">
          <span className="text-sm text-neutral-600">Sisa waktu sesi</span>
          <b className="mt-1 block text-3xl leading-tight font-bold text-neutral-900">{formatMMSS(sisaDetikSesi)}</b>
          <span className="mt-1 block text-xs text-neutral-600">Durasi {sesi.durasiMenit} menit · radius {sesi.radiusMeter} m</span>
        </div>
        <div className="rounded-card border border-neutral-300 bg-white p-5">
          <span className="text-sm text-neutral-600">Hadir</span>
          <b className="mt-1 block text-3xl leading-tight font-bold text-neutral-900">{hadir} / {total}</b>
          <span className="mt-1 flex items-center gap-1.5 text-xs font-semibold text-success">
            <span className="h-2 w-2 animate-pulse rounded-full bg-success" /> Real-time
          </span>
        </div>
        <Button penuh onClick={() => navigate("/d/dasbor")}>Lihat Dasbor</Button>
        <Button variant="danger" penuh onClick={() => setDialogTutup(true)}>Tutup Sesi</Button>
        <p className="text-center text-xs text-neutral-600">QR berganti tiap 15 detik · sesi ditutup otomatis saat waktu habis</p>
      </div>

      <Dialog open={dialogTutup} onClose={() => setDialogTutup(false)} judul="Konfirmasi">
        <span className="mx-auto mb-3 grid h-16 w-16 place-items-center rounded-full bg-danger-bg text-danger">
          <TriangleAlert size={28} strokeWidth={2} />
        </span>
        <h2 className="mb-2 text-xl font-bold text-neutral-900">Tutup sesi sekarang?</h2>
        <p className="mb-6 text-sm text-neutral-600">Mahasiswa tidak bisa absen lagi setelah sesi ditutup.</p>
        <div className="flex justify-center gap-3">
          <Button variant="secondary" onClick={() => setDialogTutup(false)}>Batal</Button>
          <Button variant="danger" onClick={() => void konfirmasiTutup()}>Tutup Sesi</Button>
        </div>
      </Dialog>
    </div>
  );
}
