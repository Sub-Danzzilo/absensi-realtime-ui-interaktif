# Absensi Real-Time — UI Interaktif (ADPL Kelompok 4)

Demo online (GitHub Pages): https://sub-danzzilo.github.io/absensi-realtime-ui-interaktif/

Aplikasi web interaktif **Sistem Absensi Real-Time** untuk demo proyek ADPL (D4 Manajemen Informatika, UNESA).
Semua data disimpan di browser (`localStorage`) — **tanpa backend**. Sinkronisasi antar tab memakai `BroadcastChannel`.

- Mahasiswa (mobile): login → absen dengan validasi lokasi GPS → scan QR dinamis → live photo → status → riwayat & detail.
- Dosen (desktop): login → buka sesi (QR dinamis + timer) → dasbor kehadiran real-time → rekap → sinkronisasi SIAKAD (mock).

## Menjalankan lokal

```
npm install
cp .env.example .env.local
npm run dev        # http://localhost:5173
```

Perintah lain:

```
npm run typecheck
npm run lint
npm run build
```

## Akun demo

| Peran | Username | Password |
|---|---|---|
| Mahasiswa | `25091397078` | `mahasiswa123` |
| Dosen | `budi` | `dosen123` |

## Demo real-time

1. Tab A: login dosen → **Buka Sesi** → QR muncul dan berganti tiap 15 detik.
2. Tab B: login mahasiswa → **Absen Sekarang** → lokasi valid → scan QR → foto → **Absensi berhasil**.
3. Tab A: jumlah hadir naik real-time; Dasbor → Detail mahasiswa.
4. Variasi gagal (sesi belum dibuka, lokasi luar area, QR kedaluwarsa, foto tidak valid) dapat dicoba lewat panel dev.
5. Rekapitulasi → **Sinkronisasi ke SIAKAD** → berhasil / gagal.

## Panel dev

Buka URL dengan `?dev=1` (di HashRouter: `.../#/?dev=1`), lalu klik tombol ikon lab di kanan bawah.
Tersedia toggle: posisi di luar radius, izin lokasi/kamera, foto valid, QR kedaluwarsa, sinkronisasi gagal, dan **Reset data demo**.

Untuk memakai GPS & kamera asli, set `VITE_MOCK_HW=false` di `.env.local` (butuh HTTPS atau localhost).

## Deploy ke GitHub Pages

Push ke branch `main` → workflow `.github/workflows/deploy.yml` menjalankan lint + build dan men-deploy folder `dist` ke GitHub Pages.
Pastikan **Settings → Pages → Source = GitHub Actions** sudah aktif (sekali saja).

Struktur dan aturan kerja lengkap ada di **AGENTS.md**.
