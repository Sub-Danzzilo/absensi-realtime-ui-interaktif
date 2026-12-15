import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { FlaskConical, RotateCcw, X } from "lucide-react";
import { bacaDev, modeDevAktif, onModeDevBerubah, setDev, setModeDev, type DevConfig } from "@/lib/dev";
import { resetDataDemo } from "@/lib/storage";
import { MOCK_HW } from "@/lib/geo";
import { useCloud } from "@/lib/cloud";
import Toggle from "@/components/ui/Toggle";

const OPSI: { kunci: keyof DevConfig; label: string }[] = [
  { kunci: "posisiLuar", label: "Posisi di luar radius" },
  { kunci: "izinLokasi", label: "Izin lokasi" },
  { kunci: "izinKamera", label: "Izin kamera" },
  { kunci: "fotoValid", label: "Foto valid" },
  { kunci: "qrKedaluwarsa", label: "QR kedaluwarsa" },
  { kunci: "syncGagal", label: "Sinkronisasi gagal" },
];

// Panel dev bisa dinyalakan lewat tombol "Mode Dev" di halaman awal, atau lewat URL ?dev=1.
export default function DevPanel() {
  const location = useLocation();
  const [buka, setBuka] = useState(false);
  const [aktif, setAktif] = useState(() => modeDevAktif());
  const [dev, setDevState] = useState<DevConfig>(() => bacaDev());
  const cloud = useCloud();

  useEffect(() => {
    if (new URLSearchParams(location.search).get("dev") === "1") setModeDev(true);
  }, [location.search]);

  useEffect(() => onModeDevBerubah(() => setAktif(modeDevAktif())), []);

  if (!aktif) return null;

  const ubah = (kunci: keyof DevConfig, nilai: boolean) => {
    setDev({ [kunci]: nilai });
    setDevState(bacaDev());
  };

  return (
    <div className="fixed right-4 bottom-4 z-[80] flex flex-col items-end gap-2">
      {buka && (
        <div className="w-72 rounded-card border border-neutral-300 bg-white p-4 shadow-xl">
          <div className="mb-2 flex items-center justify-between">
            <span className="flex items-center gap-2 text-sm font-semibold"><FlaskConical size={16} strokeWidth={2} /> Panel Dev</span>
            <button type="button" onClick={() => setBuka(false)} aria-label="Tutup panel dev" className="grid h-11 w-11 place-items-center rounded-control text-neutral-600 hover:bg-neutral-100">
              <X size={18} strokeWidth={2} />
            </button>
          </div>
          <p className="mb-1 text-xs text-neutral-600">
            {MOCK_HW ? "Perangkat tiruan aktif. Ubah kondisi untuk mencoba semua varian." : "Perangkat asli aktif. Nyalakan toggle untuk memaksa kondisi gagal."}
          </p>
          <p className="mb-3 text-xs text-neutral-600">
            Sinkron cloud: <b className={cloud.status === "terhubung" ? "text-success" : "text-warning"}>{cloud.status}</b> · room <b>{cloud.room}</b>
          </p>
          <div className="flex flex-col gap-3">
            {OPSI.map((o) => (
              <div key={o.kunci} className="flex items-center justify-between gap-3">
                <span className="text-sm text-neutral-900">{o.label}</span>
                <Toggle checked={dev[o.kunci]} onChange={(v) => ubah(o.kunci, v)} label={o.label} />
              </div>
            ))}
          </div>
          <button
            type="button"
            onClick={() => {
              resetDataDemo();
              window.location.reload();
            }}
            className="mt-4 flex min-h-11 w-full items-center justify-center gap-2 rounded-control border border-neutral-300 text-sm font-semibold text-neutral-900 hover:bg-neutral-100"
          >
            <RotateCcw size={16} strokeWidth={2} /> Reset data demo
          </button>
          <button
            type="button"
            onClick={() => {
              setModeDev(false);
              setBuka(false);
            }}
            className="mt-2 flex min-h-11 w-full items-center justify-center rounded-control text-sm font-semibold text-neutral-600 hover:bg-neutral-100"
          >
            Matikan mode dev
          </button>
        </div>
      )}
      <button
        type="button"
        onClick={() => {
          setDevState(bacaDev());
          setBuka((v) => !v);
        }}
        aria-label="Buka panel dev"
        className="grid h-12 w-12 place-items-center rounded-full bg-neutral-900 text-white shadow-lg hover:bg-neutral-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-600"
      >
        <FlaskConical size={20} strokeWidth={2} />
      </button>
    </div>
  );
}
