<!--
PETUNJUK PENGGUNAAN (hapus blok ini sebelum dikumpulkan)
- [ISI: ...]  = bagian yang wajib dilengkapi tim (data, referensi, keputusan).
- ![Gambar x.x ...](images/nama-file.png) = placeholder gambar. Taruh file di folder images/ dengan nama yang sama.
- <!-- CEK: ... --> = catatan untuk tim, hapus setelah dibereskan.
- Daftar lengkap gambar yang harus disiapkan ada di Lampiran A (paling bawah).
- Konversi ke Word: pandoc LAPORAN_ADPL_KELOMPOK_4.md -o laporan.docx --toc  (atau salin ke Word per bab).
-->

<div align="center">

# LAPORAN PROYEK AKHIR
# ANALISIS DAN DESAIN PERANGKAT LUNAK

## Perancangan Sistem Absensi Real-Time Berbasis QR Code Dinamis, Validasi Lokasi, dan Foto Langsung

![Logo UNESA](images/logo-unesa.png)

**Disusun oleh: Kelompok 4**

| Nama | NIM |
|---|---|
| Muhammad Riski | 25091397078 |
| Aby Putra Mahendra | 25091397079 |
| Muhammad Amrullah Faiqoh | 25091397094 |

**Dosen Pengampu:** M Adamu Islam Mashuri, S.Tr.T., M.Tr.Kom.

**PROGRAM STUDI D4 MANAJEMEN INFORMATIKA**
**FAKULTAS VOKASI**
**UNIVERSITAS NEGERI SURABAYA**
**2026**

</div>

<div style="page-break-after: always;"></div>

## DAFTAR ISI

[ISI: buat otomatis di Word (References > Table of Contents), atau jalankan pandoc dengan opsi --toc]

## DAFTAR GAMBAR

[ISI: buat otomatis di Word (Insert Caption > Insert Table of Figures)]

<div style="page-break-after: always;"></div>

---

# BAB I: PENDAHULUAN

## 1.1 Latar Belakang

Kehadiran mahasiswa merupakan salah satu komponen penting dalam penyelenggaraan perkuliahan di perguruan tinggi. Data kehadiran menjadi bahan evaluasi keaktifan mahasiswa dan, di banyak program studi, menjadi syarat untuk mengikuti ujian akhir. Karena itu, pencatatan kehadiran harus akurat, mudah dilakukan, dan dapat dipertanggungjawabkan.

Pada praktiknya, pencatatan kehadiran di banyak kelas masih dilakukan secara manual, misalnya dengan tanda tangan pada lembar presensi atau pemanggilan nama oleh dosen. Cara ini memiliki beberapa kelemahan. Pertama, rawan terjadi *titip absen*, yaitu mahasiswa yang tidak hadir dicatat hadir oleh temannya. Kedua, proses pencatatan dan pemanggilan nama menyita waktu perkuliahan. Ketiga, rekapitulasi kehadiran harus dihitung dan diinput ulang secara manual oleh dosen sehingga memakan waktu dan berpotensi menimbulkan kesalahan. Keempat, dosen tidak dapat memantau kehadiran mahasiswa secara langsung selama kelas berlangsung. [ISI: data atau contoh kasus nyata di kampus/prodi, bila ada, beserta kutipan referensi]

Perkembangan teknologi perangkat bergerak membuka peluang untuk mengatasi masalah tersebut. Hampir seluruh mahasiswa memiliki *smartphone* yang dilengkapi kamera dan sensor lokasi (GPS). Kedua fitur ini dapat dimanfaatkan sebagai alat verifikasi kehadiran. Dengan menggabungkan **QR Code dinamis** yang terus berganti dan hanya tampil di layar kelas, **validasi lokasi** untuk memastikan mahasiswa berada di area perkuliahan, serta **foto langsung** sebagai bukti kehadiran, praktik titip absen dapat ditekan secara signifikan. [ISI: referensi tentang sistem presensi berbasis QR/GPS/foto]

Selain itu, data kehadiran di perguruan tinggi pada akhirnya perlu tercatat di sistem akademik (SIAKAD). Sistem presensi yang terhubung dengan SIAKAD akan mengurangi pekerjaan input ganda dan menjaga konsistensi data.

Berdasarkan uraian tersebut, kelompok kami merancang **Sistem Absensi Real-Time** yang memungkinkan dosen membuka sesi absensi dengan QR Code dinamis, mahasiswa melakukan absensi melalui tiga validasi wajib (lokasi GPS, pemindaian QR Code, dan foto langsung), serta dosen memantau kehadiran secara langsung dan menyinkronkan rekapitulasi ke SIAKAD. Sistem ini ditujukan untuk kebutuhan perkuliahan di lingkungan Program Studi D4 Manajemen Informatika dan Fakultas Vokasi.

## 1.2 Rumusan Masalah

<!-- CEK: bagian ini opsional dan diturunkan dari latar belakang; sesuaikan dengan format laporan yang diminta dosen. -->

1. Bagaimana merancang sistem absensi yang dapat mencegah praktik titip absen?
2. Bagaimana merancang alur absensi mahasiswa yang memadukan validasi lokasi, QR Code dinamis, dan foto langsung?
3. Bagaimana merancang sarana bagi dosen untuk memantau kehadiran secara real-time dan memperoleh rekapitulasi presensi?
4. Bagaimana merancang pertukaran data presensi antara sistem absensi dan SIAKAD?

## 1.3 Tujuan

1. Menghasilkan rancangan sistem absensi real-time yang menekan praktik titip absen.
2. Menghasilkan model analisis dan perancangan perangkat lunak berupa Use Case, Activity, Sequence, dan Class Diagram.
3. Menghasilkan rancangan antarmuka pengguna (*user interface*) untuk mahasiswa dan dosen.

## 1.4 Manfaat

- **Bagi mahasiswa:** proses absensi cepat dan riwayat kehadiran dapat dipantau sendiri.
- **Bagi dosen:** pemantauan kehadiran langsung, rekapitulasi otomatis, dan berkurangnya waktu administrasi di kelas.
- **Bagi program studi/fakultas:** data kehadiran lebih akurat dan terintegrasi dengan SIAKAD.
- **Bagi penulis:** latihan menerapkan analisis dan desain perangkat lunak berbasis UML.

---

# BAB II: ANALISIS KEBUTUHAN

## 2.1 Identifikasi Pengguna (Aktor)

| Aktor | Jenis | Peran dalam sistem |
|---|---|---|
| Mahasiswa | Pengguna utama | Melakukan absensi, melihat riwayat kehadiran pribadi |
| Dosen | Pengguna utama | Membuka sesi absensi, memantau kehadiran, melihat rekapitulasi, menyinkronkan data |
| SIAKAD | Sistem eksternal | Menerima data presensi hasil sinkronisasi |

## 2.2 Kebutuhan Fungsional

| ID | Kebutuhan | Aktor | Use Case |
|---|---|---|---|
| KF-01 | Sistem dapat mengautentikasi pengguna melalui username dan password, lalu mengarahkan ke halaman sesuai peran | Mahasiswa, Dosen | Login Aplikasi |
| KF-02 | Sistem menolak login jika input kosong atau kredensial salah, disertai pesan yang jelas | Mahasiswa, Dosen | Login Aplikasi |
| KF-03 | Dosen dapat membuat sesi absensi dengan menentukan mata kuliah, pertemuan, durasi sesi, dan radius lokasi | Dosen | Membuka Sesi Absensi |
| KF-04 | Sistem mencegah pembukaan sesi ganda pada pertemuan yang sudah memiliki sesi aktif | Dosen | Membuka Sesi Absensi |
| KF-05 | Sistem membuat dan menampilkan QR Code dinamis yang diperbarui secara berkala selama sesi berlangsung | Dosen | Membuka Sesi Absensi |
| KF-06 | Sistem menutup sesi secara otomatis ketika durasi habis dan menyimpan data sesi | Dosen | Membuka Sesi Absensi |
| KF-07 | Sistem memeriksa ketersediaan sesi aktif sebelum mahasiswa melanjutkan absensi | Mahasiswa | Melakukan Absensi |
| KF-08 | Sistem memvalidasi lokasi mahasiswa terhadap radius area kelas yang ditetapkan dosen | Mahasiswa | Validasi Lokasi (GPS) |
| KF-09 | Mahasiswa dapat memindai QR Code dinamis, dan sistem memeriksa keabsahan serta masa berlakunya | Mahasiswa | Scan Dynamic QR Code |
| KF-10 | Mahasiswa dapat mengambil foto langsung, dan sistem memeriksa kelayakan foto (wajah terdeteksi) | Mahasiswa | Ambil Live Photo |
| KF-11 | Sistem menyimpan data absensi (waktu, lokasi, foto, status kehadiran) hanya jika ketiga validasi berhasil | Mahasiswa | Melakukan Absensi |
| KF-12 | Sistem menampilkan pesan kegagalan spesifik pada tiap tahap validasi yang gagal | Mahasiswa | Melakukan Absensi |
| KF-13 | Mahasiswa dapat melihat daftar riwayat kehadiran pribadi, memfilternya berdasarkan mata kuliah atau tanggal, dan melihat detailnya | Mahasiswa | Melihat Riwayat Kehadiran |
| KF-14 | Dosen dapat memantau kehadiran mahasiswa per pertemuan secara real-time (jumlah hadir, belum hadir, persentase, daftar status) | Dosen | Memantau Dasbor Kehadiran |
| KF-15 | Dosen dapat melihat detail absensi seorang mahasiswa (waktu, lokasi, foto) | Dosen | Memantau Dasbor Kehadiran |
| KF-16 | Dosen dapat melihat rekapitulasi presensi per mahasiswa untuk satu mata kuliah dan periode | Dosen | Melihat Rekapitulasi Presensi |
| KF-17 | Dosen dapat memilih untuk menyinkronkan data presensi ke SIAKAD (opsional) | Dosen | Sinkronisasi Data Presensi |
| KF-18 | Sistem memformat data sesuai ketentuan SIAKAD, mengirimkannya, lalu mencatat hasil sinkronisasi ke dalam log | Sistem, SIAKAD | Sinkronisasi Data Presensi |
| KF-19 | Jika sinkronisasi gagal, sistem mencatat kegagalan dan menjadwalkan sinkronisasi ulang | Sistem, SIAKAD | Sinkronisasi Data Presensi |
| KF-20 | Sistem menampilkan status kosong yang informatif jika data riwayat atau data kehadiran belum tersedia | Mahasiswa, Dosen | Riwayat dan Dasbor |

## 2.3 Kebutuhan Non-Fungsional

| ID | Kategori | Kebutuhan |
|---|---|---|
| KNF-01 | Keamanan | Verifikasi kehadiran memakai tiga lapis (lokasi, QR dinamis, foto langsung) untuk mencegah titip absen |
| KNF-02 | Keamanan | Akses fitur dibatasi sesuai peran (mahasiswa tidak dapat membuka sesi atau melihat rekap kelas); kata sandi tidak ditampilkan secara terbuka (disembunyikan, dapat diperlihatkan atas pilihan pengguna) |
| KNF-03 | Keamanan | QR Code berubah secara berkala dan memiliki masa berlaku sehingga tidak dapat dibagikan lewat foto |
| KNF-04 | Kinerja | Pembaruan jumlah kehadiran pada dasbor dosen ditargetkan muncul dalam hitungan detik setelah mahasiswa berhasil absen [ISI: tentukan target, misalnya ≤ 5 detik] |
| KNF-05 | Kegunaan | Alur absensi maksimal 3 langkah (Lokasi, QR, Foto) dengan indikator langkah, dan pesan kesalahan yang menjelaskan cara memperbaikinya |
| KNF-06 | Kegunaan | Tampilan konsisten, memakai bahasa Indonesia, dan menjaga kontras serta ukuran target sentuh yang memadai |
| KNF-07 | Kompatibilitas | Sisi mahasiswa dioptimalkan untuk layar perangkat bergerak, sisi dosen untuk layar desktop agar QR dapat diproyeksikan ke kelas |
| KNF-08 | Keandalan | Kegagalan sinkronisasi ke SIAKAD tidak menghilangkan data presensi; data tetap tersimpan dan dijadwalkan ulang |
| KNF-09 | Integritas data | Data absensi tersimpan lengkap (waktu, lokasi, foto, status) dan tidak dapat dibuat ganda untuk pertemuan yang sama [ISI: konfirmasi aturan ini dengan tim] |
| KNF-10 | Privasi | Foto dan data lokasi mahasiswa hanya digunakan untuk keperluan verifikasi kehadiran dan hanya dapat diakses oleh pihak berwenang (dosen pengampu) |

## 2.4 Kebutuhan Perangkat

| Pihak | Kebutuhan |
|---|---|
| Mahasiswa | *Smartphone* dengan kamera, sensor GPS, dan koneksi internet; izin akses lokasi dan kamera |
| Dosen | Komputer atau laptop dengan peramban modern, koneksi internet, serta layar atau proyektor untuk menampilkan QR |
| Sistem | Server aplikasi dan basis data, serta antarmuka (API) ke SIAKAD [ISI: sesuaikan dengan rancangan implementasi tim] |

## 2.5 Batasan dan Asumsi

- Akun mahasiswa dan dosen sudah terdaftar di sistem; pendaftaran akun berada di luar cakupan.
- Mahasiswa hanya dapat absen pada pertemuan yang sesi absensinya sedang dibuka dosen.
- Pemeriksaan foto terbatas pada kelayakan (foto berhasil diambil dan wajah terdeteksi), bukan pencocokan identitas wajah.
- Koneksi dengan SIAKAD diasumsikan tersedia melalui antarmuka pertukaran data yang disediakan pihak akademik.

---

# BAB III: PERANCANGAN SISTEM (UML)

## 3.1 Use Case Diagram

![Gambar 3.1 Use Case Diagram Sistem Absensi Real-Time](images/3-1-usecase.png)

Use case diagram menggambarkan interaksi antara aktor dan fungsi sistem. Terdapat tiga aktor, yaitu Mahasiswa, Dosen, dan Sistem Akademik (SIAKAD) sebagai sistem eksternal.

| No | Use Case | Aktor | Deskripsi singkat |
|---|---|---|---|
| 1 | Login Aplikasi | Mahasiswa, Dosen | Autentikasi pengguna dan pengarahan ke beranda sesuai peran |
| 2 | Melakukan Absensi | Mahasiswa | Absensi dengan tiga proses wajib (`«include»`): Validasi Lokasi (GPS), Scan Dynamic QR Code, Ambil Live Photo |
| 3 | Melihat Riwayat Kehadiran | Mahasiswa | Melihat dan memfilter riwayat kehadiran pribadi |
| 4 | Membuka Sesi Absensi (Generate Dynamic QR) | Dosen | Membuat sesi dan QR Code dinamis |
| 5 | Memantau Dasbor Kehadiran | Dosen | Memantau kehadiran real-time per pertemuan |
| 6 | Melihat Rekapitulasi Presensi | Dosen | Melihat rekap kehadiran per mahasiswa; dapat diperluas (`«extend»`) ke sinkronisasi |
| 7 | Sinkronisasi Data Presensi | Dosen, SIAKAD | Pengiriman data presensi ke SIAKAD |

<!-- CEK: arah panah «extend» pada diagram saat ini dari "Melihat Rekapitulasi Presensi" ke "Sinkronisasi Data Presensi". Pada notasi UML baku, panah extend mengarah dari use case yang memperluas ke use case dasarnya. Pastikan arah panah dan penjelasan sesuai, atau siapkan jawaban jika ditanya. -->

## 3.2 Activity Diagram

Activity diagram menggambarkan alur aktivitas beserta percabangan keputusan dan pembagian tanggung jawab antar pelaku (*swimlane*).

### 3.2.1 Login Aplikasi

![Gambar 3.2 Activity Diagram Login Aplikasi](images/3-2-activity-login.png)

Pengguna membuka aplikasi, mengisi username dan password, lalu menekan tombol Login. Sistem memeriksa kelengkapan input; jika kosong, sistem menampilkan "Data wajib diisi" dan alur berhenti. Jika lengkap, sistem memeriksa kredensial pada basis data; jika salah, ditampilkan "Username atau password salah" dan alur berhenti. Jika benar, sistem membuat sesi login, mengarahkan pengguna sesuai peran (admin, dosen, atau mahasiswa), dan pengguna masuk ke beranda aplikasi.

### 3.2.2 Membuka Sesi Absensi

![Gambar 3.3 Activity Diagram Membuka Sesi Absensi](images/3-3-activity-buka-sesi.png)

Dosen membuka menu Sesi Absensi, memilih mata kuliah dan pertemuan, menentukan durasi sesi dan radius lokasi, lalu menekan Buka Sesi. Sistem memeriksa jadwal dan sesi yang sedang aktif. Jika sesi sudah aktif, sistem menampilkan "Sesi absensi sudah dibuka" dan alur berhenti pada *flow final* (⊗). Jika belum, sistem membuat sesi baru, men-*generate* Dynamic QR Code, dan menampilkannya di layar dosen. Dosen menampilkan QR kepada mahasiswa. Selanjutnya terjadi perulangan: sistem memperbarui QR secara berkala selama sesi masih berlangsung. Setelah sesi berakhir, sistem menutup sesi secara otomatis dan menyimpan data sesi.

### 3.2.3 Melakukan Absensi

![Gambar 3.4 Activity Diagram Melakukan Absensi (bagian 1)](images/3-4-activity-absensi-1.png)
![Gambar 3.5 Activity Diagram Melakukan Absensi (bagian 2)](images/3-5-activity-absensi-2.png)

Mahasiswa membuka menu Absensi, lalu sistem memeriksa sesi absensi aktif; jika belum dibuka, tampil "Sesi belum dibuka". Mahasiswa memberi izin lokasi dan kamera. Proses `«include»` **Validasi Lokasi (GPS)** mengambil koordinat dan memeriksa apakah berada dalam radius kelas; jika tidak, tampil "Lokasi di luar area". Proses `«include»` **Scan Dynamic QR Code** memeriksa QR valid dan belum kedaluwarsa; jika tidak, tampil "QR Code tidak valid". Proses `«include»` **Ambil Live Photo** diikuti pemeriksaan foto (wajah terdeteksi); jika tidak valid, tampil "Foto tidak valid". Jika seluruh validasi berhasil, sistem menyimpan data absensi (waktu, lokasi, foto, status), menampilkan "Absensi berhasil", dan mahasiswa menerima konfirmasi.

### 3.2.4 Melihat Riwayat Kehadiran

![Gambar 3.6 Activity Diagram Melihat Riwayat Kehadiran](images/3-6-activity-riwayat.png)

Mahasiswa membuka menu Riwayat Kehadiran. Sistem memverifikasi sesi login dan mengambil data kehadiran. Jika data tidak tersedia, tampil pesan "Belum ada riwayat kehadiran". Jika tersedia, sistem menampilkan daftar riwayat. Mahasiswa dapat memfilter berdasarkan mata kuliah atau tanggal (opsional), lalu melihat detail kehadiran yang mencakup tanggal, status, lokasi, dan foto.

### 3.2.5 Memantau Dasbor Kehadiran

![Gambar 3.7 Activity Diagram Memantau Dasbor Kehadiran](images/3-7-activity-dasbor.png)

Dosen membuka menu Dasbor Kehadiran dan memilih mata kuliah serta pertemuan. Sistem mengambil data kehadiran real-time. Jika data tidak tersedia, tampil "Belum ada data kehadiran". Jika tersedia, sistem menampilkan dasbor (jumlah hadir, belum hadir, persentase) dan daftar mahasiswa beserta status. Dosen dapat memilih seorang mahasiswa untuk melihat detail absensi (waktu, lokasi, foto).

<!-- CEK: judul slide/PPT sebelumnya memakai "Memantau Daftar Kehadiran"; samakan menjadi "Memantau Dasbor Kehadiran" agar konsisten dengan use case. -->

### 3.2.6 Melihat Rekapitulasi Presensi

![Gambar 3.8 Activity Diagram Melihat Rekapitulasi Presensi (extend: Sinkronisasi Data Presensi)](images/3-8-activity-rekap.png)

Dosen membuka menu Rekapitulasi Presensi dan memilih mata kuliah serta periode. Sistem mengambil data presensi, menghitung rekap kehadiran per mahasiswa, dan menampilkannya. Pada keputusan "Sinkronisasi ke SIAKAD?", jika ya maka alur masuk ke proses `«extend»` Sinkronisasi Data Presensi (mengirim data rekap ke SIAKAD lalu menampilkan status sinkronisasi); jika tidak, alur langsung menuju simpul penggabung. Dosen kemudian melihat hasil rekapitulasi.

### 3.2.7 Sinkronisasi Data Presensi

![Gambar 3.9 Activity Diagram Sinkronisasi Data Presensi](images/3-9-activity-sinkronisasi.png)

Sistem Absensi menerima permintaan sinkronisasi, mengambil data presensi yang belum tersinkron, menyusunnya sesuai format SIAKAD, lalu mengirimkannya. SIAKAD menerima dan memvalidasi data. Jika valid, SIAKAD menyimpan data dan mengirim respons berhasil; Sistem Absensi menandai data sebagai tersinkron dan mencatat log. Jika tidak valid, SIAKAD mengirim respons gagal; Sistem Absensi mencatat kegagalan pada log dan menjadwalkan sinkronisasi ulang.

<!-- CEK: pada gambar diagram, pastikan label percabangan "Data valid?" (ya/tidak) mengarah ke aksi yang benar (ya -> Menyimpan data presensi; tidak -> Mengirim respon gagal). Pada versi PPT sebelumnya, label tampak tertukar. -->

## 3.3 Sequence Diagram

Sequence diagram menggambarkan urutan pesan antar objek berdasarkan waktu. Partisipan yang digunakan adalah Aktor, **Aplikasi** (antarmuka), **Controller** (logika proses), dan **Database**. Blok `alt` menyatakan percabangan, `opt` menyatakan langkah opsional, dan `loop` menyatakan perulangan.

### 3.3.1 Login Aplikasi

![Gambar 3.10 Sequence Diagram Login Aplikasi](images/3-10-sequence-login.png)

Pengguna mengisi username dan password lalu menekan Login. Aplikasi memeriksa kelengkapan input (jika kosong tampil "Data wajib diisi"). Jika lengkap, Aplikasi memanggil `login()` pada AuthController, yang mencari akun di Database. Jika kredensial salah, tampil "Username atau password salah". Jika benar, AuthController membuat sesi login dan mengarahkan sesuai peran, lalu Aplikasi menampilkan beranda.

### 3.3.2 Membuka Sesi Absensi

![Gambar 3.11 Sequence Diagram Membuka Sesi Absensi](images/3-11-sequence-buka-sesi.png)

Dosen memilih mata kuliah dan pertemuan, mengatur durasi dan radius, lalu menekan Buka Sesi. Aplikasi memanggil `bukaSesi()` pada SesiController, yang memeriksa sesi aktif di Database. Jika sudah aktif, tampil "Sesi absensi sudah dibuka". Jika belum, sesi baru disimpan, Dynamic QR di-*generate*, dan QR ditampilkan. Dalam blok `loop`, QR diperbarui berkala (`perbaruiQR()`). Saat durasi habis, sesi ditutup otomatis (`tutupSesi()`) dan data sesi disimpan.

### 3.3.3 Melakukan Absensi

![Gambar 3.12 Sequence Diagram Melakukan Absensi](images/3-12-sequence-absensi.png)

Mahasiswa membuka menu Absensi dan sistem memeriksa sesi aktif. Setelah izin lokasi dan kamera diberikan, `validasiLokasi()` dijalankan; di luar radius tampil "Lokasi di luar area". Mahasiswa memindai QR dan `validasiQR()` dijalankan; tidak valid atau kedaluwarsa tampil "QR Code tidak valid". Mahasiswa mengambil live photo dan `validasiFoto()` dijalankan; wajah tidak terdeteksi tampil "Foto tidak valid". Jika ketiganya lolos, `simpanAbsensi()` menyimpan waktu, lokasi, foto, dan status ke Database, lalu tampil "Absensi berhasil".

### 3.3.4 Melihat Riwayat Kehadiran

![Gambar 3.13 Sequence Diagram Melihat Riwayat Kehadiran](images/3-13-sequence-riwayat.png)

Mahasiswa membuka menu Riwayat; Aplikasi memanggil `getRiwayat()` tanpa filter. Jika data kosong tampil "Belum ada riwayat kehadiran", jika ada daftar ditampilkan. Pada blok `opt`, mahasiswa dapat memilih filter (mata kuliah/tanggal) sehingga data diambil ulang sesuai filter. Mahasiswa dapat melihat detail kehadiran (tanggal, status, lokasi, foto).

### 3.3.5 Memantau Dasbor Kehadiran

![Gambar 3.14 Sequence Diagram Memantau Dasbor Kehadiran](images/3-14-sequence-dasbor.png)

Dosen membuka Dasbor dan memilih mata kuliah serta pertemuan; Aplikasi memanggil `getDasbor()` yang mengambil data kehadiran dari Database. Jika kosong tampil "Belum ada data kehadiran"; jika ada tampil jumlah hadir, belum hadir, persentase, dan daftar mahasiswa. Pada blok `opt`, dosen dapat memilih mahasiswa sehingga `getDetail()` menampilkan waktu, lokasi, dan foto absensinya.

### 3.3.6 Melihat Rekapitulasi Presensi

![Gambar 3.15 Sequence Diagram Melihat Rekapitulasi Presensi](images/3-15-sequence-rekap.png)

Dosen memilih mata kuliah dan periode; Aplikasi memanggil `getRekap()` pada RekapController, yang mengambil data presensi dan menghitung rekap per mahasiswa, lalu rekap ditampilkan. Pada blok `opt` (mewakili `«extend»`), jika dosen menekan Sinkronisasi, Aplikasi memanggil SinkronisasiService dan detail prosesnya diacu melalui `ref` ke Sequence Diagram Sinkronisasi Data Presensi. Status sinkronisasi dikembalikan dan ditampilkan.

### 3.3.7 Sinkronisasi Data Presensi

![Gambar 3.16 Sequence Diagram Sinkronisasi Data Presensi](images/3-16-sequence-sinkronisasi.png)

SinkronisasiService mengambil data presensi yang belum tersinkron dari Database, memformatnya sesuai ketentuan SIAKAD, lalu mengirimkannya melalui `terimaData()`. SIAKAD memvalidasi data. Jika valid, SIAKAD menyimpan dan membalas berhasil; sistem menandai data tersinkron dan mencatat log. Jika tidak valid, SIAKAD membalas gagal; sistem mencatat kegagalan dan menjadwalkan sinkronisasi ulang (`jadwalkanUlang()`).

## 3.4 Class Diagram

Class diagram dibagi dua agar terbaca jelas: diagram domain (data inti) dan diagram controller & layanan (logika proses).

### 3.4.1 Class Diagram Domain

![Gambar 3.17 Class Diagram Domain](images/3-17-class-domain.png)

| No | Class | Penjelasan |
|---|---|---|
| 1 | Pengguna (abstract) | Atribut umum (id, username, password, nama) serta method `login()` dan `logout()`. Bersifat abstrak karena yang dipakai adalah turunannya |
| 2 | Mahasiswa, Dosen | Mewarisi Pengguna (generalisasi). Mahasiswa memiliki `nim`, Dosen memiliki `nidn` |
| 3 | MataKuliah | Dosen mengampu mata kuliah (1 ke banyak); mahasiswa mengambil mata kuliah (banyak ke banyak) |
| 4 | Pertemuan | Satu mata kuliah memiliki banyak pertemuan (komposisi) |
| 5 | SesiAbsensi | Satu pertemuan memiliki paling banyak satu sesi (0..1); menyimpan durasi, radius lokasi, status; method `buka()`, `tutup()`, `isAktif()` |
| 6 | QRCode | Satu sesi menghasilkan banyak QR Code (komposisi) karena diperbarui berkala; memiliki token, waktu kedaluwarsa, dan `isValid()` |
| 7 | Absensi | Satu sesi menampung banyak absensi (agregasi); setiap absensi dilakukan satu mahasiswa dan menyimpan waktu, koordinat, path foto, dan status |

### 3.4.2 Class Diagram Controller dan Layanan

![Gambar 3.18 Class Diagram Controller dan Layanan](images/3-18-class-controller.png)

| No | Class | Penjelasan |
|---|---|---|
| 1 | AuthController | `login()`, `buatSesiLogin()`, `arahkanSesuaiPeran()`; memeriksa akun Pengguna |
| 2 | SesiController | `cekSesiAktif()`, `bukaSesi()`, `perbaruiQR()`, `tutupSesi()`; bekerja pada SesiAbsensi dan QRCode |
| 3 | AbsensiController | Tiga validasi (`validasiLokasi()`, `validasiQR()`, `validasiFoto()`) yang sesuai tiga `«include»` pada use case, serta `simpanAbsensi()`, `getRiwayat()`, `getDasbor()`, `getDetail()` |
| 4 | RekapController, RekapPresensi | RekapController memanggil `getRekap()`; RekapPresensi menyimpan jumlah hadir, belum hadir, persentase, dihitung dengan `hitung()` |
| 5 | SinkronisasiService | Ambil data belum tersinkron, format sesuai SIAKAD, kirim, catat log, dan jadwalkan ulang bila gagal; dipanggil RekapController (sesuai `«extend»`) |
| 6 | LogSinkronisasi, SIAKAD | LogSinkronisasi mencatat waktu, status, keterangan; SIAKAD bertanda `<<external>>` karena sistem luar dengan method `terimaData()` |

---

# BAB IV: RANCANGAN ANTARMUKA PENGGUNA

## 4.1 Pedoman Desain

Antarmuka dirancang konsisten untuk dua platform: **mobile** (mahasiswa, 390 x 844 px) dan **desktop** (dosen, 1440 x 1024 px). Pedoman utama:

| Elemen | Ketentuan |
|---|---|
| Font | Inter |
| Warna utama | Biru `#2D4FD0` (aksi utama), latar `#F1F3F6`, kartu putih |
| Warna status | Hadir hijau, Terlambat oranye, Belum Hadir abu-abu, kesalahan merah |
| Bentuk | Kartu radius 16, tombol dan input radius 12 |
| Aksesibilitas | Target sentuh ≥ 44 px, kontras teks ≥ 4,5:1 |
| Alur absensi | Stepper 3 langkah (Lokasi, QR, Foto) |

![Gambar 4.1 Design System](images/4-1-design-system.png)

## 4.2 Antarmuka Mahasiswa (Mobile)

### M-01 Login
![Gambar 4.2 M-01 Login](images/4-2-m01-login.png)

Pintu masuk aplikasi dengan input username dan password (ada ikon mata untuk menampilkan sandi) serta tombol "Masuk". Tersedia dua pesan kesalahan: "Data wajib diisi" dan "Username atau password salah". Mewakili use case Login Aplikasi.

### M-02 Beranda
![Gambar 4.3 M-02 Beranda](images/4-3-m02-beranda.png)

Menampilkan kelas hari ini beserta status sesi, tombol "Absen Sekarang" (aktif hanya jika sesi dibuka dosen), ringkasan kehadiran (Hadir, Terlambat, Persentase), dan riwayat terakhir.

### M-03 Absensi: Cek Sesi dan Izin (langkah 1)
![Gambar 4.4 M-03A Cek Sesi dan Izin](images/4-4-m03a-cek-sesi.png)
![Gambar 4.5 M-03B Izin Belum Diberikan](images/4-5-m03b-izin.png)

**M-03A:** izin lokasi dan kamera sudah diberikan, sistem memvalidasi posisi mahasiswa terhadap area kelas; setelah lokasi valid, tombol "Lanjut Scan QR" aktif. **M-03B:** izin belum diberikan sehingga validasi belum dapat dilakukan dan tombol tetap nonaktif. Mewakili `«include»` Validasi Lokasi (GPS).

### M-04 Scan QR (langkah 2)
![Gambar 4.6 M-04 Scan QR](images/4-6-m04-scan-qr.png)

Mahasiswa mengarahkan kamera ke QR Code yang ditampilkan dosen, dengan opsi "Nyalakan lampu" dan "Batal". QR berubah berkala sehingga tidak dapat dibagikan lewat foto. Mewakili `«include»` Scan Dynamic QR Code.

### M-05 Live Photo (langkah 3)
![Gambar 4.7 M-05A Ambil Foto](images/4-7-m05a-ambil-foto.png)
![Gambar 4.8 M-05B Kirim Foto](images/4-8-m05b-kirim-foto.png)
![Gambar 4.9 M-05C Periksa Foto](images/4-9-m05c-periksa-foto.png)

**M-05A:** pratinjau kamera depan dengan panduan oval wajah. **M-05B:** hasil foto ditinjau, mahasiswa memilih "Ulangi" atau "Kirim Absensi". **M-05C:** status "Memeriksa foto..." saat sistem memverifikasi wajah. Mewakili `«include»` Ambil Live Photo.

### M-06 Status Absensi
![Gambar 4.10 M-06 Absensi Berhasil](images/4-10-m06-berhasil.png)
![Gambar 4.11 M-06A Sesi Belum Dibuka](images/4-11-m06a-sesi-belum.png)
![Gambar 4.12 M-06B Lokasi di Luar Area](images/4-12-m06b-lokasi.png)
![Gambar 4.13 M-06C QR Code Tidak Valid](images/4-13-m06c-qr.png)
![Gambar 4.14 M-06D Foto Tidak Valid](images/4-14-m06d-foto.png)

**Berhasil:** konfirmasi berisi mata kuliah, pertemuan, waktu absen, lokasi, foto bukti, dan status Hadir. **Kegagalan** ditampilkan spesifik per tahap: sesi belum dibuka (M-06A), lokasi di luar area (M-06B, tombol "Coba Lagi"), QR tidak valid (M-06C, tombol "Scan Ulang"), foto tidak valid (M-06D, tombol "Ambil Ulang"). Keempatnya sesuai simbol *flow final* pada Activity Diagram Melakukan Absensi.

### M-07 Riwayat Kehadiran
![Gambar 4.15 M-07 Loading](images/4-15-m07-loading.png)
![Gambar 4.16 M-07A Daftar](images/4-16-m07a-daftar.png)
![Gambar 4.17 M-07B Kosong](images/4-17-m07b-kosong.png)
![Gambar 4.18 M-07C Filter](images/4-18-m07c-filter.png)

Menampilkan daftar kehadiran (mata kuliah, pertemuan, tanggal, badge status) dengan filter Semua, Mata Kuliah, dan Tanggal. Tersedia kondisi *loading* (skeleton), kosong ("Belum ada riwayat kehadiran"), dan filter aktif dengan tombol "Hapus filter". Mewakili use case Melihat Riwayat Kehadiran.

### M-08 Detail Kehadiran
![Gambar 4.19 M-08 Detail Kehadiran](images/4-19-m08-detail.png)

Rincian satu kehadiran: status, mata kuliah, tanggal, pertemuan, waktu absen, peta lokasi saat absen, dan foto bukti.

## 4.3 Antarmuka Dosen (Desktop)

### D-01 Login
![Gambar 4.20 D-01 Login Dosen](images/4-20-d01-login.png)

Halaman masuk dosen dengan panel keunggulan sistem (QR Code dinamis, validasi lokasi GPS, live photo) dan form username serta password.

### D-02 Beranda
![Gambar 4.21 D-02 Beranda Dosen](images/4-21-d02-beranda.png)

Ringkasan harian: banner "Mulai sesi absensi", statistik kehadiran, dan jadwal mengajar hari ini dengan tombol aksi tiap mata kuliah. Menu samping berisi Beranda, Sesi Absensi, Dasbor, dan Rekapitulasi.

### D-03 Buka Sesi
![Gambar 4.22 D-03 Buka Sesi](images/4-22-d03-buka-sesi.png)

Formulir mengatur sesi absensi: mata kuliah, pertemuan, durasi, dan radius lokasi. Radius ini menjadi area kelas pada validasi GPS mahasiswa. Mewakili use case Membuka Sesi Absensi.

### D-04 Sesi Aktif
![Gambar 4.23 D-04 Sesi Aktif](images/4-23-d04-sesi-aktif.png)

Tampilan untuk layar kelas berisi QR Code dinamis dengan hitung mundur pembaruan, sisa waktu sesi, dan jumlah hadir real-time. Dosen dapat membuka dasbor atau menutup sesi.

### D-05 Dasbor Kehadiran
![Gambar 4.24 D-05 Dasbor Kehadiran](images/4-24-d05-dasbor.png)

Pantauan kehadiran real-time per pertemuan dengan filter, pencarian nama atau NIM, dan ringkasan Hadir, Belum Hadir, serta persentase. Tabel mahasiswa menampilkan status Hadir, Terlambat, atau Belum Hadir. Mewakili use case Memantau Dasbor Kehadiran.

### D-06 Detail Mahasiswa
![Gambar 4.25 D-06 Detail Mahasiswa](images/4-25-d06-detail.png)

Panel samping yang terbuka lewat tombol "Detail", berisi status, waktu absen, lokasi pada peta, dan foto bukti mahasiswa tanpa meninggalkan dasbor.

### D-07 Rekapitulasi Presensi
![Gambar 4.26 D-07 Rekapitulasi Presensi](images/4-26-d07-rekap.png)

Matriks kehadiran semua mahasiswa untuk pertemuan P1 sampai P16 dengan penanda warna, total, dan persentase. Tersedia tombol "Ekspor" dan "Sinkronisasi ke SIAKAD". Mewakili use case Melihat Rekapitulasi Presensi.

### D-08 Dialog Sinkronisasi
![Gambar 4.27 D-08A Konfirmasi Sinkronisasi](images/4-27-d08a-konfirmasi.png)
![Gambar 4.28 D-08B Sinkronisasi Berhasil](images/4-28-d08b-berhasil.png)
![Gambar 4.29 D-08C Sinkronisasi Gagal](images/4-29-d08c-gagal.png)

**D-08A:** dialog konfirmasi "Sinkronkan ke SIAKAD?" yang menyebut jumlah data presensi; dosen memilih "Batal" atau "Sinkronkan". **D-08B:** hasil berhasil, data tersinkron dan tercatat pada log. **D-08C:** hasil gagal ("Sinkronisasi gagal, akan dijadwalkan ulang"), kegagalan dicatat dan sinkronisasi dijadwalkan ulang. Mewakili `«extend»` Sinkronisasi Data Presensi.

<!-- CEK: gambar D-08B dan D-08C perlu dibuat dulu (lihat Lampiran A). -->

## 4.4 Prototipe Interaktif

[ISI: tautan atau keterangan prototipe interaktif (aplikasi demo) dan cara menjalankannya, setelah tim selesai mengerjakan. Contoh: tautan repositori, alamat demo, dan akun uji.]

---

# BAB V: PENUTUP

## 5.1 Kesimpulan

[ISI: rangkum hasil. Contoh arah: telah dirancang sistem absensi real-time dengan tiga lapis verifikasi (lokasi, QR dinamis, foto langsung); model analisis dan perancangan disajikan dalam Use Case, Activity, Sequence, dan Class Diagram; rancangan antarmuka mencakup X layar mahasiswa dan Y layar dosen.]

## 5.2 Saran

[ISI: arah pengembangan. Contoh: pencocokan wajah untuk identitas, dukungan notifikasi, integrasi API SIAKAD sungguhan, pengujian pada kelas besar.]

---

# DAFTAR PUSTAKA

[ISI: minimal beberapa referensi (jurnal/buku) tentang sistem presensi digital, UML, dan perancangan antarmuka. Gunakan format sitasi yang diminta dosen, misalnya APA.]

---

# LAMPIRAN A: DAFTAR GAMBAR YANG HARUS DISIAPKAN

Taruh semua gambar di folder `images/` dengan nama persis seperti di bawah.

| No | Nama file | Isi | Sumber | Status |
|---|---|---|---|---|
| 1 | `logo-unesa.png` | Logo UNESA untuk sampul | Resmi UNESA | ☐ |
| 2 | `3-1-usecase.png` | Use Case Diagram | PlantUML | ☐ |
| 3 | `3-2-activity-login.png` | Activity Login | PlantUML | ☐ |
| 4 | `3-3-activity-buka-sesi.png` | Activity Membuka Sesi | PlantUML | ☐ |
| 5 | `3-4-activity-absensi-1.png` | Activity Melakukan Absensi bagian 1 | PlantUML | ☐ |
| 6 | `3-5-activity-absensi-2.png` | Activity Melakukan Absensi bagian 2 | PlantUML | ☐ |
| 7 | `3-6-activity-riwayat.png` | Activity Riwayat | PlantUML | ☐ |
| 8 | `3-7-activity-dasbor.png` | Activity Dasbor | PlantUML | ☐ |
| 9 | `3-8-activity-rekap.png` | Activity Rekap | PlantUML | ☐ |
| 10 | `3-9-activity-sinkronisasi.png` | Activity Sinkronisasi (cek label ya/tidak) | PlantUML | ☐ |
| 11 | `3-10` s.d. `3-16-sequence-*.png` | 7 Sequence Diagram (login, buka-sesi, absensi, riwayat, dasbor, rekap, sinkronisasi) | PlantUML | ☐ |
| 12 | `3-17-class-domain.png`, `3-18-class-controller.png` | 2 Class Diagram | PlantUML | ☐ |
| 13 | `4-1-design-system.png` | Halaman Design System | Figma | ☐ |
| 14 | `4-2` s.d. `4-19-m*.png` | Layar mobile M-01 s.d. M-08 beserta variannya (18 gambar) | Figma, export 2x | ☐ |
| 15 | `4-20` s.d. `4-26-d*.png` | Layar desktop D-01 s.d. D-07 (7 gambar; **D-07 harus gambar Rekap, bukan Dasbor**) | Prototipe HTML (tombol export) | ☐ |
| 16 | `4-27` s.d. `4-29-d08*.png` | D-08A konfirmasi, **D-08B berhasil, D-08C gagal** (baru, belum ada) | Prototipe HTML | ☐ |

Tips: ekspor diagram PlantUML sebagai SVG atau PNG resolusi tinggi (bukan screenshot) agar tidak buram saat dicetak.
