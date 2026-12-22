# Latihan SKD CPNS

Website latihan SKD (TWK, TIU, TKP). Aktifkan lewat Settings, Pages, Deploy from a branch, main, root.

- `soal.json`: bank soal yang tampil. Field `tgl` (YYYY-MM-DD) membuat soal baru tampil mulai tanggal itu.
- `draf-soal.json`: draf soal buatan AI tiap hari. Periksa dulu, lalu pindahkan soal yang benar ke `soal.json`.
- `.github/workflows/soal-harian.yml`: jadwal harian. Jalankan manual dari tab Actions untuk mencoba.
