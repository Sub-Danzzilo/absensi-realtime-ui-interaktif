import { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { Check, Flashlight, LoaderCircle } from "lucide-react";
import { Scanner, type IDetectedBarcode } from "@yudiel/react-qr-scanner";
import { PERTEMUAN_HARI_INI } from "@/data/seed";
import { S } from "@/constants/strings";
import { MOCK_HW } from "@/lib/geo";
import { bacaDev } from "@/lib/dev";
import { useDataBerubah } from "@/lib/useDataBerubah";
import { cekSesiAktif, getQR } from "@/services/sesiService";
import { validasiQR } from "@/services/absensiService";
import { useAbsensi } from "@/store/absensiStore";
import TopBar from "@/components/layout/TopBar";
import Stepper from "@/components/ui/Stepper";
import Button from "@/components/ui/Button";

export default function M04ScanQR() {
  const navigate = useNavigate();
  const setAlur = useAbsensi((s) => s.setAlur);
  const [terdeteksi, setTerdeteksi] = useState(false);
  const [lampu, setLampu] = useState(false);
  const [izinKamera, setIzinKamera] = useState(() => bacaDev().izinKamera);
  useDataBerubah(() => setIzinKamera(bacaDev().izinKamera));

  const periksaToken = useCallback(
    async (token: string, idSesi: number) => {
      try {
        const valid = await validasiQR(token);
        if (valid) {
          setTerdeteksi(true);
          setAlur({ idSesi, token });
          await new Promise((r) => setTimeout(r, 700));
          navigate("/m/absen/foto", { replace: true });
        } else {
          navigate("/m/absen/status/qr-tidak-valid", { replace: true });
        }
      } catch {
        navigate("/m/absen/status/sesi-belum-dibuka", { replace: true });
      }
    },
    [navigate, setAlur],
  );

  // Mode mock: cek sesi + token aktif setelah jeda singkat.
  useEffect(() => {
    if (!MOCK_HW) return;
    let batal = false;
    (async () => {
      const sesi = await cekSesiAktif(PERTEMUAN_HARI_INI.idPertemuan);
      if (batal) return;
      if (!sesi) {
        navigate("/m/absen/status/sesi-belum-dibuka", { replace: true });
        return;
      }
      await new Promise((r) => setTimeout(r, 2200));
      if (batal) return;
      const qr = await getQR();
      if (batal) return;
      if (!qr) {
        navigate("/m/absen/status/qr-tidak-valid", { replace: true });
        return;
      }
      await periksaToken(qr.token, sesi.idSesi);
    })();
    return () => { batal = true; };
  }, [navigate, periksaToken]);

  const onScan = (hasil: IDetectedBarcode[]) => {
    if (terdeteksi) return;
    const token = hasil[0]?.rawValue;
    if (!token) return;
    void (async () => {
      const sesi = await cekSesiAktif(PERTEMUAN_HARI_INI.idPertemuan);
      if (!sesi) {
        navigate("/m/absen/status/sesi-belum-dibuka", { replace: true });
        return;
      }
      await periksaToken(token, sesi.idSesi);
    })();
  };

  return (
    <div className="flex min-h-screen flex-col bg-app-bg">
      <TopBar judul="Absensi" kembaliKe="/m/absen" />
      <div className="px-4 pt-3">
        <Stepper langkah={["Lokasi", "QR", "Foto"]} aktif={1} />
      </div>

      <div className="flex flex-1 flex-col items-center px-4 pt-5 pb-4">
        <h2 className="text-lg font-semibold text-neutral-900">Scan QR Code</h2>
        <p className="mt-1 max-w-[280px] text-center text-sm text-neutral-600">
          Arahkan kamera ke QR Code yang ditampilkan dosen
        </p>

        <div className="relative mt-5 grid h-[300px] w-full max-w-[320px] place-items-center overflow-hidden rounded-card bg-neutral-900">
          {!MOCK_HW && izinKamera ? (
            <div className="absolute inset-0 [&_video]:h-full [&_video]:w-full [&_video]:object-cover">
              <Scanner onScan={onScan} constraints={{ facingMode: "environment" }} components={{ finder: false }} />
            </div>
          ) : null}
          {terdeteksi && <span className="absolute inset-0 bg-success/20" aria-hidden="true" />}
          <span aria-hidden="true" className="pointer-events-none absolute top-9 left-7 h-10 w-10 border-t-4 border-l-4 border-white" />
          <span aria-hidden="true" className="pointer-events-none absolute top-9 right-7 h-10 w-10 border-t-4 border-r-4 border-white" />
          <span aria-hidden="true" className="pointer-events-none absolute bottom-9 left-7 h-10 w-10 border-b-4 border-l-4 border-white" />
          <span aria-hidden="true" className="pointer-events-none absolute right-7 bottom-9 h-10 w-10 border-b-4 border-r-4 border-white" />
          <span aria-hidden="true" className="pointer-events-none absolute inset-x-12 top-1/2 h-0.5 bg-white/90" />
        </div>

        {!MOCK_HW && !izinKamera && (
          <p className="mt-3 text-center text-xs text-danger">Izin kamera belum diberikan. Aktifkan izin kamera lalu muat ulang.</p>
        )}

        <div
          role="status"
          className={`mt-6 flex min-h-11 w-full items-center gap-2 rounded-control px-4 text-sm font-medium ${terdeteksi ? "bg-success-bg text-success" : "bg-primary-100 text-neutral-600"}`}
        >
          {terdeteksi ? <Check size={18} strokeWidth={2} /> : <LoaderCircle size={18} strokeWidth={2} className="animate-spin" />}
          {terdeteksi ? S.qrTerdeteksi : S.mencariQR}
        </div>

        <p className="mt-3 text-center text-xs text-neutral-600">QR berubah berkala, scan dari layar kelas</p>
      </div>

      <div className="grid grid-cols-2 gap-3 px-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
        <Button variant="secondary" penuh onClick={() => setLampu((v) => !v)} aria-pressed={lampu}>
          <Flashlight size={18} strokeWidth={2} /> {lampu ? "Matikan lampu" : "Nyalakan lampu"}
        </Button>
        <Button variant="secondary" penuh onClick={() => navigate("/m")}>Batal</Button>
      </div>
    </div>
  );
}
