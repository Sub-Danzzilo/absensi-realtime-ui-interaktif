import type { LogSinkronisasi } from "@/types";
import { S } from "@/constants/strings";
import { baca, tulis } from "@/lib/storage";
import { bacaDev } from "@/lib/dev";

const K_LOG = "logs";
const K_JADWAL = "sync_jadwal";

const jeda = (ms: number) => new Promise((r) => setTimeout(r, ms));

export const ambilDataBelumTersinkron = async (): Promise<number> => 288;
export const formatData = (jumlah: number) => ({ jumlah, tujuan: "SIAKAD", waktu: Date.now() });

// SIAKAD = fungsi mock terimaData
export async function terimaData(data: { jumlah: number; tujuan: string; waktu: number }): Promise<boolean> {
  await jeda(1200);
  if (!data.jumlah) throw new Error(S.syncGagal);
  return !bacaDev().syncGagal;
}

export const catatLog = (status: LogSinkronisasi["status"], keterangan: string): LogSinkronisasi => {
  const logs = baca<LogSinkronisasi[]>(K_LOG, []);
  const log: LogSinkronisasi = { idLog: logs.reduce((m, l) => Math.max(m, l.idLog), 0) + 1, waktu: Date.now(), status, keterangan };
  tulis(K_LOG, [...logs, log]);
  return log;
};

export const jadwalkanUlang = () => tulis(K_JADWAL, Date.now() + 5 * 60_000);

export async function getLogSinkronisasi(): Promise<LogSinkronisasi[]> {
  return baca<LogSinkronisasi[]>(K_LOG, []);
}

// SinkronisasiService + SIAKAD mock. Alur: ambilDataBelumTersinkron -> formatData -> kirimKeSIAKAD -> catatLog / jadwalkanUlang
export async function sinkronkan(): Promise<LogSinkronisasi> {
  const jumlah = await ambilDataBelumTersinkron();
  const data = formatData(jumlah);
  await jeda(300);
  try {
    const ok = await terimaData(data);
    if (!ok) throw new Error(S.syncGagal);
  } catch {
    catatLog("gagal", S.syncGagal);
    jadwalkanUlang();
    throw new Error(S.syncGagal);
  }
  tulis(K_JADWAL, null);
  return catatLog("berhasil", `${data.jumlah} data terkirim`);
}
