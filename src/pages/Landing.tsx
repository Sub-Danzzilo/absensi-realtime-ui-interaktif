import { Link } from "react-router-dom";
import { GraduationCap, Presentation, QrCode, ShieldCheck, Camera } from "lucide-react";

export default function Landing() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-app-bg px-4 py-10">
      <div className="mb-8 flex flex-col items-center text-center">
        <span className="mb-4 grid h-16 w-16 place-items-center rounded-2xl bg-primary-100 text-primary-600">
          <QrCode size={32} strokeWidth={2} />
        </span>
        <h1 className="text-3xl font-bold text-neutral-900">Absensi Real-Time</h1>
        <p className="mt-1 max-w-md text-sm text-neutral-600">
          Demo UI interaktif — data tersimpan di browser, tanpa backend.
        </p>
      </div>

      <div className="grid w-full max-w-2xl gap-4 sm:grid-cols-2">
        <Link
          to="/m/login"
          className="group flex flex-col gap-2 rounded-card border border-neutral-300 bg-white p-6 transition-colors hover:border-primary-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-600"
        >
          <span className="grid h-12 w-12 place-items-center rounded-control bg-primary-100 text-primary-600">
            <GraduationCap size={24} strokeWidth={2} />
          </span>
          <span className="text-lg font-semibold text-neutral-900">Masuk sebagai Mahasiswa</span>
          <span className="text-sm text-neutral-600">Absen dengan GPS, scan QR dinamis, dan live photo.</span>
          <span className="mt-2 text-sm font-semibold text-primary-600">Buka aplikasi mobile →</span>
        </Link>
        <Link
          to="/d/login"
          className="group flex flex-col gap-2 rounded-card border border-neutral-300 bg-white p-6 transition-colors hover:border-primary-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-600"
        >
          <span className="grid h-12 w-12 place-items-center rounded-control bg-accent-100 text-accent-600">
            <Presentation size={24} strokeWidth={2} />
          </span>
          <span className="text-lg font-semibold text-neutral-900">Masuk sebagai Dosen</span>
          <span className="text-sm text-neutral-600">Buka sesi QR, pantau kehadiran, rekap, dan sinkron SIAKAD.</span>
          <span className="mt-2 text-sm font-semibold text-primary-600">Buka dasbor dosen →</span>
        </Link>
      </div>

      <div className="mt-8 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-neutral-600">
        <span className="flex items-center gap-1.5"><ShieldCheck size={14} strokeWidth={2} /> Validasi lokasi</span>
        <span className="flex items-center gap-1.5"><QrCode size={14} strokeWidth={2} /> QR dinamis</span>
        <span className="flex items-center gap-1.5"><Camera size={14} strokeWidth={2} /> Live photo</span>
      </div>
      <p className="mt-4 max-w-md text-center text-xs text-neutral-600">
        Panel dev: tambahkan <code className="rounded bg-neutral-100 px-1">?dev=1</code> di URL untuk simulasi izin, lokasi, QR, foto, dan sinkronisasi.
      </p>
    </div>
  );
}
