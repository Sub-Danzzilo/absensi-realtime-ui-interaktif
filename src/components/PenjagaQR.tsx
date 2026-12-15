import { useEffect } from "react";
import { S } from "@/constants/strings";
import { getQR, getSesiTerkini, perbaruiQR, tutupSesi } from "@/services/sesiService";
import { tampilkanToast } from "@/components/ui/Toast";

// Menjaga token QR tetap segar selama sesi aktif, di halaman/tab mana pun.
// Juga menutup sesi otomatis saat durasi habis.
export default function PenjagaQR() {
  useEffect(() => {
    let proses = false;
    let idDitutup = 0;

    const tick = async () => {
      if (proses) return;
      const sesi = await getSesiTerkini();
      if (!sesi || sesi.status !== "aktif") return;

      if (Date.now() >= sesi.waktuTutup) {
        if (idDitutup === sesi.idSesi) return;
        proses = true;
        try {
          idDitutup = sesi.idSesi;
          await tutupSesi(sesi.idSesi);
          tampilkanToast(S.sesiBerakhir, "warning");
        } finally {
          proses = false;
        }
        return;
      }

      const qr = await getQR();
      const masihBerlaku = qr && qr.idSesi === sesi.idSesi && Date.now() < qr.kedaluwarsaPada - 500;
      if (masihBerlaku) return;

      proses = true;
      try {
        await perbaruiQR(sesi.idSesi);
      } catch {
        // sesi keburu ditutup dari tab lain
      } finally {
        proses = false;
      }
    };

    void tick();
    const t = setInterval(() => void tick(), 1000);
    return () => clearInterval(t);
  }, []);

  return null;
}
