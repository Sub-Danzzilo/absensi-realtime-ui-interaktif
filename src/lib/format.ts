const BULAN_PANJANG = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
const BULAN_PENDEK = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];

const dua = (n: number) => String(n).padStart(2, "0");

export const formatTanggalPanjang = (ts: number) => {
  const d = new Date(ts);
  return `${d.getDate()} ${BULAN_PANJANG[d.getMonth()]} ${d.getFullYear()}`;
};

export const formatTanggalPendek = (ts: number) => {
  const d = new Date(ts);
  return `${d.getDate()} ${BULAN_PENDEK[d.getMonth()]} ${d.getFullYear()}`;
};

export const formatTanggalISO = (ts: number) => {
  const d = new Date(ts);
  return `${d.getFullYear()}-${dua(d.getMonth() + 1)}-${dua(d.getDate())}`;
};

export const formatJam = (ts: number) => {
  const d = new Date(ts);
  return `${dua(d.getHours())}.${dua(d.getMinutes())}`;
};

export const formatJamMenit = (ts: number) => {
  const d = new Date(ts);
  return `${dua(d.getHours())}.${dua(d.getMinutes())} WIB`;
};

// Detik -> "mm:ss"
export const formatMMSS = (detik: number) => {
  const s = Math.max(0, Math.floor(detik));
  return `${dua(Math.floor(s / 60))}:${dua(s % 60)}`;
};

// timestamp -> "mm:ss" sisa waktu
export const sisaMMSS = (waktuTarget: number) => formatMMSS(Math.ceil((waktuTarget - Date.now()) / 1000));

export const formatTanggalJamLengkap = (ts: number) => {
  const d = new Date(ts);
  return `${d.getDate()} ${BULAN_PENDEK[d.getMonth()]} ${d.getFullYear()}, ${formatJam(ts)}`;
};
