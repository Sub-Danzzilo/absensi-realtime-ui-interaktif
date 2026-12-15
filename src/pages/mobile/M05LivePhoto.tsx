import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Camera, LoaderCircle, User } from "lucide-react";
import { LOKASI_KELAS, MAHASISWA_DEMO } from "@/data/seed";
import { S } from "@/constants/strings";
import { MOCK_HW } from "@/lib/geo";
import { getSesiTerkini } from "@/services/sesiService";
import { simpanAbsensi, validasiFoto } from "@/services/absensiService";
import { useAbsensi } from "@/store/absensiStore";
import { useAuth } from "@/store/authStore";
import TopBar from "@/components/layout/TopBar";
import Stepper from "@/components/ui/Stepper";
import Button from "@/components/ui/Button";

type Fase = "ambil" | "tinjau" | "memeriksa";

export default function M05LivePhoto() {
  const navigate = useNavigate();
  const user = useAuth((s) => s.user);
  const { alur, resetAlur } = useAbsensi();
  const [fase, setFase] = useState<Fase>("ambil");
  const [foto, setFoto] = useState<string | null>(null);
  const [kameraDepan, setKameraDepan] = useState(true);
  const [galatKamera, setGalatKamera] = useState("");
  const [kameraSiap, setKameraSiap] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Kamera asli saat fase ambil foto (kecuali VITE_MOCK_HW=true).
  useEffect(() => {
    if (MOCK_HW || fase !== "ambil") return;
    let batal = false;
    setGalatKamera("");
    setKameraSiap(false);
    if (!navigator.mediaDevices?.getUserMedia) {
      setGalatKamera("Browser tidak mendukung kamera. Gunakan HTTPS atau localhost.");
      return;
    }
    navigator.mediaDevices
      .getUserMedia({ video: { facingMode: kameraDepan ? "user" : "environment" }, audio: false })
      .then((stream) => {
        if (batal) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          void videoRef.current.play().catch(() => undefined);
        }
        setKameraSiap(true);
      })
      .catch(() => {
        if (!batal) setGalatKamera("Kamera tidak dapat diakses. Periksa izin kamera di browser.");
      });
    return () => {
      batal = true;
      streamRef.current?.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    };
  }, [fase, kameraDepan]);

  const ambilFoto = () => {
    if (MOCK_HW) {
      setFoto("placeholder");
      setFase("tinjau");
      return;
    }
    const v = videoRef.current;
    if (!v || !v.videoWidth) {
      setGalatKamera("Kamera belum siap. Tunggu sebentar lalu coba lagi.");
      return;
    }
    // Perkecil foto (maks 480 px) agar ringan dikirim ke dasbor dosen lewat sinkron cloud.
    const skala = Math.min(1, 480 / Math.max(v.videoWidth, v.videoHeight));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(v.videoWidth * skala);
    canvas.height = Math.round(v.videoHeight * skala);
    canvas.getContext("2d")?.drawImage(v, 0, 0, canvas.width, canvas.height);
    setFoto(canvas.toDataURL("image/jpeg", 0.6));
    setFase("tinjau");
  };

  const kirim = async () => {
    if (!foto) return;
    setFase("memeriksa");
    try {
      const valid = await validasiFoto(foto);
      if (!valid) {
        navigate("/m/absen/status/foto-tidak-valid", { replace: true });
        return;
      }
      const sesi = await getSesiTerkini();
      if (!sesi || sesi.status !== "aktif" || Date.now() >= sesi.waktuTutup) {
        navigate("/m/absen/status/sesi-belum-dibuka", { replace: true });
        return;
      }
      const nim = user?.nim ?? MAHASISWA_DEMO.nim!;
      const hasil = await simpanAbsensi({
        idSesi: sesi.idSesi,
        nim,
        waktu: Date.now(),
        latitude: alur.lat ?? LOKASI_KELAS.lat,
        longitude: alur.lng ?? LOKASI_KELAS.lng,
        fotoDataUrl: foto,
        status: "Hadir",
      });
      resetAlur();
      navigate(`/m/absen/status/${hasil}`, { replace: true });
    } catch {
      navigate("/m/absen/status/sesi-belum-dibuka", { replace: true });
    }
  };

  if (fase === "memeriksa") {
    return (
      <div className="flex min-h-screen flex-col">
        <TopBar judul="Absensi" kembaliKe="/m/absen/qr" />
        <div className="px-4 pt-3">
          <Stepper langkah={["Lokasi", "QR", "Foto"]} aktif={2} />
        </div>
        <div className="flex flex-1 flex-col items-center justify-center gap-4 bg-neutral-900 px-6">
          <LoaderCircle size={44} strokeWidth={2} className="animate-spin text-white" />
          <p className="text-lg font-semibold text-white">{S.sedangMemeriksa}</p>
          <p className="text-center text-sm text-white/70">Jangan tutup halaman ini.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-app-bg">
      <TopBar judul="Absensi" kembaliKe="/m/absen/qr" />
      <div className="px-4 pt-3">
        <Stepper langkah={["Lokasi", "QR", "Foto"]} aktif={2} />
      </div>

      <div className="flex flex-1 flex-col items-center bg-neutral-900 px-4 pt-5 pb-5">
        <h2 className="text-lg font-semibold text-white">Live Photo</h2>
        <p className="mt-1 text-sm text-white/80">Pastikan wajah terlihat jelas</p>

        {fase === "ambil" ? (
          <>
            <div className="relative mt-5 h-[320px] w-[240px] overflow-hidden rounded-2xl bg-neutral-600">
              {!MOCK_HW && (
                <video ref={videoRef} muted playsInline className="absolute inset-0 h-full w-full -scale-x-100 object-cover" />
              )}
              <span aria-hidden="true" className="absolute inset-5 rounded-[50%] border-2 border-white" />
              {MOCK_HW && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
                  <span className="grid h-16 w-16 place-items-center rounded-full bg-white text-neutral-600">
                    <User size={30} strokeWidth={2} />
                  </span>
                  <span className="text-xs text-white">Pratinjau kamera tiruan</span>
                </div>
              )}
            </div>
            {galatKamera ? (
              <p role="alert" className="mt-3 max-w-[280px] text-center text-xs text-danger">{galatKamera}</p>
            ) : (
              <p className="mt-4 text-center text-xs text-white/80">Posisikan wajah di dalam panduan oval.</p>
            )}

            <button
              type="button"
              onClick={ambilFoto}
              disabled={!MOCK_HW && !kameraSiap}
              className="mt-6 flex flex-col items-center gap-2 rounded-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white disabled:opacity-50"
              aria-label="Ambil Foto"
            >
              <span className="grid h-[72px] w-[72px] place-items-center rounded-full border-4 border-white bg-primary-600 text-white">
                <Camera size={28} strokeWidth={2} />
              </span>
              <span className="text-xs font-semibold text-white">Ambil Foto</span>
            </button>

            {!MOCK_HW && (
              <div className="mt-5 w-full">
                <Button variant="secondary" penuh onClick={() => setKameraDepan((v) => !v)}>Balik kamera</Button>
              </div>
            )}
          </>
        ) : (
          <>
            <div className="mt-5 flex h-[320px] w-[240px] items-center justify-center overflow-hidden rounded-2xl bg-neutral-600">
              {foto && foto !== "placeholder" ? (
                <img src={foto} alt="Pratinjau foto" className="h-full w-full object-cover" />
              ) : (
                <div className="flex flex-col items-center justify-center gap-3">
                  <span className="grid h-16 w-16 place-items-center rounded-full bg-white text-neutral-600">
                    <User size={30} strokeWidth={2} />
                  </span>
                  <span className="text-xs text-white">Hasil foto placeholder</span>
                </div>
              )}
            </div>
            <p className="mt-4 text-center text-xs text-white/80">Tinjau foto sebelum mengirim.</p>

            <div className="mt-auto grid w-full grid-cols-2 gap-3 pt-8">
              <Button
                variant="secondary"
                penuh
                onClick={() => {
                  setFoto(null);
                  setFase("ambil");
                }}
              >
                Ulangi
              </Button>
              <Button penuh onClick={() => void kirim()}>Kirim Absensi</Button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
