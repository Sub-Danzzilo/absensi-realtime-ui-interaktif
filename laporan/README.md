# Laporan Proyek Akhir ADPL — Kelompok 4

Sumber laporan Typst untuk proyek **Sistem Absensi Real-Time**.

## Build

Prasyarat: Typst 0.15+ dan paket lokal `laporan-unesa` versi `0.4.0`
(`@local/laporan-unesa:0.4.0`).

## Perubahan 0.4.0

- Logo sampul diskalakan ke `logo-width` (bawaan 4,8 cm).
- Judul sampul tidak dijustify dan tanda hubung tidak memotong kata (mis. `REAL-TIME`).
- Paragraf isi menjorok ke dalam (`indent`, bawaan 1,27 cm); daftar, tabel, gambar, caption, outline, kode, lampiran, dan daftar pustaka tidak menjorok.

```bash
typst compile --root . laporan/laporan.typ laporan/LAPORAN_ADPL_KELOMPOK_4.pdf
```

Jalankan dari akar proyek karena gambar dirujuk relatif terhadap `laporan/laporan.typ`
(`../docs/...`).

## Isi folder

- `laporan.typ` — sumber laporan (BAB I–V, DAFTAR PUSTAKA, LAMPIRAN A–B).
- `LAPORAN_ADPL_KELOMPOK_4.pdf` — hasil kompilasi.

## Aset

- Diagram UML: `docs/diagrams/` (sumber PlantUML di `docs/diagrams/plantuml/`).
- Tangkapan layar UI: `docs/other/UI/` dan `docs/diagrams/d08-*.png`.
- Logo UNESA: `docs/other/Unesa.png`.
