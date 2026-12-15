# Daftar Layar & State

ID mengikuti slide PPT laporan (M-xx / D-xx). "Varian" = frame terpisah di desain.

## Mobile (Mahasiswa, 390x844)
| ID | Layar | Varian / state |
|---|---|---|
| M-01 | Login | normal; error kosong ("Data wajib diisi" di bawah field); error kredensial (banner merah) |
| M-02 | Beranda | sesi dibuka (tombol aktif); belum dibuka (tombol nonaktif). Isi: sapaan+NIM, Kelas Hari Ini, StatCard Hadir/Terlambat/Persentase, 3 riwayat terakhir |
| M-03A / M-03B | Absensi: Cek Sesi & Izin | A: izin diberikan, GPS valid, tombol aktif. B: izin belum diberikan, banner kuning, tombol nonaktif. Juga state "Mengambil koordinat GPS..." |
| M-04 | Scan QR | mencari ("Mencari QR Code..."); terdeteksi ("QR terdeteksi", bingkai hijau) |
| M-05A / B / C | Live Photo | A ambil foto (oval panduan); B tinjau (Ulangi / Kirim Absensi); C "Memeriksa foto..." |
| M-06 / A-D | Status Absensi | berhasil; A sesi belum dibuka; B lokasi di luar area (Coba Lagi); C QR tidak valid (Scan Ulang); D foto tidak valid (Ambil Ulang). Semua punya "Kembali ke Beranda" |
| M-07 / A / B / C | Riwayat | loading skeleton; daftar; kosong; filter aktif + "Hapus filter" |
| M-08 | Detail Kehadiran | status, MK, tanggal, pertemuan, waktu, lokasi (peta ilustrasi), foto bukti |

## Desktop (Dosen, 1440x1024)
| ID | Layar | State |
|---|---|---|
| D-01 | Login dosen | normal; error kosong; error kredensial |
| D-02 | Beranda | banner Mulai sesi absensi, 3 StatCard, jadwal hari ini (tombol aksi per kelas) |
| D-03 | Buka Sesi | form (MK, pertemuan, durasi, radius+peta); banner warning jika sesi sudah aktif |
| D-04 | Sesi Aktif | QR 480px, countdown QR, sisa waktu, hadir real-time; dialog konfirmasi Tutup Sesi; state sesi berakhir otomatis |
| D-05 | Dasbor Kehadiran | tabel 12 baris dummy, filter, cari, StatCard; state kosong |
| D-06 | Detail Mahasiswa | panel samping 420px di atas D-05 |
| D-07 | Rekapitulasi | matriks P1-P16 (titik warna), total, persentase, rata-rata; loading skeleton |
| D-08 | Dialog Sinkronisasi | konfirmasi -> proses -> berhasil / gagal (toast hijau / merah) |

## Data dummy
- Mahasiswa login: Muhammad Riski, NIM 25091397078. Dosen: Dr. Budi Santoso, M.Kom.
- MK: ADPL, Basis Data Lanjut, Pemrograman Web. Pertemuan hari ini: ADPL pertemuan 8, 08.00-09.40, Gedung A, Ruang 301.
- Dasbor: 12 mahasiswa (NIM 25091397070 s.d. 25091397081); contoh status dari prototipe: 10 hadir/terlambat, 2 belum hadir.
- Riwayat mahasiswa: 7 item (ADPL P8 & P7, Basis Data Lanjut P7 (Terlambat) & P6 (Belum Hadir), Pemrograman Web P7 & P6, ADPL P6). Ringkasan: Hadir 18, Terlambat 2, 80% (20 dari 25 perkuliahan).
