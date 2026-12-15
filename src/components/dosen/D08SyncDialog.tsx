import { Check, LoaderCircle, TriangleAlert } from "lucide-react";
import Dialog from "@/components/ui/Dialog";
import Button from "@/components/ui/Button";
import { S } from "@/constants/strings";
import { formatTanggalJamLengkap } from "@/lib/format";

export type StatusSync = "tutup" | "konfirmasi" | "proses" | "berhasil" | "gagal";

interface D08SyncDialogProps {
  status: StatusSync;
  kodeMK: string;
  jumlahData: number;
  waktuSelesai?: number;
  onBatal: () => void;
  onKonfirmasi: () => void;
  onSelesai: () => void;
}

// D-08: dialog sinkronisasi SIAKAD (konfirmasi -> proses -> berhasil / gagal).
export default function D08SyncDialog({ status, kodeMK, jumlahData, waktuSelesai, onBatal, onKonfirmasi, onSelesai }: D08SyncDialogProps) {
  if (status === "tutup") return null;

  return (
    <Dialog open onClose={status === "konfirmasi" || status === "gagal" ? onBatal : undefined}>
      {status === "konfirmasi" && (
        <>
          <h2 className="mb-2 text-xl font-bold text-neutral-900">Sinkronkan ke SIAKAD?</h2>
          <p className="mb-6 text-sm text-neutral-600">{jumlahData} data presensi {kodeMK} akan dikirim.</p>
          <div className="flex justify-center gap-3">
            <Button variant="secondary" onClick={onBatal}>Batal</Button>
            <Button onClick={onKonfirmasi}>Sinkronkan</Button>
          </div>
        </>
      )}

      {status === "proses" && (
        <>
          <span className="mx-auto mb-4 grid h-16 w-16 place-items-center rounded-full bg-primary-100 text-primary-600">
            <LoaderCircle size={30} strokeWidth={2} className="animate-spin" />
          </span>
          <h2 className="text-lg font-semibold text-neutral-900">{S.syncProses}</h2>
        </>
      )}

      {status === "berhasil" && (
        <>
          <span className="mx-auto mb-3 grid h-16 w-16 place-items-center rounded-full bg-success-bg text-success">
            <Check size={30} strokeWidth={2.5} />
          </span>
          <h2 className="mb-2 text-xl font-bold text-neutral-900">{S.syncBerhasil}</h2>
          <p className="mb-6 text-sm text-neutral-600">
            {jumlahData} data terkirim{waktuSelesai ? ` · ${formatTanggalJamLengkap(waktuSelesai)}` : ""}
          </p>
          <Button onClick={onSelesai}>Selesai</Button>
        </>
      )}

      {status === "gagal" && (
        <>
          <span className="mx-auto mb-3 grid h-16 w-16 place-items-center rounded-full bg-danger-bg text-danger">
            <TriangleAlert size={30} strokeWidth={2} />
          </span>
          <h2 className="mb-2 text-xl font-bold text-neutral-900">Sinkronisasi gagal</h2>
          <p className="mb-6 text-sm text-neutral-600">{S.syncGagal}</p>
          <Button onClick={onKonfirmasi}>Coba Lagi</Button>
        </>
      )}
    </Dialog>
  );
}
