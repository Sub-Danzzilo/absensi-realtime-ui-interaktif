#import "@local/laporan-unesa:0.3.0": *

// ============================================================
// Laporan Proyek Akhir ADPL - Kelompok 4
// Sistem Absensi Real-Time
// Build: typst compile laporan/laporan.typ laporan/LAPORAN_ADPL_KELOMPOK_4.pdf
// ============================================================

#let pustaka = (
  booch: (
    nama: "Booch, G., Rumbaugh, J., & Jacobson, I.",
    tahun: 2005,
    judul: "The Unified Modeling Language User Guide (2nd ed.)",
    terbit: "Addison-Wesley",
  ),
  mdn_geo: (
    nama: "MDN Web Docs",
    tahun: 2025,
    judul: "Geolocation API",
    terbit: "Mozilla Foundation. https://developer.mozilla.org/en-US/docs/Web/API/Geolocation_API",
  ),
  mdn_media: (
    nama: "MDN Web Docs",
    tahun: 2025,
    judul: "MediaDevices.getUserMedia()",
    terbit: "Mozilla Foundation. https://developer.mozilla.org/en-US/docs/Web/API/MediaDevices/getUserMedia",
  ),
  mqtt: (
    nama: "OASIS",
    tahun: 2019,
    judul: "MQTT Version 5.0 (OASIS Standard)",
    terbit: "OASIS Open. https://docs.oasis-open.org/mqtt/mqtt/v5.0/mqtt-v5.0.html",
  ),
  omg: (
    nama: "Object Management Group",
    tahun: 2017,
    judul: "OMG Unified Modeling Language (OMG UML), Version 2.5.1",
    terbit: "Object Management Group. https://www.omg.org/spec/UML/2.5.1",
  ),
  pressman: (
    nama: "Pressman, R. S., & Maxim, B. R.",
    tahun: 2020,
    judul: "Software Engineering: A Practitioner's Approach (9th ed.)",
    terbit: "McGraw-Hill Education",
  ),
  shneiderman: (
    nama: "Shneiderman, B., Plaisant, C., Cohen, M., Jacobs, S., & Elmqvist, N.",
    tahun: 2016,
    judul: "Designing the User Interface: Strategies for Effective Human-Computer Interaction (6th ed.)",
    terbit: "Pearson",
  ),
  sommerville: (
    nama: "Sommerville, I.",
    tahun: 2016,
    judul: "Software Engineering (10th ed.)",
    terbit: "Pearson Education",
  ),
)

// Helper gambar: path relatif terhadap file laporan ini.
#let gbr(path, caption, lebar: 100%) = figure(
  image(path, width: lebar),
  caption: caption,
)

#let layar(path, caption) = gbr(path, caption, lebar: 34%)

// Tabel panjang dengan teks lebih rapat agar muat dalam satu halaman.
#let tabel-padat(caption, columns, ..sel) = {
  show table: set text(size: 8.4pt)
  show table: set par(leading: 0.55em, justify: false)
  figure(
    table(columns: columns, inset: (x: 4pt, y: 3.2pt), ..sel.pos()),
    caption: caption,
  )
}

// ---------------------- Pengaturan & sampul ----------------------

#show: setup.with(format: (
  font: ("Times New Roman", "New Computer Modern"),
))

#halaman-depan(
  jenis: "Laporan Proyek Akhir",
  matkul: "Analisis dan Desain Perangkat Lunak",
  judul: "PERANCANGAN SISTEM ABSENSI REAL-TIME",
  subjudul: "Berbasis QR Code Dinamis, Validasi Lokasi, dan Foto Langsung",
  logo: image("../docs/other/Unesa.png", width: 3.1cm),
  anggota: (
    (nama: "Muhammad Riski", nim: "25091397078"),
    (nama: "Aby Putra Mahendra", nim: "25091397079"),
    (nama: "Muhammad Amrullah Faiqoh", nim: "25091397094"),
  ),
  dosen: "M Adamu Islam Mashuri, S.Tr.T., M.Tr.Kom.",
  prodi: "Program Studi D4 Manajemen Informatika",
  fakultas: "Fakultas Vokasi",
  universitas: "Universitas Negeri Surabaya",
  tahun: 2026,
)

#show: mulai-isi

#set enum(numbering: "1.")
#set heading(numbering: (..n) => {
  let a = n.pos()
  if a.len() == 1 { "BAB " + numbering("I", a.first()) }
  else if a.len() == 2 { numbering("1.1", ..a) }
  else { numbering("1.1.1", ..a) }
})
#show table: set text(size: 9.5pt)
#show table: set par(justify: false)
#show figure.caption: set text(size: 10pt)
#show figure: set block(above: 0.8em, below: 1em)

// ============================== BAB I ==============================

= PENDAHULUAN

== Latar Belakang

Kehadiran mahasiswa merupakan salah satu komponen penting dalam penyelenggaraan perkuliahan di perguruan tinggi. Data kehadiran menjadi bahan evaluasi keaktifan mahasiswa dan, di banyak program studi, menjadi syarat untuk mengikuti ujian akhir. Karena itu, pencatatan kehadiran harus akurat, mudah dilakukan, dan dapat dipertanggungjawabkan. Perancangan perangkat lunak yang baik menempatkan kebutuhan pengguna dan validasi kebutuhan sebagai dasar sebelum implementasi dibangun #sitasi(pustaka, "pressman", "sommerville").

Pada praktiknya, pencatatan kehadiran di banyak kelas masih dilakukan secara manual, misalnya dengan tanda tangan pada lembar presensi atau pemanggilan nama oleh dosen. Cara ini memiliki beberapa kelemahan. Pertama, rawan terjadi _titip absen_, yaitu mahasiswa yang tidak hadir dicatat hadir oleh temannya. Kedua, proses pencatatan dan pemanggilan nama menyita waktu perkuliahan. Ketiga, rekapitulasi kehadiran harus dihitung dan diinput ulang secara manual oleh dosen sehingga memakan waktu dan berpotensi menimbulkan kesalahan. Keempat, dosen tidak dapat memantau kehadiran mahasiswa secara langsung selama kelas berlangsung. Pada kelas dengan kapasitas besar, kelemahan-kelemahan tersebut makin terasa karena waktu perkuliahan efektif berkurang dan akurasi data presensi sulit dijamin.

Perkembangan teknologi perangkat bergerak membuka peluang untuk mengatasi masalah tersebut. Hampir seluruh mahasiswa memiliki _smartphone_ yang dilengkapi kamera dan sensor lokasi (GPS). Kedua fitur ini dapat dimanfaatkan sebagai alat verifikasi kehadiran melalui API web modern: Geolocation API untuk membaca koordinat perangkat #sitasi(pustaka, "mdn_geo") dan `getUserMedia()` untuk mengakses kamera secara langsung #sitasi(pustaka, "mdn_media"). Dengan menggabungkan *QR Code dinamis* yang terus berganti dan hanya tampil di layar kelas, *validasi lokasi* untuk memastikan mahasiswa berada di area perkuliahan, serta *foto langsung* sebagai bukti kehadiran, praktik titip absen dapat ditekan secara signifikan. QR Code yang berganti secara berkala, misalnya setiap 15 detik, membuat tangkapan layar atau foto QR dari jarak jauh tidak lagi berlaku saat dipakai.

Selain itu, data kehadiran di perguruan tinggi pada akhirnya perlu tercatat di sistem akademik (SIAKAD). Sistem presensi yang terhubung dengan SIAKAD akan mengurangi pekerjaan input ganda dan menjaga konsistensi data. Kebutuhan pertukaran data ini menuntut adanya mekanisme sinkronisasi yang andal: kegagalan pengiriman tidak boleh menghilangkan data presensi yang sudah tercatat, dan setiap hasil sinkronisasi perlu dicatat dalam log agar dapat ditelusuri.

Berdasarkan uraian tersebut, kelompok kami merancang *Sistem Absensi Real-Time* yang memungkinkan dosen membuka sesi absensi dengan QR Code dinamis, mahasiswa melakukan absensi melalui tiga validasi wajib (lokasi GPS, pemindaian QR Code, dan foto langsung), serta dosen memantau kehadiran secara langsung dan menyinkronkan rekapitulasi ke SIAKAD. Sistem ini ditujukan untuk kebutuhan perkuliahan di lingkungan Program Studi D4 Manajemen Informatika dan Fakultas Vokasi.

== Rumusan Masalah

+ Bagaimana merancang sistem absensi yang dapat mencegah praktik titip absen?
+ Bagaimana merancang alur absensi mahasiswa yang memadukan validasi lokasi, QR Code dinamis, dan foto langsung?
+ Bagaimana merancang sarana bagi dosen untuk memantau kehadiran secara _real-time_ dan memperoleh rekapitulasi presensi?
+ Bagaimana merancang pertukaran data presensi antara sistem absensi dan SIAKAD?

== Tujuan

+ Menghasilkan rancangan sistem absensi _real-time_ yang menekan praktik titip absen.
+ Menghasilkan model analisis dan perancangan perangkat lunak berupa Use Case, Activity, Sequence, dan Class Diagram.
+ Menghasilkan rancangan antarmuka pengguna (_user interface_) untuk mahasiswa dan dosen.
+ Menghasilkan prototipe interaktif berbasis web yang dapat mendemokan alur utama sistem absensi.

== Manfaat

- *Bagi mahasiswa:* proses absensi cepat dan riwayat kehadiran dapat dipantau sendiri.
- *Bagi dosen:* pemantauan kehadiran langsung, rekapitulasi otomatis, dan berkurangnya waktu administrasi di kelas.
- *Bagi program studi/fakultas:* data kehadiran lebih akurat dan terintegrasi dengan SIAKAD.
- *Bagi penulis:* latihan menerapkan analisis dan desain perangkat lunak berbasis UML.

// ============================== BAB II ==============================

= ANALISIS KEBUTUHAN

== Identifikasi Pengguna (Aktor)

Sistem memiliki dua aktor pengguna utama dan satu sistem eksternal. Identifikasi aktor menjadi dasar penentuan kebutuhan fungsional dan batas sistem.

#figure(
  table(
    columns: (auto, auto, 1fr),
    table.header([*Aktor*], [*Jenis*], [*Peran dalam sistem*]),
    [Mahasiswa], [Pengguna utama], [Melakukan absensi, melihat riwayat kehadiran pribadi],
    [Dosen], [Pengguna utama], [Membuka sesi absensi, memantau kehadiran, melihat rekapitulasi, menyinkronkan data],
    [SIAKAD], [Sistem eksternal], [Menerima data presensi hasil sinkronisasi],
  ),
  caption: [Identifikasi pengguna (aktor) sistem],
)

== Kebutuhan Fungsional

Kebutuhan fungsional disusun dari alur utama sistem, mulai dari autentikasi, pembukaan sesi oleh dosen, absensi oleh mahasiswa, pemantauan, hingga sinkronisasi ke SIAKAD.

#tabel-padat(
  [Kebutuhan fungsional sistem],
  (auto, 1.75fr, auto, auto),
  table.header([*ID*], [*Kebutuhan*], [*Aktor*], [*Use Case*]),
    [KF-01], [Sistem dapat mengautentikasi pengguna melalui username dan password, lalu mengarahkan ke halaman sesuai peran], [Mahasiswa, Dosen], [Login Aplikasi],
    [KF-02], [Sistem menolak login jika input kosong atau kredensial salah, disertai pesan yang jelas], [Mahasiswa, Dosen], [Login Aplikasi],
    [KF-03], [Dosen dapat membuat sesi absensi dengan menentukan mata kuliah, pertemuan, durasi sesi, dan radius lokasi], [Dosen], [Membuka Sesi Absensi],
    [KF-04], [Sistem mencegah pembukaan sesi ganda pada pertemuan yang sudah memiliki sesi aktif], [Dosen], [Membuka Sesi Absensi],
    [KF-05], [Sistem membuat dan menampilkan QR Code dinamis yang diperbarui secara berkala selama sesi berlangsung], [Dosen], [Membuka Sesi Absensi],
    [KF-06], [Sistem menutup sesi secara otomatis ketika durasi habis dan menyimpan data sesi], [Dosen], [Membuka Sesi Absensi],
    [KF-07], [Sistem memeriksa ketersediaan sesi aktif sebelum mahasiswa melanjutkan absensi], [Mahasiswa], [Melakukan Absensi],
    [KF-08], [Sistem memvalidasi lokasi mahasiswa terhadap radius area kelas yang ditetapkan dosen], [Mahasiswa], [Validasi Lokasi (GPS)],
    [KF-09], [Mahasiswa dapat memindai QR Code dinamis, dan sistem memeriksa keabsahan serta masa berlakunya], [Mahasiswa], [Scan Dynamic QR Code],
    [KF-10], [Mahasiswa dapat mengambil foto langsung, dan sistem memeriksa kelayakan foto (wajah terdeteksi)], [Mahasiswa], [Ambil Live Photo],
    [KF-11], [Sistem menyimpan data absensi (waktu, lokasi, foto, status kehadiran) hanya jika ketiga validasi berhasil], [Mahasiswa], [Melakukan Absensi],
    [KF-12], [Sistem menampilkan pesan kegagalan spesifik pada tiap tahap validasi yang gagal], [Mahasiswa], [Melakukan Absensi],
    [KF-13], [Mahasiswa dapat melihat daftar riwayat kehadiran pribadi, memfilternya berdasarkan mata kuliah atau tanggal, dan melihat detailnya], [Mahasiswa], [Melihat Riwayat Kehadiran],
    [KF-14], [Dosen dapat memantau kehadiran mahasiswa per pertemuan secara real-time (jumlah hadir, belum hadir, persentase, daftar status)], [Dosen], [Memantau Dasbor Kehadiran],
    [KF-15], [Dosen dapat melihat detail absensi seorang mahasiswa (waktu, lokasi, foto)], [Dosen], [Memantau Dasbor Kehadiran],
    [KF-16], [Dosen dapat melihat rekapitulasi presensi per mahasiswa untuk satu mata kuliah dan periode], [Dosen], [Melihat Rekapitulasi Presensi],
    [KF-17], [Dosen dapat memilih untuk menyinkronkan data presensi ke SIAKAD (opsional)], [Dosen], [Sinkronisasi Data Presensi],
    [KF-18], [Sistem memformat data sesuai ketentuan SIAKAD, mengirimkannya, lalu mencatat hasil sinkronisasi ke dalam log], [Sistem, SIAKAD], [Sinkronisasi Data Presensi],
    [KF-19], [Jika sinkronisasi gagal, sistem mencatat kegagalan dan menjadwalkan sinkronisasi ulang], [Sistem, SIAKAD], [Sinkronisasi Data Presensi],
  [KF-20], [Sistem menampilkan status kosong yang informatif jika data riwayat atau data kehadiran belum tersedia], [Mahasiswa, Dosen], [Riwayat dan Dasbor],
)

== Kebutuhan Non-Fungsional

#figure(
  table(
    columns: (auto, auto, 1fr),
    table.header([*ID*], [*Kategori*], [*Kebutuhan*]),
    [KNF-01], [Keamanan], [Verifikasi kehadiran memakai tiga lapis (lokasi, QR dinamis, foto langsung) untuk mencegah titip absen],
    [KNF-02], [Keamanan], [Akses fitur dibatasi sesuai peran (mahasiswa tidak dapat membuka sesi atau melihat rekap kelas); kata sandi disembunyikan dan dapat diperlihatkan atas pilihan pengguna],
    [KNF-03], [Keamanan], [QR Code berubah secara berkala dan memiliki masa berlaku sehingga tidak dapat dibagikan lewat foto],
    [KNF-04], [Kinerja], [Pembaruan jumlah kehadiran pada dasbor dosen ditargetkan muncul dalam waktu ≤ 5 detik setelah mahasiswa berhasil absen],
    [KNF-05], [Kegunaan], [Alur absensi maksimal 3 langkah (Lokasi, QR, Foto) dengan indikator langkah, dan pesan kesalahan yang menjelaskan cara memperbaikinya],
    [KNF-06], [Kegunaan], [Tampilan konsisten, memakai bahasa Indonesia, serta menjaga kontras dan ukuran target sentuh yang memadai],
    [KNF-07], [Kompatibilitas], [Sisi mahasiswa dioptimalkan untuk layar perangkat bergerak, sisi dosen untuk layar desktop agar QR dapat diproyeksikan ke kelas],
    [KNF-08], [Keandalan], [Kegagalan sinkronisasi ke SIAKAD tidak menghilangkan data presensi; data tetap tersimpan dan dijadwalkan ulang],
    [KNF-09], [Integritas data], [Data absensi tersimpan lengkap (waktu, lokasi, foto, status) dan hanya ada satu data absensi per mahasiswa untuk tiap pertemuan],
    [KNF-10], [Privasi], [Foto dan data lokasi mahasiswa hanya digunakan untuk keperluan verifikasi kehadiran dan hanya dapat diakses oleh pihak berwenang (dosen pengampu)],
  ),
  caption: [Kebutuhan non-fungsional sistem],
)

== Kebutuhan Perangkat

#figure(
  table(
    columns: (auto, 1fr),
    table.header([*Pihak*], [*Kebutuhan*]),
    [Mahasiswa], [Smartphone dengan kamera, sensor GPS, dan koneksi internet; izin akses lokasi dan kamera],
    [Dosen], [Komputer atau laptop dengan peramban modern, koneksi internet, serta layar atau proyektor untuk menampilkan QR],
    [Sistem], [Server aplikasi dan basis data, serta antarmuka (API) ke SIAKAD. Pada prototipe interaktif, aplikasi berjalan di peramban dengan data demo pada `localStorage` dan sinkronisasi antarperangkat memakai broker MQTT publik; pengiriman ke SIAKAD masih disimulasikan],
  ),
  caption: [Kebutuhan perangkat],
)

== Batasan dan Asumsi

- Akun mahasiswa dan dosen sudah terdaftar di sistem; pendaftaran akun berada di luar cakupan.
- Mahasiswa hanya dapat absen pada pertemuan yang sesi absensinya sedang dibuka dosen.
- Pemeriksaan foto terbatas pada kelayakan (foto berhasil diambil dan wajah terdeteksi), bukan pencocokan identitas wajah.
- Koneksi dengan SIAKAD diasumsikan tersedia melalui antarmuka pertukaran data yang disediakan pihak akademik.
- Prototipe interaktif belum terhubung ke basis data server maupun API SIAKAD sungguhan; seluruh data demo disimpan di peramban dan disinkronkan antarperangkat melalui broker MQTT publik.

// ============================== BAB III ==============================

= PERANCANGAN SISTEM (UML)

Model perancangan disusun mengikuti notasi Unified Modeling Language (UML) #sitasi(pustaka, "omg", "booch"). Use case diagram menjelaskan batas dan fungsi sistem, activity diagram menjelaskan alur kerja, sequence diagram menjelaskan interaksi antarobjek menurut waktu, dan class diagram menjelaskan struktur data serta logika proses.

== Use Case Diagram

#gbr("../docs/diagrams/plantuml/usecase.svg", [Use Case Diagram Sistem Absensi Real-Time], lebar: 95%)

Use case diagram menggambarkan interaksi antara aktor dan fungsi sistem. Terdapat tiga aktor, yaitu Mahasiswa, Dosen, dan Sistem Akademik (SIAKAD) sebagai sistem eksternal. Use case *Sinkronisasi Data Presensi* memperluas (_extend_) use case *Melihat Rekapitulasi Presensi*, sehingga sinkronisasi merupakan langkah opsional yang dijalankan dari halaman rekapitulasi. Ketiga use case turunan pada *Melakukan Absensi* dihubungkan dengan relasi `«include»` karena selalu dijalankan sebagai bagian dari proses absensi.

#figure(
  table(
    columns: (auto, auto, auto, 1fr),
    table.header([*No*], [*Use Case*], [*Aktor*], [*Deskripsi singkat*]),
    [1], [Login Aplikasi], [Mahasiswa, Dosen], [Autentikasi pengguna dan pengarahan ke beranda sesuai peran],
    [2], [Melakukan Absensi], [Mahasiswa], [Absensi dengan tiga proses wajib (`«include»`): Validasi Lokasi (GPS), Scan Dynamic QR Code, Ambil Live Photo],
    [3], [Melihat Riwayat Kehadiran], [Mahasiswa], [Melihat dan memfilter riwayat kehadiran pribadi],
    [4], [Membuka Sesi Absensi (Generate Dynamic QR)], [Dosen], [Membuat sesi dan QR Code dinamis],
    [5], [Memantau Dasbor Kehadiran], [Dosen], [Memantau kehadiran real-time per pertemuan],
    [6], [Melihat Rekapitulasi Presensi], [Dosen], [Melihat rekap kehadiran per mahasiswa; dapat diperluas (`«extend»`) ke sinkronisasi],
    [7], [Sinkronisasi Data Presensi], [Dosen, SIAKAD], [Pengiriman data presensi ke SIAKAD],
  ),
  caption: [Daftar use case sistem],
)

== Activity Diagram

Activity diagram menggambarkan alur aktivitas beserta percabangan keputusan dan pembagian tanggung jawab antar pelaku (_swimlane_).

=== Login Aplikasi

#gbr("../docs/diagrams/activity-login.jpeg", [Activity Diagram Login Aplikasi], lebar: 78%)

Pengguna membuka aplikasi, mengisi username dan password, lalu menekan tombol Login. Sistem memeriksa kelengkapan input; jika kosong, sistem menampilkan "Data wajib diisi" dan alur berhenti. Jika lengkap, sistem memeriksa kredensial pada basis data; jika salah, ditampilkan "Username atau password salah" dan alur berhenti. Jika benar, sistem membuat sesi login, mengarahkan pengguna sesuai peran (admin, dosen, atau mahasiswa), dan pengguna masuk ke beranda aplikasi.

=== Membuka Sesi Absensi

#gbr("../docs/diagrams/activity-buka-sesi.jpeg", [Activity Diagram Membuka Sesi Absensi], lebar: 78%)

Dosen membuka menu Sesi Absensi, memilih mata kuliah dan pertemuan, menentukan durasi sesi dan radius lokasi, lalu menekan Buka Sesi. Sistem memeriksa jadwal dan sesi yang sedang aktif. Jika sesi sudah aktif, sistem menampilkan "Sesi absensi sudah dibuka" dan alur berhenti pada _flow final_. Jika belum, sistem membuat sesi baru, menghasilkan Dynamic QR Code, dan menampilkannya di layar dosen. Dosen menampilkan QR kepada mahasiswa. Selanjutnya terjadi perulangan: sistem memperbarui QR secara berkala selama sesi masih berlangsung. Setelah sesi berakhir, sistem menutup sesi secara otomatis dan menyimpan data sesi.

=== Melakukan Absensi

#gbr("../docs/diagrams/activity-absensi.jpeg", [Activity Diagram Melakukan Absensi], lebar: 78%)

Mahasiswa membuka menu Absensi, lalu sistem memeriksa sesi absensi aktif; jika belum dibuka, tampil "Sesi belum dibuka". Mahasiswa memberi izin lokasi dan kamera. Proses `«include»` *Validasi Lokasi (GPS)* mengambil koordinat dan memeriksa apakah berada dalam radius kelas; jika tidak, tampil "Lokasi di luar area". Proses `«include»` *Scan Dynamic QR Code* memeriksa QR valid dan belum kedaluwarsa; jika tidak, tampil "QR Code tidak valid". Proses `«include»` *Ambil Live Photo* diikuti pemeriksaan foto (wajah terdeteksi); jika tidak valid, tampil "Foto tidak valid". Jika seluruh validasi berhasil, sistem menyimpan data absensi (waktu, lokasi, foto, status), menampilkan "Absensi berhasil", dan mahasiswa menerima konfirmasi.

=== Melihat Riwayat Kehadiran

#gbr("../docs/diagrams/activity-riwayat.jpeg", [Activity Diagram Melihat Riwayat Kehadiran], lebar: 78%)

Mahasiswa membuka menu Riwayat Kehadiran. Sistem memverifikasi sesi login dan mengambil data kehadiran. Jika data tidak tersedia, tampil pesan "Belum ada riwayat kehadiran". Jika tersedia, sistem menampilkan daftar riwayat. Mahasiswa dapat memfilter berdasarkan mata kuliah atau tanggal (opsional), lalu melihat detail kehadiran yang mencakup tanggal, status, lokasi, dan foto.

=== Memantau Dasbor Kehadiran

#gbr("../docs/diagrams/activity-dasbor.jpeg", [Activity Diagram Memantau Dasbor Kehadiran], lebar: 78%)

Dosen membuka menu Dasbor Kehadiran dan memilih mata kuliah serta pertemuan. Sistem mengambil data kehadiran real-time. Jika data tidak tersedia, tampil "Belum ada data kehadiran". Jika tersedia, sistem menampilkan dasbor (jumlah hadir, belum hadir, persentase) dan daftar mahasiswa beserta status. Dosen dapat memilih seorang mahasiswa untuk melihat detail absensi (waktu, lokasi, foto).

=== Melihat Rekapitulasi Presensi

#gbr("../docs/diagrams/activity-rekap.jpeg", [Activity Diagram Melihat Rekapitulasi Presensi dengan perluasan Sinkronisasi Data Presensi], lebar: 78%)

Dosen membuka menu Rekapitulasi Presensi dan memilih mata kuliah serta periode. Sistem mengambil data presensi, menghitung rekap kehadiran per mahasiswa, dan menampilkannya. Pada keputusan "Sinkronisasi ke SIAKAD?", jika ya maka alur masuk ke proses `«extend»` Sinkronisasi Data Presensi (mengirim data rekap ke SIAKAD lalu menampilkan status sinkronisasi); jika tidak, alur langsung menuju simpul penggabung. Dosen kemudian melihat hasil rekapitulasi.

=== Sinkronisasi Data Presensi

#gbr("../docs/diagrams/plantuml/activity-sinkronisasi.svg", [Activity Diagram Sinkronisasi Data Presensi], lebar: 68%)

Sistem Absensi menerima permintaan sinkronisasi, mengambil data presensi yang belum tersinkron, menyusunnya sesuai format SIAKAD, lalu mengirimkannya. SIAKAD menerima dan memvalidasi data. Jika valid, SIAKAD menyimpan data dan mengirim respons berhasil; Sistem Absensi menandai data sebagai tersinkron dan mencatat log. Jika tidak valid, SIAKAD mengirim respons gagal; Sistem Absensi mencatat kegagalan pada log dan menjadwalkan sinkronisasi ulang.

== Sequence Diagram

Sequence diagram menggambarkan urutan pesan antar objek berdasarkan waktu. Partisipan yang digunakan adalah Aktor, *Aplikasi* (antarmuka), *Controller* (logika proses), dan *Database*. Blok `alt` menyatakan percabangan, `opt` menyatakan langkah opsional, `loop` menyatakan perulangan, dan `ref` menyatakan rujukan ke sequence diagram lain.

=== Login Aplikasi

#gbr("../docs/diagrams/sequence-login.jpeg", [Sequence Diagram Login Aplikasi])

Pengguna mengisi username dan password lalu menekan Login. Aplikasi memeriksa kelengkapan input (jika kosong tampil "Data wajib diisi"). Jika lengkap, Aplikasi memanggil `login()` pada AuthController, yang mencari akun di Database. Jika kredensial salah, tampil "Username atau password salah". Jika benar, AuthController membuat sesi login dan mengarahkan sesuai peran, lalu Aplikasi menampilkan beranda.

=== Membuka Sesi Absensi

#gbr("../docs/diagrams/sequence-buka-sesi.jpeg", [Sequence Diagram Membuka Sesi Absensi])

Dosen memilih mata kuliah dan pertemuan, mengatur durasi dan radius, lalu menekan Buka Sesi. Aplikasi memanggil `bukaSesi()` pada SesiController, yang memeriksa sesi aktif di Database. Jika sudah aktif, tampil "Sesi absensi sudah dibuka". Jika belum, sesi baru disimpan, Dynamic QR dihasilkan, dan QR ditampilkan. Dalam blok `loop`, QR diperbarui berkala (`perbaruiQR()`). Saat durasi habis, sesi ditutup otomatis (`tutupSesi()`) dan data sesi disimpan.

=== Melakukan Absensi

#gbr("../docs/diagrams/sequence-absensi.jpeg", [Sequence Diagram Melakukan Absensi])

Mahasiswa membuka menu Absensi dan sistem memeriksa sesi aktif. Setelah izin lokasi dan kamera diberikan, `validasiLokasi()` dijalankan; di luar radius tampil "Lokasi di luar area". Mahasiswa memindai QR dan `validasiQR()` dijalankan; tidak valid atau kedaluwarsa tampil "QR Code tidak valid". Mahasiswa mengambil live photo dan `validasiFoto()` dijalankan; wajah tidak terdeteksi tampil "Foto tidak valid". Jika ketiganya lolos, `simpanAbsensi()` menyimpan waktu, lokasi, foto, dan status ke Database, lalu tampil "Absensi berhasil".

=== Melihat Riwayat Kehadiran

#gbr("../docs/diagrams/sequence-riwayat.jpeg", [Sequence Diagram Melihat Riwayat Kehadiran])

Mahasiswa membuka menu Riwayat; Aplikasi memanggil `getRiwayat()` tanpa filter. Jika data kosong tampil "Belum ada riwayat kehadiran", jika ada daftar ditampilkan. Pada blok `opt`, mahasiswa dapat memilih filter (mata kuliah/tanggal) sehingga data diambil ulang sesuai filter. Mahasiswa dapat melihat detail kehadiran (tanggal, status, lokasi, foto).

=== Memantau Dasbor Kehadiran

#gbr("../docs/diagrams/sequence-dasbor.jpeg", [Sequence Diagram Memantau Dasbor Kehadiran])

Dosen membuka Dasbor dan memilih mata kuliah serta pertemuan; Aplikasi memanggil `getDasbor()` yang mengambil data kehadiran dari Database. Jika kosong tampil "Belum ada data kehadiran"; jika ada tampil jumlah hadir, belum hadir, persentase, dan daftar mahasiswa. Pada blok `opt`, dosen dapat memilih mahasiswa sehingga `getDetail()` menampilkan waktu, lokasi, dan foto absensinya.

=== Melihat Rekapitulasi Presensi

#gbr("../docs/diagrams/sequence-rekap.jpeg", [Sequence Diagram Melihat Rekapitulasi Presensi])

Dosen memilih mata kuliah dan periode; Aplikasi memanggil `getRekap()` pada RekapController, yang mengambil data presensi dan menghitung rekap per mahasiswa, lalu rekap ditampilkan. Pada blok `opt` (mewakili `«extend»`), jika dosen menekan Sinkronisasi, Aplikasi memanggil SinkronisasiService dan detail prosesnya dirujuk melalui `ref` ke Sequence Diagram Sinkronisasi Data Presensi. Status sinkronisasi dikembalikan dan ditampilkan.

=== Sinkronisasi Data Presensi

#gbr("../docs/diagrams/sequence-sinkronisasi.jpeg", [Sequence Diagram Sinkronisasi Data Presensi])

SinkronisasiService mengambil data presensi yang belum tersinkron dari Database, memformatnya sesuai ketentuan SIAKAD, lalu mengirimkannya melalui `terimaData()`. SIAKAD memvalidasi data. Jika valid, SIAKAD menyimpan dan membalas berhasil; sistem menandai data tersinkron dan mencatat log. Jika tidak valid, SIAKAD membalas gagal; sistem mencatat kegagalan dan menjadwalkan sinkronisasi ulang (`jadwalkanUlang()`).

== Class Diagram

Class diagram dibagi dua agar terbaca jelas: diagram domain (data inti) dan diagram controller dan layanan (logika proses).

=== Class Diagram Domain

#gbr("../docs/diagrams/plantuml/class-domain.svg", [Class Diagram Domain], lebar: 92%)

#figure(
  table(
    columns: (auto, auto, 1fr),
    table.header([*No*], [*Class*], [*Penjelasan*]),
    [1], [Pengguna (abstract)], [Atribut umum (id, username, password, nama) serta method `login()` dan `logout()`. Bersifat abstrak karena yang dipakai adalah turunannya],
    [2], [Mahasiswa, Dosen], [Mewarisi Pengguna (generalisasi). Mahasiswa memiliki `nim`, Dosen memiliki `nidn`],
    [3], [MataKuliah], [Dosen mengampu mata kuliah (1 ke banyak); mahasiswa mengambil mata kuliah (banyak ke banyak)],
    [4], [Pertemuan], [Satu mata kuliah memiliki banyak pertemuan (komposisi)],
    [5], [SesiAbsensi], [Satu pertemuan memiliki paling banyak satu sesi (0..1); menyimpan durasi, radius lokasi, status; method `buka()`, `tutup()`, `isAktif()`],
    [6], [QRCode], [Satu sesi menghasilkan banyak QR Code (komposisi) karena diperbarui berkala; memiliki token, waktu kedaluwarsa, dan `isValid()`],
    [7], [Absensi], [Satu sesi menampung banyak absensi (agregasi); setiap absensi dilakukan satu mahasiswa dan menyimpan waktu, koordinat, path foto, dan status],
  ),
  caption: [Penjelasan class diagram domain],
)

=== Class Diagram Controller dan Layanan

#gbr("../docs/diagrams/plantuml/class-controller.svg", [Class Diagram Controller dan Layanan], lebar: 88%)

#figure(
  table(
    columns: (auto, auto, 1fr),
    table.header([*No*], [*Class*], [*Penjelasan*]),
    [1], [AuthController], [`login()`, `buatSesiLogin()`, `arahkanSesuaiPeran()`; memeriksa akun Pengguna],
    [2], [SesiController], [`cekSesiAktif()`, `bukaSesi()`, `perbaruiQR()`, `tutupSesi()`; bekerja pada SesiAbsensi dan QRCode],
    [3], [AbsensiController], [Tiga validasi (`validasiLokasi()`, `validasiQR()`, `validasiFoto()`) yang sesuai tiga `«include»` pada use case, serta `simpanAbsensi()`, `getRiwayat()`, `getDasbor()`, `getDetail()`],
    [4], [RekapController, RekapPresensi], [RekapController memanggil `getRekap()`; RekapPresensi menyimpan jumlah hadir, belum hadir, persentase, dihitung dengan `hitung()`],
    [5], [SinkronisasiService], [Ambil data belum tersinkron, format sesuai SIAKAD, kirim, catat log, dan jadwalkan ulang bila gagal; dipanggil RekapController (sesuai `«extend»`)],
    [6], [LogSinkronisasi, SIAKAD], [LogSinkronisasi mencatat waktu, status, keterangan; SIAKAD bertanda `<<external>>` karena sistem luar dengan method `terimaData()`],
  ),
  caption: [Penjelasan class diagram controller dan layanan],
)

// ============================== BAB IV ==============================

= RANCANGAN ANTARMUKA PENGGUNA

== Pedoman Desain

Antarmuka dirancang konsisten untuk dua platform: *mobile* (mahasiswa, 390 x 844 px) dan *desktop* (dosen, 1440 x 1024 px). Pedoman utama mengikuti prinsip konsistensi, keterlihatan status sistem, dan pencegahan kesalahan pengguna #sitasi(pustaka, "shneiderman").

#figure(
  table(
    columns: (auto, 1fr),
    table.header([*Elemen*], [*Ketentuan*]),
    [Font], [Inter],
    [Warna utama], [Biru `#2D4FD0` (aksi utama), latar `#F1F3F6`, kartu putih],
    [Warna status], [Hadir hijau, Terlambat oranye, Belum Hadir abu-abu, kesalahan merah],
    [Bentuk], [Kartu radius 16, tombol dan input radius 12],
    [Aksesibilitas], [Target sentuh ≥ 44 px, kontras teks ≥ 4,5:1],
    [Alur absensi], [Stepper 3 langkah (Lokasi, QR, Foto)],
  ),
  caption: [Pedoman desain antarmuka],
)

#gbr("../docs/diagrams/design-system.png", [Design System Sistem Absensi Real-Time], lebar: 100%)

== Antarmuka Mahasiswa (Mobile)

=== M-01 Login

#layar("../docs/other/UI/M01 - Login.png", [Layar M-01 Login Mahasiswa])

Pintu masuk aplikasi dengan input username dan password (ada ikon mata untuk menampilkan sandi) serta tombol "Masuk". Tersedia dua pesan kesalahan: "Data wajib diisi" dan "Username atau password salah". Mewakili use case Login Aplikasi.

=== M-02 Beranda

#layar("../docs/other/UI/M02 - Beranda Mahasiswa.png", [Layar M-02 Beranda Mahasiswa])

Menampilkan kelas hari ini beserta status sesi, tombol "Absen Sekarang" (aktif hanya jika sesi dibuka dosen), ringkasan kehadiran (Hadir, Terlambat, Persentase), dan riwayat terakhir.

=== M-03 Absensi: Cek Sesi dan Izin (Langkah 1)

#layar("../docs/other/UI/M03 - Absensi Cek Sesi dan Izin.png", [Layar M-03A Cek Sesi dan Izin Sudah Diberikan])

#layar("../docs/other/UI/M03 - Absensi Cek Sesi dan Izin - Izin belum diberikan.png", [Layar M-03B Izin Belum Diberikan])

*M-03A:* izin lokasi dan kamera sudah diberikan, sistem memvalidasi posisi mahasiswa terhadap area kelas; setelah lokasi valid, tombol "Lanjut Scan QR" aktif. *M-03B:* izin belum diberikan sehingga validasi belum dapat dilakukan dan tombol tetap nonaktif. Mewakili `«include»` Validasi Lokasi (GPS).

=== M-04 Scan QR (Langkah 2)

#layar("../docs/other/UI/M04 - Absensi Scan QR.png", [Layar M-04 Scan QR])

Mahasiswa mengarahkan kamera ke QR Code yang ditampilkan dosen, dengan opsi "Nyalakan lampu" dan "Batal". QR berubah berkala sehingga tidak dapat dibagikan lewat foto. Mewakili `«include»` Scan Dynamic QR Code.

=== M-05 Live Photo (Langkah 3)

#layar("../docs/other/UI/M05 - Absensi Live Photo.png", [Layar M-05A Ambil Foto])

#layar("../docs/other/UI/M05 - Absensi Live Photo - Hasil foto.png", [Layar M-05B Kirim Foto])

#layar("../docs/other/UI/M05 - Absensi Live Photo - Memeriksa foto.png", [Layar M-05C Periksa Foto])

*M-05A:* pratinjau kamera depan dengan panduan oval wajah. *M-05B:* hasil foto ditinjau, mahasiswa memilih "Ulangi" atau "Kirim Absensi". *M-05C:* status "Memeriksa foto..." saat sistem memverifikasi wajah. Mewakili `«include»` Ambil Live Photo.

=== M-06 Status Absensi

#layar("../docs/other/UI/M06 - Absensi Berhasil.png", [Layar M-06 Absensi Berhasil])

#layar("../docs/other/UI/M07a - Absensi Gagal.png", [Layar M-06A Sesi Belum Dibuka])

#layar("../docs/other/UI/M07b - Absensi Gagal.png", [Layar M-06B Lokasi di Luar Area])

#layar("../docs/other/UI/M07c - Absensi Gagal.png", [Layar M-06C QR Code Tidak Valid])

#layar("../docs/other/UI/M07d - Absensi Gagal.png", [Layar M-06D Foto Tidak Valid])

*Berhasil:* konfirmasi berisi mata kuliah, pertemuan, waktu absen, lokasi, foto bukti, dan status Hadir. *Kegagalan* ditampilkan spesifik per tahap: sesi belum dibuka (M-06A), lokasi di luar area (M-06B, tombol "Coba Lagi"), QR tidak valid (M-06C, tombol "Scan Ulang"), foto tidak valid (M-06D, tombol "Ambil Ulang"). Keempatnya sesuai simbol _flow final_ pada Activity Diagram Melakukan Absensi.

=== M-07 Riwayat Kehadiran

#layar("../docs/other/UI/M08 - Riwayat Kehadiran - Loading.png", [Layar M-07 Loading])

#layar("../docs/other/UI/M08 - Riwayat Kehadiran.png", [Layar M-07A Daftar Riwayat])

#layar("../docs/other/UI/M08 - Riwayat Kehadiran - Kosong.png", [Layar M-07B Riwayat Kosong])

#layar("../docs/other/UI/M08 - Riwayat Kehadiran - Filter aktif.png", [Layar M-07C Filter Aktif])

Menampilkan daftar kehadiran (mata kuliah, pertemuan, tanggal, badge status) dengan filter Semua, Mata Kuliah, dan Tanggal. Tersedia kondisi _loading_ (skeleton), kosong ("Belum ada riwayat kehadiran"), dan filter aktif dengan tombol "Hapus filter". Mewakili use case Melihat Riwayat Kehadiran.

=== M-08 Detail Kehadiran

#layar("../docs/other/UI/M09 - Detail Kehadiran.png", [Layar M-08 Detail Kehadiran])

Rincian satu kehadiran: status, mata kuliah, tanggal, pertemuan, waktu absen, peta lokasi saat absen, dan foto bukti.

== Antarmuka Dosen (Desktop)

=== D-01 Login

#gbr("../docs/other/UI/D01-Login.png", [Layar D-01 Login Dosen], lebar: 100%)

Halaman masuk dosen dengan panel keunggulan sistem (QR Code dinamis, validasi lokasi GPS, live photo) dan form username serta password.

=== D-02 Beranda

#gbr("../docs/other/UI/D02-Beranda.png", [Layar D-02 Beranda Dosen], lebar: 100%)

Ringkasan harian: banner "Mulai sesi absensi", statistik kehadiran, dan jadwal mengajar hari ini dengan tombol aksi tiap mata kuliah. Menu samping berisi Beranda, Sesi Absensi, Dasbor, dan Rekapitulasi.

=== D-03 Buka Sesi

#gbr("../docs/other/UI/D03-Buka-Sesi.png", [Layar D-03 Buka Sesi], lebar: 100%)

Formulir mengatur sesi absensi: mata kuliah, pertemuan, durasi, dan radius lokasi. Radius ini menjadi area kelas pada validasi GPS mahasiswa. Mewakili use case Membuka Sesi Absensi.

=== D-04 Sesi Aktif

#gbr("../docs/other/UI/D04-Sesi-Aktif.png", [Layar D-04 Sesi Aktif], lebar: 100%)

Tampilan untuk layar kelas berisi QR Code dinamis dengan hitung mundur pembaruan, sisa waktu sesi, dan jumlah hadir real-time. Dosen dapat membuka dasbor atau menutup sesi.

=== D-05 Dasbor Kehadiran

#gbr("../docs/other/UI/D05-Dasbor-Kehadiran.png", [Layar D-05 Dasbor Kehadiran], lebar: 100%)

Pantauan kehadiran real-time per pertemuan dengan filter, pencarian nama atau NIM, dan ringkasan Hadir, Belum Hadir, serta persentase. Tabel mahasiswa menampilkan status Hadir, Terlambat, atau Belum Hadir. Mewakili use case Memantau Dasbor Kehadiran.

=== D-06 Detail Mahasiswa

#gbr("../docs/other/UI/D06-Detail-Mahasiswa.png", [Layar D-06 Detail Mahasiswa], lebar: 100%)

Panel samping yang terbuka lewat tombol "Detail", berisi status, waktu absen, lokasi pada peta, dan foto bukti mahasiswa tanpa meninggalkan dasbor.

=== D-07 Rekapitulasi Presensi

#gbr("../docs/other/UI/D07-Rekapitulasi.png", [Layar D-07 Rekapitulasi Presensi], lebar: 100%)

Matriks kehadiran semua mahasiswa untuk pertemuan P1 sampai P16 dengan penanda warna, total, dan persentase. Tersedia tombol "Ekspor" dan "Sinkronisasi ke SIAKAD". Mewakili use case Melihat Rekapitulasi Presensi.

=== D-08 Dialog Sinkronisasi

#gbr("../docs/diagrams/d08-konfirmasi.png", [Layar D-08A Konfirmasi Sinkronisasi], lebar: 100%)

#gbr("../docs/diagrams/d08-berhasil.png", [Layar D-08B Sinkronisasi Berhasil], lebar: 100%)

#gbr("../docs/diagrams/d08-gagal.png", [Layar D-08C Sinkronisasi Gagal], lebar: 100%)

*D-08A:* dialog konfirmasi "Sinkronkan ke SIAKAD?" yang menyebut jumlah data presensi; dosen memilih "Batal" atau "Sinkronkan". *D-08B:* hasil berhasil, data tersinkron dan tercatat pada log. *D-08C:* hasil gagal ("Sinkronisasi gagal, akan dijadwalkan ulang"), kegagalan dicatat dan sinkronisasi dijadwalkan ulang. Mewakili `«extend»` Sinkronisasi Data Presensi. Tangkapan layar D-08A sampai D-08C diambil langsung dari prototipe interaktif yang dijelaskan pada Subbab 4.4.

== Prototipe Interaktif

=== Tautan dan Akun Demo

Prototipe interaktif diimplementasikan sebagai aplikasi web statis dan telah dipublikasikan secara daring:

- *Aplikasi demo:* #link("https://sub-danzzilo.github.io/absensi-realtime-ui-interaktif/")
- *Repositori sumber:* #link("https://github.com/Sub-Danzzilo/absensi-realtime-ui-interaktif")
- *Akun dosen:* username `budi`, password `dosen123`
- *Akun mahasiswa:* NIM `25091397078`, password `mahasiswa123`

Aplikasi dapat dijalankan secara lokal dengan perintah `npm install` lalu `npm run dev` pada folder proyek, atau langsung melalui tautan demo di atas.

=== Fitur yang Diimplementasikan

Prototipe dibangun dengan React, TypeScript, Vite, Tailwind CSS, React Router, dan Zustand. Seluruh layar mahasiswa (M-01 sampai M-08) dan layar dosen (D-01 sampai D-08) tersedia dan saling terhubung. Perangkat asli digunakan untuk GPS (Geolocation API), kamera dan pindai QR (`getUserMedia()`), serta foto langsung dengan kompresi gambar sebelum disimpan. QR Code sesi diperbarui setiap 15 detik dan sesi ditutup otomatis saat waktu habis. Data demo disimpan di `localStorage` peramban, sedangkan login disimpan di `sessionStorage` per tab agar sesi dosen dan mahasiswa dapat dibuka bersamaan di satu perangkat.

=== Mode Dev dan Simulasi Kegagalan

Untuk mendemokan varian kegagalan tanpa mengubah perangkat atau URL, panel dev dapat dinyalakan lewat tombol *Mode Dev (simulasi kegagalan)* di halaman awal. Saat aktif, tombol panel dev muncul di kanan bawah setiap halaman dan menyediakan sakelar simulasi: posisi di luar radius, izin lokasi, izin kamera, foto valid, QR kedaluwarsa, serta sinkronisasi gagal. Mode dev tetap dapat diaktifkan lewat URL `?dev=1` untuk kompatibilitas, tetapi tombol menjadi cara utama yang lebih praktis. Pengaturan mode dev hanya berlaku pada tab tersebut.

=== Sinkronisasi Lintas Perangkat

Untuk mendemokan alur dosen dan mahasiswa secara bersamaan pada dua perangkat, prototipe memakai broker MQTT publik (`wss://broker.emqx.io:8084/mqtt`) dengan topik retained untuk data sesi dan absensi #sitasi(pustaka, "mqtt"). Dosen membuka sesi di laptop, lalu mahasiswa memindai QR dan mengirim absensi dari ponsel; data absensi langsung tampil di dasbor dan rekapitulasi dosen. Nama ruang demo dapat diatur lewat parameter `?room=` (bawaan `demo`), dan alamat broker dapat diganti lewat variabel lingkungan `VITE_MQTT_URL`.

=== Keterbatasan Prototipe

Prototipe berfungsi sebagai bukti konsep antarmuka dan alur interaksi. Beberapa hal masih disimulasikan: basis data masih berupa penyimpanan peramban, autentikasi belum memakai server, dan pengiriman ke SIAKAD belum terhubung ke API sungguhan (D-08B dan D-08C disimulasikan). Pada penggunaan nyata, data perlu dipindahkan ke backend dengan basis data terpusat dan integrasi SIAKAD resmi.

// ============================== BAB V ==============================

= PENUTUP

== Kesimpulan

Berdasarkan analisis, perancangan, dan pembuatan prototipe, dapat disimpulkan hal-hal berikut:

+ Sistem absensi real-time berhasil dirancang dengan tiga lapis verifikasi, yaitu validasi lokasi berbasis GPS dan radius kelas, pemindaian QR Code dinamis yang diperbarui setiap 15 detik, serta foto langsung; ketiganya harus lolos sebelum data absensi disimpan.
+ Model analisis dan perancangan disajikan dalam 1 use case diagram (7 use case), 7 activity diagram, 7 sequence diagram, dan 2 class diagram (domain serta controller dan layanan) yang saling konsisten.
+ Rancangan antarmuka mencakup 8 layar mahasiswa (M-01 sampai M-08) beserta varian kondisi kosong, pemuatan, izin, dan kegagalan, serta 8 layar dosen (D-01 sampai D-08) termasuk dialog sinkronisasi, dengan pedoman desain dan design system yang konsisten.
+ Prototipe interaktif berbasis web telah dibuat dan dipublikasikan, mendukung perangkat asli (GPS dan kamera), sinkronisasi lintas perangkat, serta simulasi kegagalan melalui tombol Mode Dev tanpa perlu mengubah URL.

== Saran

Untuk pengembangan selanjutnya disarankan beberapa hal berikut:

+ Menambahkan pencocokan wajah untuk memastikan identitas mahasiswa yang mengirim foto, bukan sekadar deteksi wajah.
+ Memindahkan data dari penyimpanan peramban ke backend dengan basis data terpusat dan autentikasi server, serta menambahkan notifikasi pembukaan sesi.
+ Mengintegrasikan prototipe dengan API SIAKAD sungguhan sesuai skema pertukaran data yang disediakan pihak akademik.
+ Menguji aplikasi pada kelas besar dengan jumlah peserta dan perangkat yang beragam, termasuk pengujian beban saat pembaruan QR dan absensi terjadi serentak.

// ========================= DAFTAR PUSTAKA =========================

#daftar-pustaka(pustaka)

// ============================ LAMPIRAN ============================

#lampiran("Panduan Menjalankan dan Mendemokan Aplikasi")[
  #set par(justify: false)

  *A. Menjalankan secara lokal*

  + Pasang dependensi: `npm install`.
  + Jalankan server pengembangan: `npm run dev`, lalu buka alamat yang ditampilkan (bawaan `http://localhost:5173`).
  + Untuk membangun berkas statis: `npm run build`; hasil berada di folder `dist`.

  *B. Mendemokan alur utama (satu perangkat)*

  + Buka aplikasi, lalu masuk sebagai dosen (`budi` / `dosen123`).
  + Pilih menu *Sesi Absensi*, pilih mata kuliah dan pertemuan, tentukan durasi dan radius, lalu buka sesi. QR dinamis tampil di layar D-04.
  + Buka tab baru pada peramban yang sama, lalu masuk sebagai mahasiswa (`25091397078` / `mahasiswa123`). Karena login disimpan per tab, sesi dosen dan mahasiswa tidak saling menimpa.
  + Jalankan alur M-03 sampai M-05. Bila ingin mencoba tanpa kamera/GPS, aktifkan *Mode Dev (simulasi kegagalan)* di halaman awal lalu gunakan sakelar simulasi pada panel dev. Varian kegagalan dapat dipicu lewat sakelar *Posisi di luar radius*, *QR kedaluwarsa*, *Foto valid*, *Izin lokasi*, *Izin kamera*, dan *Sinkronisasi gagal*.
  + Kembali ke tab dosen untuk melihat absensi masuk pada *Dasbor* dan *Rekapitulasi*, lalu coba *Sinkronisasi ke SIAKAD*.

  *C. Mendemokan lintas perangkat (laptop dan ponsel)*

  + Pastikan kedua perangkat terhubung ke internet dan membuka alamat demo yang sama (serta `?room=` yang sama bila memakai ruang khusus).
  + Buka sesi dari laptop dosen, lalu pindai QR dari ponsel mahasiswa dan selesaikan absensi.
  + Absensi dari ponsel akan tampil di dasbor laptop melalui sinkronisasi MQTT. Panel dev menampilkan status koneksi cloud.

  *D. Menyusun ulang laporan*

  + Pastikan paket lokal Typst `@local/laporan-unesa:0.3.0` terpasang.
  + Jalankan `typst compile laporan/laporan.typ laporan/LAPORAN_ADPL_KELOMPOK_4.pdf` dari akar proyek.
  + Diagram PlantUML dapat dirender ulang dengan `java -jar plantuml.jar -tsvg docs/diagrams/plantuml/*.puml`.
]

#lampiran("Struktur Folder Proyek")[
  ```text
  absensi-realtime-ui-interaktif/
  ├── src/
  │   ├── components/        komponen UI, layout, dan panel dev
  │   ├── pages/
  │   │   ├── mobile/        layar mahasiswa M-01 s.d. M-08
  │   │   └── dosen/         layar dosen D-01 s.d. D-08
  │   ├── services/          layanan sesi dan absensi
  │   └── lib/               penyimpanan, cloud MQTT, GPS, mode dev
  ├── docs/
  │   ├── diagrams/          diagram UML (PlantUML) dan aset gambar
  │   │   └── plantuml/      sumber .puml dan hasil .svg
  │   └── other/UI/          rancangan antarmuka M-01 s.d. M-08, D-01 s.d. D-07
  ├── laporan/
  │   ├── laporan.typ        sumber laporan Typst
  │   └── LAPORAN_ADPL_KELOMPOK_4.pdf
  ├── .github/workflows/     alur deploy GitHub Pages
  └── README.md
  ```
]
