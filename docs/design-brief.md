# FIGMA_BRIEF.md — UI Sistem Absensi Real-Time

> Baca file ini SEBELUM mengerjakan prompt layar apa pun. Semua keputusan desain di bawah bersifat wajib dan berlaku untuk seluruh layar.

## 1. Gambaran Proyek
Sistem Absensi Real-Time untuk perkuliahan. Dosen membuka sesi absensi yang menampilkan **Dynamic QR Code** (berubah berkala). Mahasiswa absen dengan 3 validasi wajib: **Validasi Lokasi (GPS)**, **Scan Dynamic QR Code**, **Ambil Live Photo**. Data presensi bisa disinkronkan ke **SIAKAD** (sistem akademik eksternal).

Tugas ini untuk mata kuliah ADPL, jadi UI harus **rapi, konsisten, dan mudah dipresentasikan**. Konten berupa data dummy, tidak perlu backend.

## 2. Aktor & Platform
| Aktor | Platform | Ukuran frame |
|---|---|---|
| Mahasiswa | Mobile app | 390 x 844 |
| Dosen | Web dashboard (desktop) | 1440 x 1024 |
| SIAKAD | Sistem eksternal, tidak punya UI | - |

Alasan: mahasiswa butuh kamera, GPS, dan scan QR (perangkat bergerak). Dosen menampilkan QR ke layar kelas dan membaca tabel (layar lebar).

## 3. Daftar Layar (17 frame)
**Mobile (Mahasiswa)**
- M01 Login
- M02 Beranda Mahasiswa
- M03 Absensi: Cek Sesi & Izin
- M04 Absensi: Scan QR
- M05 Absensi: Live Photo
- M06 Absensi: Berhasil
- M07 Absensi: Gagal (4 varian error)
- M08 Riwayat Kehadiran
- M09 Detail Kehadiran

**Desktop (Dosen)**
- D01 Login
- D02 Beranda Dosen
- D03 Buka Sesi Absensi
- D04 Sesi Aktif (QR Dinamis)
- D05 Dasbor Kehadiran
- D06 Detail Absensi Mahasiswa (side panel)
- D07 Rekapitulasi Presensi
- D08 Dialog Sinkronisasi SIAKAD

## 4. Peta Alur (untuk prototype link)
- M01 → M02 → "Absen Sekarang" → M03 → M04 → M05 → M06
- Dari M03/M04/M05, jika validasi gagal → M07 (lalu tombol kembali ke M02 atau coba lagi)
- M02 → "Riwayat" → M08 → tap item → M09
- D01 → D02 → "Buka Sesi" → D03 → D04
- D02 → "Dasbor" → D05 → tap baris → D06
- D02 → "Rekapitulasi" → D07 → "Sinkronisasi ke SIAKAD" → D08

## 5. Design Tokens (buat sebagai Figma Variables)
**Warna**
- primary-600 `#2D4FD0`, primary-500 `#4668E8`, primary-100 `#E6EBFC`
- accent-600 `#7C3AED`, accent-100 `#EFE7FD`
- success `#16A34A` (bg `#DCFCE7`), warning `#D97706` (bg `#FEF3C7`), danger `#DC2626` (bg `#FEE2E2`)
- neutral-900 `#1F2937`, neutral-600 `#4B5563`, neutral-300 `#D1D5DB`, neutral-100 `#F3F4F6`, white `#FFFFFF`

**Tipografi:** Inter. Heading 24/32 Bold, Subheading 18/26 SemiBold, Body 14/22 Regular, Caption 12/18 Regular, Button 14/20 SemiBold.

**Spacing:** skala 4 (4, 8, 12, 16, 24, 32, 48). **Radius:** kartu 16, tombol 12, input 12, chip 999.
**Shadow:** kartu `0 1 3 rgba(0,0,0,0.08)`, modal `0 8 24 rgba(0,0,0,0.16)`.

## 6. Komponen yang harus dibuat (Components + Variants)
- Button: primary / secondary / danger / disabled, ukuran L & M
- Input field: default / focus / error / disabled
- Card, List Item, Badge status (Hadir=success, Belum Hadir=neutral, Terlambat=warning, Ditolak=danger)
- Bottom Navigation (mobile): Beranda, Absen, Riwayat, Profil
- Sidebar (desktop): Beranda, Sesi Absensi, Dasbor, Rekapitulasi, Keluar
- Top App Bar (mobile), Page Header (desktop)
- Filter Chip, Dropdown, Date Picker trigger
- Dialog/Modal, Toast, Empty State, Loading Skeleton
- Stepper 3 langkah (Lokasi - QR - Foto) khusus alur absen
- Stat Card (angka + label)

## 7. Aturan UX
1. Alur absen selalu menampilkan **Stepper 3 langkah** supaya mahasiswa tahu posisinya.
2. Setiap layar punya state: **normal, loading, kosong, error** bila relevan.
3. Pesan error harus persis seperti di bagian 8 (konsisten dengan activity diagram).
4. Tap target minimal 44 x 44 px, kontras teks minimal 4.5:1.
5. Jangan pakai ikon yang membingungkan; ikon selalu disertai label di aksi utama.
6. Dosen: QR di D04 harus **besar dan kontras tinggi** (bisa diproyeksikan), ada countdown pembaruan QR dan sisa waktu sesi.
7. Satu aksi utama per layar (primary button).

## 8. Copywriting (Bahasa Indonesia, baku tapi ramah)
- Error: "Data wajib diisi" · "Username atau password salah" · "Sesi belum dibuka" · "Lokasi di luar area" · "QR Code tidak valid" · "Foto tidak valid" · "Sesi absensi sudah dibuka"
- Kosong: "Belum ada riwayat kehadiran" · "Belum ada data kehadiran"
- Sukses: "Absensi berhasil"
- Sinkronisasi: "Menyinkronkan data ke SIAKAD..." · "Sinkronisasi berhasil" · "Sinkronisasi gagal, akan dijadwalkan ulang"

## 9. Data Dummy
- Mahasiswa login: Muhammad Riski, NIM 25091397078
- Dosen: Dr. Budi Santoso, M.Kom
- Mata kuliah: Analisis dan Desain Perangkat Lunak (ADPL), Basis Data Lanjut, Pemrograman Web
- Pertemuan: 1 sampai 16; lokasi kelas: Gedung A, Ruang 301
- Nama mahasiswa dummy untuk tabel: 12 sampai 15 nama Indonesia, status campuran (Hadir, Belum Hadir, Terlambat)
- Foto absensi: placeholder avatar/gambar abu-abu, jangan generate foto wajah asli

## 10. Aturan Output Figma
- Satu file, tiga Page: `Design System`, `Mobile - Mahasiswa`, `Desktop - Dosen`.
- Penamaan frame persis seperti kode layar, contoh `M04 - Scan QR`, `D05 - Dasbor Kehadiran`.
- Wajib Auto Layout, Variables untuk warna/spacing, dan komponen dipakai ulang (jangan salin-tempel bentuk).
- Hubungkan prototype sesuai Peta Alur (bagian 4).
- Susun layar di canvas berurutan kiri ke kanan sesuai alur, beri label teks di atas tiap frame.
- Kalau ada ambiguitas, ikuti file ini; jangan menambah layar di luar daftar tanpa diminta.
