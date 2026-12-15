# Absensi Real-Time — UI Interaktif (ADPL Kelompok 4)

Demo online (GitHub Pages): https://sub-danzzilo.github.io/absensi-realtime-ui-interaktif/

Aplikasi web interaktif **Sistem Absensi Real-Time** untuk demo proyek ADPL (D4 Manajemen Informatika, UNESA).
Tidak ada backend sendiri: data disimpan di browser (`localStorage`), dan sinkronisasi **laptop dosen ↔ HP mahasiswa** memakai broker MQTT publik (`wss://broker.emqx.io:8084/mqtt`) dengan pesan *retained*. GPS, kamera, dan scan QR memakai perangkat asli (butuh HTTPS atau localhost).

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

## Demo real-time (laptop dosen + HP mahasiswa)

1. Buka URL demo di **laptop** dan di **HP** (HTTPS). Keduanya otomatis masuk room `demo`. Untuk room lain, tambahkan `?room=nama` di URL (HashRouter: `.../#/?room=kelompok4`).
2. **Laptop**: login dosen (`budi` / `dosen123`) → **Buka Sesi** → QR besar tampil dan berganti tiap 15 detik.
3. **HP**: login mahasiswa (`25091397078` / `mahasiswa123`) → **Absen Sekarang** → izinkan Lokasi & Kamera → **Lanjut Scan QR** → arahkan kamera HP ke QR di layar laptop → ambil **Live Photo** → **Kirim Absensi** → *Absensi berhasil*.
4. **Laptop**: jumlah hadir naik real-time; Dasbor → Detail mahasiswa menampilkan lokasi dan foto asli dari HP.
5. Variasi gagal bisa dipaksa dari panel dev di perangkat yang diinginkan: buka URL dengan `?dev=1` (contoh `.../#/?dev=1` atau `.../#/?dev=1&room=demo`). Toggle: posisi di luar radius, izin lokasi/kamera, foto valid, QR kedaluwarsa, sinkronisasi gagal.
6. Rekapitulasi → **Sinkronisasi ke SIAKAD** → berhasil / gagal.

Catatan: sinkron cloud butuh koneksi internet. Bila broker sedang tidak bisa diakses, aplikasi tetap jalan di satu perangkat lewat `localStorage` + `BroadcastChannel`.

## Panel dev

Buka URL dengan `?dev=1` (di HashRouter: `.../#/?dev=1`), lalu klik tombol ikon lab di kanan bawah.
Tersedia toggle: posisi di luar radius, izin lokasi/kamera, foto valid, QR kedaluwarsa, sinkronisasi gagal, status koneksi cloud, dan **Reset data demo**.

Default perangkat keras = asli (`VITE_MOCK_HW=false`). Set `VITE_MOCK_HW=true` di `.env.local` hanya bila ingin simulasi penuh tanpa izin kamera/GPS. Broker MQTT bisa diganti lewat `VITE_MQTT_URL`.

## Deploy ke GitHub Pages

Push ke branch `main` → workflow `.github/workflows/deploy.yml` menjalankan lint + build dan men-deploy folder `dist` ke GitHub Pages.
Pastikan **Settings → Pages → Source = GitHub Actions** sudah aktif (sekali saja).

Struktur dan aturan kerja lengkap ada di **AGENTS.md**.
