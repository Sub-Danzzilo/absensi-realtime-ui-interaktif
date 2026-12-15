# AGENTS.md — Sistem Absensi Real-Time (UI Interaktif)

Panduan untuk AI coding agent (dan anggota tim) yang mengerjakan repo ini. Baca seluruh file sebelum mengubah kode.

## 1. Konteks
- Mata kuliah **Analisis dan Desain Perangkat Lunak (ADPL)**, D4 Manajemen Informatika, Fakultas Vokasi UNESA. Kelompok 4. Sifat ujian: **demo proyek**, jadi UI harus bisa didemokan live tanpa error.
- Perangkat lunak: **Sistem Absensi Real-Time**. Dosen membuka sesi dengan **Dynamic QR Code**; mahasiswa absen lewat tiga validasi wajib: **Validasi Lokasi (GPS)**, **Scan Dynamic QR Code**, **Ambil Live Photo**. Data presensi dapat disinkronkan ke **SIAKAD** (sistem eksternal).
- Aktor: Mahasiswa (mobile), Dosen (desktop), SIAKAD (sistem eksternal, tanpa UI).
- Desain UI sudah **final** (dari Figma + prototipe HTML). Tugas repo ini: mengubahnya menjadi aplikasi **interaktif** yang berjalan, bukan mendesain ulang.

## 2. Ruang lingkup
**Dikerjakan:** frontend interaktif penuh untuk semua layar, state & validasi sesuai activity diagram, backend **tiruan (mock)** di browser (localStorage), sinkronisasi antar tab, simulasi GPS/kamera/SIAKAD.
**Tidak dikerjakan:** backend asli, database server, autentikasi sungguhan, integrasi SIAKAD asli, deteksi wajah sungguhan (cukup mock).

## 3. Stack
React 19 + TypeScript (strict) + Vite, Tailwind CSS v4 (token di `src/index.css`), React Router v7, Zustand (state), `qrcode.react` (membuat QR), `@yudiel/react-qr-scanner` (memindai QR), `lucide-react` (ikon outline, stroke 2).
Boleh menambah library bila ada alasan jelas; catat di bagian 13. Jangan ganti stack inti tanpa persetujuan tim.

## 4. Perintah
```
npm install
cp .env.example .env.local
npm run dev        # http://localhost:5173 (--host: bisa dibuka dari HP di jaringan yang sama)
npm run typecheck
npm run lint       # cek lint error, WAJIB setelah perbaikan kode
npm run build
```
Jika versi di `package.json` bentrok saat install, naikkan ke versi terbaru yang kompatibel lalu catat di bagian 13.

## 5. Struktur
```
src/
  App.tsx, main.tsx, index.css
  types/            model data (mengikuti Class Diagram)
  constants/strings.ts   copywriting WAJIB (pesan error, dll.)
  data/seed.ts      akun demo, mata kuliah, lokasi kelas, data dummy
  lib/              geo (jarak/GPS), qr (token), broadcast (sinkron antar tab)
  services/         = Controller di Class Diagram (auth, sesi, absensi, rekap, sinkronisasi)
  store/            Zustand: auth, sesi, absensi
  components/ui/    Button, Input, Badge, Card, StatCard, Stepper, Toast, Dialog, EmptyState, Skeleton, FilterChip
  components/layout/ MobileFrame, BottomNav, TopBar, DesktopShell, Sidebar, PageHeader
  pages/mobile/     M01..M08      pages/desktop/  D01..D07 (D06 dan D08 ada di dalam D05 dan D07)
docs/
  design-brief.md   token desain, komponen, aturan UX (SUMBER KEBENARAN visual)
  screens.md        spesifikasi per layar + state
  reference/ui-dosen-absensi.html   prototipe HTML sisi dosen (referensi visual dan perilaku)
  design/           screenshot Figma sisi mahasiswa (ID layar = nama file)
```

## 6. Rute
| Rute | Layar | Peran |
|---|---|---|
| `/` | Landing (pilih Mahasiswa / Dosen) | - |
| `/m/login` | M-01 Login | mahasiswa |
| `/m` | M-02 Beranda | mahasiswa |
| `/m/absen` | M-03 Cek Sesi & Izin (langkah 1) | mahasiswa |
| `/m/absen/qr` | M-04 Scan QR (langkah 2) | mahasiswa |
| `/m/absen/foto` | M-05 Live Photo (langkah 3) | mahasiswa |
| `/m/absen/status/:hasil` | M-06 Status (`berhasil`, `sesi-belum-dibuka`, `lokasi-luar`, `qr-tidak-valid`, `foto-tidak-valid`) | mahasiswa |
| `/m/riwayat` | M-07 Riwayat (filter via query `?mk=ADPL`) | mahasiswa |
| `/m/riwayat/:id` | M-08 Detail Kehadiran | mahasiswa |
| `/d/login` | D-01 Login | dosen |
| `/d` | D-02 Beranda | dosen |
| `/d/sesi/baru` | D-03 Buka Sesi | dosen |
| `/d/sesi/aktif` | D-04 Sesi Aktif (QR dinamis) | dosen |
| `/d/dasbor` | D-05 Dasbor; D-06 panel detail via `?mhs=NIM` | dosen |
| `/d/rekap` | D-07 Rekapitulasi; D-08 dialog sinkronisasi | dosen |

Route guard: pengguna tanpa sesi login diarahkan ke login peran yang sesuai; peran salah diarahkan ke beranda perannya.

## 7. Desain & token
- Ikuti `docs/design-brief.md` (token, komponen, aturan UX) dan `docs/screens.md`. Sisi dosen: cocokkan dengan `docs/reference/ui-dosen-absensi.html`. Sisi mahasiswa: cocokkan dengan screenshot di `docs/design/`.
- Warna utama `primary-600 #2D4FD0`, latar `#F1F3F6`, kartu putih border `neutral-300` radius 16, tombol/input radius 12, font Inter. **Light mode saja.**
- Frame mobile 390x844, desktop 1440x1024 (layout harus tetap rapi di lebar lain, tapi target utama dua ukuran ini).
- Jangan hardcode hex di komponen; pakai kelas dari token (`bg-primary-600`, `text-neutral-600`, dst).
- Tap target >= 44px, kontras teks >= 4.5:1, ikon selalu outline (lucide, stroke 2), fokus keyboard terlihat.
- Satu aksi utama (primary button) per layar. Setiap layar punya state **normal, loading, kosong, error** bila relevan.

## 8. Aturan alur (dari Activity Diagram, WAJIB)
**Login (M-01/D-01):** input kosong -> `S.errInputKosong`. Kredensial salah -> `S.errKredensial`. Berhasil -> buat sesi login, arahkan sesuai peran.
**Melakukan Absensi (M-02 s.d. M-06)**, urutan tetap, gagal di langkah mana pun = berhenti dan tampil M-06 varian:
1. Cek sesi aktif; tidak ada -> `sesi-belum-dibuka`.
2. Izin lokasi dan kamera diberikan (M-03). Tombol "Lanjut Scan QR" nonaktif sampai izin ada dan lokasi valid.
3. **Validasi lokasi**: jarak ke `LOKASI_KELAS` <= radius sesi; jika tidak -> `lokasi-luar`.
4. **Scan QR** (M-04): token harus cocok dengan token aktif dan belum kedaluwarsa; jika tidak -> `qr-tidak-valid`.
5. **Live photo** (M-05): ambil -> tinjau (Ulangi / Kirim Absensi) -> "Memeriksa foto..." -> jika gagal -> `foto-tidak-valid`.
6. Simpan absensi (waktu, lokasi, foto, status) -> `berhasil`. Status `Terlambat` jika lewat ambang yang ditetapkan (default 10 menit setelah sesi dibuka; ubah di satu konstanta).
**Buka Sesi (D-03/D-04):** jika sesi pertemuan itu sudah aktif -> tolak dengan `S.sesiSudahDibuka` (alur berhenti). Jika belum: buat sesi, generate QR, tampil D-04. **Loop:** QR diperbarui tiap `QR_INTERVAL_DETIK` (15 dtk); sesi ditutup otomatis saat durasi habis dan data sesi disimpan. Tombol "Tutup Sesi" -> dialog konfirmasi.
**Dasbor (D-05):** data tidak ada -> `S.kosongDasbor`. Ada -> ringkasan Hadir / Belum hadir / Persentase + tabel; tombol Detail membuka panel D-06. Data diperbarui real-time (lihat bagian 10).
**Rekap (D-07) + Sinkronisasi (D-08):** sinkronisasi **opsional** (`«extend»`). Konfirmasi -> proses (`S.syncProses`) -> berhasil (`S.syncBerhasil`, tandai tersinkron + catat log) atau gagal (`S.syncGagal`, catat log + jadwalkan ulang). Sediakan flag dev untuk memaksa hasil gagal saat demo.
**Riwayat (M-07/M-08):** kosong -> `S.kosongRiwayat`; filter MK/tanggal opsional dengan tombol "Hapus filter"; detail menampilkan tanggal, status, lokasi (peta ilustrasi), foto bukti.

## 9. Model & kontrak service
Tipe di `src/types/index.ts` mengikuti Class Diagram - Domain (Pengguna, Mahasiswa, Dosen, MataKuliah, Pertemuan, SesiAbsensi, QRCode, Absensi). Berkas di `src/services/` meniru Class Diagram - Controller & Layanan:
`AuthController` -> `authService`; `SesiController` -> `sesiService`; `AbsensiController` -> `absensiService`; `RekapController` -> `rekapService`; `SinkronisasiService` + `SIAKAD` -> `sinkronisasiService` (SIAKAD = fungsi mock `terimaData`).
Nama fungsi **jangan diubah** supaya tetap sama dengan diagram di laporan/PPT. Jika perlu fungsi tambahan, tambahkan, jangan ganti nama yang ada. Semua fungsi `async` dan mengembalikan data atau melempar `Error(pesan dari S)`; UI yang menangkap dan menampilkan.

## 10. Mock backend, real-time, perangkat
- Penyimpanan: `localStorage` (kunci berawalan `absensi:`). Sediakan tombol dev "Reset data demo".
- **Real-time antar tab**: dosen buka sesi di tab A, mahasiswa absen di tab B. Sinkronkan lewat `lib/broadcast.ts` (BroadcastChannel) + event `storage`. D-04 dan D-05 harus ikut berubah saat mahasiswa absen.
- **`VITE_MOCK_HW=true`** (default): GPS dan kamera disimulasikan. Sediakan panel dev kecil (tersembunyi di URL `?dev=1`) untuk: posisi di dalam/di luar radius, izin lokasi/kamera on/off, foto valid/tidak, QR valid/kedaluwarsa, sinkronisasi berhasil/gagal. Ini penting agar semua varian M-06 bisa didemokan tanpa trik.
- **`VITE_MOCK_HW=false`**: pakai `navigator.geolocation`, `getUserMedia`, dan scanner QR asli. Butuh HTTPS atau `localhost` untuk kamera.

## 11. Aturan kode
- TypeScript strict, tanpa `any`. Komponen fungsional, satu komponen per file, nama file = nama komponen.
- Teks UI (pesan error/status) hanya dari `constants/strings.ts`. Teks lain boleh langsung di JSX.
- Logika bisnis di `services/` dan `lib/`, bukan di komponen. Komponen halaman tipis: ambil data, render, tangani event.
- Hindari state global berlebihan; Zustand hanya untuk auth, sesi aktif, dan data absensi.
- Jangan tambahkan layar di luar daftar tanpa persetujuan. Jangan ubah copy, warna, atau tata letak yang sudah final.
- Komentar `// TODO:` di stub adalah daftar kerja; hapus setelah selesai.

## 12. Urutan pengerjaan (disarankan)
1. Fondasi: token, komponen `ui/` (Button, Input, Badge, Card, StatCard), layout (MobileFrame, DesktopShell, Sidebar, BottomNav, PageHeader), seed data, store, route guard.
2. Auth: M-01, D-01, Landing.
3. Sisi dosen inti: D-02, D-03, D-04 (QR dinamis + timer + tutup sesi) + sesiStore + broadcast.
4. Alur absen mahasiswa: M-02 s.d. M-06 (semua varian) + validasi + panel dev.
5. Pemantauan: D-05 + D-06 real-time; M-07, M-08.
6. Rekap dan sinkronisasi: D-07 + D-08.
7. Polesan: state loading/kosong/error, a11y, toast, tes alur demo end-to-end, `npm run build` bersih.

**Definition of done per layar:** cocok dengan desain, semua state ada, copy persis, aturan alur bagian 8 terpenuhi, tanpa error TypeScript/konsol, bisa dijalankan di 390px dan 1440px.

## 13. Catatan keputusan
- **Deploy GitHub Pages**: aplikasi memakai `HashRouter` (`src/main.tsx`) dan `base: "./"` (`vite.config.ts`) agar jalan di situs statis `https://<user>.github.io/<repo>/` tanpa konfigurasi server. Workflow `.github/workflows/deploy.yml` menjalankan lint + build lalu deploy ke Pages setiap push ke `main`.
- **Perangkat asli + demo lintas perangkat**: default `VITE_MOCK_HW=false` — GPS (`navigator.geolocation`), kamera (`getUserMedia`), dan scan QR (`@yudiel/react-qr-scanner`) memakai perangkat asli; butuh HTTPS/localhost. Sinkronisasi laptop dosen ↔ HP mahasiswa memakai **MQTT publik via WebSocket** (`mqtt` package, `src/lib/cloud.ts`, default `wss://broker.emqx.io:8084/mqtt`, bisa diganti `VITE_MQTT_URL`). Topik dipisah per room (`?room=nama`, default `demo`): `absensi-adpl-unesa-kel4/v1/<room>/sesi` (retained: sesi + token QR) dan `.../absen/<idSesi>/<nim>` (retained: satu absensi + foto). Jika broker tidak tersedia, aplikasi tetap jalan lokal (`localStorage` + `BroadcastChannel`). Panel dev (`?dev=1`) tetap bisa memaksa kondisi gagal di perangkat mana pun.
- **Foto**: di perangkat asli, foto diambil dari kamera lalu diperkecil (maks 480 px, JPEG 0.6) sebelum disimpan/dikirim agar ringan di broker MQTT.
- **Lint**: ditambah ESLint 9 (flat config `eslint.config.js`) + `typescript-eslint` + `eslint-plugin-react-hooks`. Perintah: `npm run lint`.
- **Library**: versi dipin ke rilis stabil terbaru yang kompatibel React 19 (`@yudiel/react-qr-scanner` 2.x, `lucide-react`, `qrcode.react` 4.x).
- **Mock backend**: semua data di `localStorage` berawalan `absensi:` (`src/lib/storage.ts`); sinkron antar tab lewat `BroadcastChannel` + event `storage` + custom event `absensi:update`.
- **Seed & alur**: mahasiswa demo ditambahkan sebagai baris ke-13 di Dasbor agar kenaikan hadir real-time terlihat. Ambang terlambat = `TERLAMBAT_MENIT` di `src/constants/config.ts`.
- **Panel dev**: aktif di URL dengan query `?dev=1` (HashRouter: `/#/?dev=1`). Berisi toggle posisi luar radius, izin lokasi/kamera, foto valid, QR kedaluwarsa, sinkronisasi gagal, dan tombol Reset data demo.
- **Tab Profil** di BottomNav membuka dialog profil + Keluar (bukan layar baru, sesuai daftar rute).

## 15. Aturan kerja agent (WAJIB)
1. **Setiap perubahan langsung commit dan push** ke branch `main` di repo GitHub publik ini. Jangan menunggu diminta.
2. **Setelah setiap perbaikan kode, jalankan cek lint** (`npm run lint`). Perbaiki semua lint error sebelum commit. Bila menyentuh tipe/alur, jalankan juga `npm run typecheck` dan `npm run build`.
3. Jangan commit `node_modules`, `dist`, `.env.local`, atau file sementara.
4. Jangan force push dan jangan menulis kredensial/token ke repo.
5. Pesan commit singkat dan jelas (bahasa Indonesia), contoh: `feat: alur absen mahasiswa` atau `fix: tombol lanjut nonaktif saat izin belum ada`.

## 14. Skenario demo (harus lolos)
1. Tab A: login dosen -> Buka Sesi (45 menit, radius 50 m) -> QR muncul dan berganti tiap 15 dtk.
2. Tab B: login mahasiswa -> Absen Sekarang -> lokasi valid -> scan QR (atau simulasi) -> foto -> "Absensi berhasil".
3. Tab A: jumlah hadir naik real-time; Dasbor -> Detail mahasiswa tampil lengkap.
4. Ulangi tab B dengan: sesi ditutup, lokasi di luar radius, QR kedaluwarsa, foto tidak valid -> keempat varian M-06 muncul.
5. Tab A: Rekapitulasi -> Sinkronisasi ke SIAKAD -> berhasil; ulangi dengan flag gagal -> pesan gagal.
