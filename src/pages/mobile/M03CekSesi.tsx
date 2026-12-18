import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Camera, Check, Info, MapPin } from "lucide-react";
import type { SesiAbsensi } from "@/types";
import { LOKASI_KELAS, PERTEMUAN_HARI_INI, namaMKPanjang } from "@/data/seed";
import { S } from "@/constants/strings";
import { MOCK_HW, getPosisi } from "@/lib/geo";
import { bacaDev, setDev, type DevConfig } from "@/lib/dev";
import { useCloud } from "@/lib/cloud";
import { useDataBerubah } from "@/lib/useDataBerubah";
import { cekSesiAktif } from "@/services/sesiService";
import { validasiLokasi } from "@/services/absensiService";
import { useAbsensi } from "@/store/absensiStore";
import TopBar from "@/components/layout/TopBar";
import Stepper from "@/components/ui/Stepper";
import Button from "@/components/ui/Button";
import Toggle from "@/components/ui/Toggle";
import PetaIlustrasi from "@/components/ui/PetaIlustrasi";

type StatusLokasi = "idle" | "memuat" | "valid" | "luar";

export default function M03CekSesi() {
  const navigate = useNavigate();
  const setAlur = useAbsensi((s) => s.setAlur);
  const [sesi, setSesi] = useState<SesiAbsensi | null>(null);
  const [siap, setSiap] = useState(false);
  const [dev, setDevState] = useState<DevConfig>(() => bacaDev());
  const [izinAsli, setIzinAsli] = useState({ lokasi: false, kamera: false });
  const [statusLokasi, setStatusLokasi] = useState<StatusLokasi>("idle");

  // Mode asli: izin browser harus diberikan; panel dev bisa memaksa izin mati.
  const izinLokasi = MOCK_HW ? dev.izinLokasi : dev.izinLokasi && izinAsli.lokasi;
  const izinKamera = MOCK_HW ? dev.izinKamera : dev.izinKamera && izinAsli.kamera;

  const muatSesi = useCallback(async () => {
    let s = await cekSesiAktif(PERTEMUAN_HARI_INI.idPertemuan);
    // Saat sinkron cloud belum tersambung, beri waktu state sesi dari perangkat lain tiba.
    if (!s && useCloud.getState().status !== "terhubung") {
      for (let i = 0; i < 3 && !s; i++) {
        await new Promise((r) => setTimeout(r, 700));
        s = await cekSesiAktif(PERTEMUAN_HARI_INI.idPertemuan);
      }
    }
    setSesi(s);
    setSiap(true);
    if (!s) navigate("/m/absen/status/sesi-belum-dibuka", { replace: true });
  }, [navigate]);

  useEffect(() => {
    void muatSesi();
  }, [muatSesi]);

  useDataBerubah(() => {
    setDevState(bacaDev());
    void muatSesi();
  });

  // Pengecekan GPS otomatis saat izin lokasi aktif.
  const posisiLuar = dev.posisiLuar;
  useEffect(() => {
    if (!siap || !izinLokasi) {
      setStatusLokasi("idle");
      return;
    }
    let batal = false;
    setStatusLokasi("memuat");
    (async () => {
      try {
        const pos = await getPosisi();
        if (batal) return;
        const valid = await validasiLokasi(pos.lat, pos.lng);
        if (batal) return;
        if (valid) {
          setAlur({ idSesi: sesi?.idSesi, lat: pos.lat, lng: pos.lng });
          setStatusLokasi("valid");
        } else {
          setAlur({ lat: pos.lat, lng: pos.lng });
          setStatusLokasi("luar");
          navigate("/m/absen/status/lokasi-luar", { replace: true });
        }
      } catch {
        if (!batal) setStatusLokasi("idle");
      }
    })();
    return () => { batal = true; };
  }, [siap, izinLokasi, posisiLuar, sesi?.idSesi, navigate, setAlur]);

  const ubahIzinLokasi = (v: boolean) => {
    if (MOCK_HW) {
      setDev({ izinLokasi: v });
      setDevState(bacaDev());
      return;
    }
    if (!v) {
      setIzinAsli((p) => ({ ...p, lokasi: false }));
      return;
    }
    if (!dev.izinLokasi) {
      setDev({ izinLokasi: true });
      setDevState(bacaDev());
    }
    if (!navigator.geolocation) {
      setIzinAsli((p) => ({ ...p, lokasi: false }));
      return;
    }
    // Toggle langsung aktif agar responsif; kembalikan jika izin ditolak.
    setIzinAsli((p) => ({ ...p, lokasi: true }));
    navigator.geolocation.getCurrentPosition(
      () => setIzinAsli((p) => ({ ...p, lokasi: true })),
      () => setIzinAsli((p) => ({ ...p, lokasi: false })),
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 60000 },
    );
  };

  const ubahIzinKamera = (v: boolean) => {
    if (MOCK_HW) {
      setDev({ izinKamera: v });
      setDevState(bacaDev());
      return;
    }
    if (!v) {
      setIzinAsli((p) => ({ ...p, kamera: false }));
      return;
    }
    if (!dev.izinKamera) {
      setDev({ izinKamera: true });
      setDevState(bacaDev());
    }
    if (!navigator.mediaDevices?.getUserMedia) {
      setIzinAsli((p) => ({ ...p, kamera: false }));
      return;
    }
    // Toggle langsung aktif agar responsif; kembalikan jika izin ditolak.
    setIzinAsli((p) => ({ ...p, kamera: true }));
    navigator.mediaDevices
      .getUserMedia({ video: true })
      .then((stream) => {
        stream.getTracks().forEach((t) => t.stop());
        setIzinAsli((p) => ({ ...p, kamera: true }));
      })
      .catch(() => setIzinAsli((p) => ({ ...p, kamera: false })));
  };

  const izinLengkap = izinLokasi && izinKamera;
  const lanjutAktif = izinLengkap && statusLokasi === "valid" && Boolean(sesi);
  const pusatLokasi = {
    lat: sesi?.latitude ?? LOKASI_KELAS.lat,
    lng: sesi?.longitude ?? LOKASI_KELAS.lng,
  };

  let teksFooter = "Lokasi valid. Anda dapat melanjutkan.";
  if (!izinLengkap) teksFooter = "Izinkan Lokasi dan Kamera terlebih dahulu.";
  else if (statusLokasi === "memuat") teksFooter = S.mengambilGPS;

  return (
    <div className="flex min-h-screen flex-col">
      <TopBar judul="Absensi" kembaliKe="/m" />
      <div className="px-4 pt-3">
        <Stepper langkah={["Lokasi", "QR", "Foto"]} aktif={0} />
      </div>

      <div className="flex-1 px-4 pt-4 pb-4">
        <div className="rounded-card border border-neutral-300 bg-white p-4">
          <h2 className="font-semibold text-neutral-900">{namaMKPanjang(PERTEMUAN_HARI_INI.kodeMK)}</h2>
          <p className="mt-1 text-sm text-neutral-600">
            Pertemuan {PERTEMUAN_HARI_INI.pertemuanKe} · {PERTEMUAN_HARI_INI.jam}
          </p>
          <p className="mt-1 text-xs text-neutral-600">{PERTEMUAN_HARI_INI.ruang}</p>
        </div>

        <h3 className="mt-5 mb-2 text-lg font-semibold text-neutral-900">Izin Perangkat</h3>
        <div className="rounded-card border border-neutral-300 bg-white px-4 py-1">
          <div className="flex items-center gap-3 border-b border-neutral-300 py-3">
            <MapPin size={22} strokeWidth={2} className="shrink-0 text-neutral-900" />
            <div className="flex-1">
              <p className="text-sm font-semibold text-neutral-900">Lokasi</p>
              <p className="text-xs text-neutral-600">{izinLokasi ? "Diizinkan" : "Belum diizinkan"}</p>
            </div>
            <Toggle checked={izinLokasi} onChange={ubahIzinLokasi} label="Izin lokasi" />
          </div>
          <div className="flex items-center gap-3 py-3">
            <Camera size={22} strokeWidth={2} className="shrink-0 text-neutral-900" />
            <div className="flex-1">
              <p className="text-sm font-semibold text-neutral-900">Kamera</p>
              <p className="text-xs text-neutral-600">{izinKamera ? "Diizinkan" : "Belum diizinkan"}</p>
            </div>
            <Toggle checked={izinKamera} onChange={ubahIzinKamera} label="Izin kamera" />
          </div>
        </div>

        <div className="mt-4 rounded-card border border-neutral-300 bg-white p-4">
          {!izinLengkap ? (
            <div role="status" className="mb-3 flex items-center gap-2 rounded-control bg-warning-bg px-3 py-3 text-sm text-neutral-900">
              <Info size={18} strokeWidth={2} className="shrink-0 text-warning" /> Izin belum diberikan
            </div>
          ) : statusLokasi === "valid" ? (
            <div role="status" className="mb-3 flex items-center gap-2 rounded-control bg-success-bg px-3 py-3 text-sm text-neutral-900">
              <Check size={18} strokeWidth={2} className="shrink-0 text-success" /> Lokasi sesuai area kelas
            </div>
          ) : statusLokasi === "memuat" ? (
            <div role="status" className="mb-3 flex items-center gap-2 rounded-control bg-neutral-100 px-3 py-3 text-sm text-neutral-900">
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-neutral-300 border-t-primary-600" /> {S.mengambilGPS}
            </div>
          ) : statusLokasi === "luar" ? (
            <div role="status" className="mb-3 rounded-control bg-danger-bg px-3 py-3 text-sm text-danger">{S.lokasiLuar}</div>
          ) : null}

          <PetaIlustrasi
            status={statusLokasi === "valid" ? "valid" : "belum"}
            caption={
              statusLokasi === "valid"
                ? `Peta ilustrasi · Posisi di dalam area kelas (${Math.round(pusatLokasi.lat * 1000) / 1000}, ${Math.round(pusatLokasi.lng * 1000) / 1000})`
                : "Peta ilustrasi · Lokasi belum diperiksa"
            }
          />
        </div>
      </div>

      <footer className="border-t border-neutral-300 bg-white px-4 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))]">
        <p className="mb-2 text-center text-xs text-neutral-600">{teksFooter}</p>
        <Button penuh disabled={!lanjutAktif} onClick={() => navigate("/m/absen/qr")}>
          Lanjut Scan QR
        </Button>
      </footer>
    </div>
  );
}
