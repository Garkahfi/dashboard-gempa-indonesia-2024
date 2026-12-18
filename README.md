# Seismo — Dashboard Gempa Indonesia & Sekitarnya 2024

Dashboard satu halaman untuk tugas Visualisasi Data. Tujuannya membantu pembaca membandingkan frekuensi gempa antar kelompok magnitudo, mengamati tren bulanan, dan memahami komposisi kedalaman gempa.

**Status:** aplikasi sudah dipublikasikan melalui GitHub dan Vercel. Dashboard produksi: **https://dashboard-gempa-indonesia-2024.vercel.app**. Tampilan lokal sudah diperiksa melalui Chrome desktop serta emulasi ukuran ponsel; pengujian smartphone fisik masih perlu dilakukan.

| Output pengumpulan | Status |
| --- | --- |
| Repository GitHub | [Garkahfi/dashboard-gempa-indonesia-2024](https://github.com/Garkahfi/dashboard-gempa-indonesia-2024) |
| Deployment Vercel | [Buka dashboard publik](https://dashboard-gempa-indonesia-2024.vercel.app) |
| Screenshot desktop | [screenshots/desktop.png](screenshots/desktop.png) |
| Screenshot emulasi ponsel | [screenshots/mobile.png](screenshots/mobile.png) |

## Dataset dan sumber

- Penyedia: **United States Geological Survey (USGS), Earthquake Catalog**.
- Dokumentasi resmi: https://earthquake.usgs.gov/fdsnws/event/1/
- [Query sumber CSV](https://earthquake.usgs.gov/fdsnws/event/1/query?format=csv&starttime=2024-01-01&endtime=2025-01-01&minlatitude=-11&maxlatitude=6&minlongitude=95&maxlongitude=141&minmagnitude=4&eventtype=earthquake&orderby=time-asc&limit=20000).
- Input: salinan `gempa_2024.csv` dari folder tugas sebelumnya, dipertahankan sebagai snapshot. Tanggal unduh asli tidak tercatat. Mengulangi query di masa mendatang bisa menghasilkan perbedaan karena revisi katalog.
- Jumlah: **1.796 kejadian unik**, magnitudo minimum **4,0**.
- Waktu: 1 Januari–31 Desember 2024, **UTC**. Pengelompokan bulanan memakai UTC, bukan WIB.
- Wilayah: persegi panjang 11°LS–6°LU dan 95°–141°BT. Cakupan **mencakup wilayah negara tetangga serta perairan**, bukan hanya batas administratif Indonesia. Contohnya, kejadian terbesar dalam snapshot berada di dekat Sarangani, Filipina.
- Data historis ini bukan layanan gempa waktu nyata dan bukan seluruh gempa yang terjadi selama 2024.

Dataset termasuk sumber data terbuka sehingga tidak wajib memakai Kaggle. Dashboard tidak memerlukan API Kaggle, API key, database SQL, maupun backend. CSV diolah sekali menjadi JSON; browser membaca salinan JSON lokal sehingga dataset yang ditampilkan konsisten dan aplikasi tidak bergantung pada API eksternal saat dibuka.

### Kolom yang digunakan

| Kolom | Isi dan kegunaan |
| --- | --- |
| `id` | ID unik kejadian; dipakai untuk tautan detail USGS |
| `time` | Waktu ISO 8601 UTC; sumber bulan dan triwulan |
| `latitude`, `longitude` | Koordinat desimal; validasi cakupan dataset |
| `mag` | Magnitudo numerik; sumber statistik, filter, dan bar chart |
| `magType` | Tipe magnitudo katalog, misalnya `mb` dan `mww` |
| `depth` | Kedalaman hiposentrum dalam kilometer |
| `place` | Deskripsi lokasi dari USGS |

`scripts/prepare-data.mjs` membaca CSV, memeriksa ID unik, rentang waktu, magnitudo, kedalaman, serta koordinat, lalu membuat `data/gempa_2024.json`. CSV asli tetap disertakan dan dapat diunduh dari dashboard. Tidak ada data sintetis yang ditambahkan.

## Penjelasan visualisasi

Ketiga grafik memakai **Chart.js 4.5.1**, yang disimpan beserta lisensinya di folder `vendor/`.

1. **Line chart — Frekuensi gempa bulanan.** Sumbu X menunjukkan bulan UTC; sumbu Y menunjukkan jumlah kejadian. Semua bulan dalam periode pilihan tetap muncul, termasuk bulan bernilai nol. Pada keseluruhan snapshot, April memiliki 174 kejadian dan September 125 kejadian.
2. **Bar chart — Distribusi magnitudo.** Membandingkan jumlah kejadian pada interval M 4,0–<4,5; 4,5–<5,0; 5,0–<5,5; 5,5–<6,0; dan ≥6,0. Jumlah awal masing-masing adalah 1.040, 597, 131, 20, dan 8. Label interval menjelaskan batas setiap kelompok.
3. **Pie chart — Komposisi kedalaman.** Menampilkan persentase dan jumlah gempa dangkal (<70 km), menengah (70–300 km, kedua batas inklusif), dan dalam (>300 km). Dalam snapshot lengkap: 988, 712, dan 96 kejadian. Persentase dihitung ulang dari hasil filter; pembulatan satu desimal dapat menyebabkan total terlihat 99,9% atau 100,1%.

Magnitudo disajikan sesuai tipe asli katalog tanpa konversi antar skala. Magnitudo bukan intensitas guncangan atau ukuran langsung kerusakan. Kategori kedalaman dipakai secara konsisten untuk analisis dashboard.

## Fitur

- Statistik total kejadian, magnitudo maksimum, rata-rata kedalaman, dan proporsi gempa dangkal.
- Filter triwulan dan magnitudo minimum yang berlaku ke statistik, seluruh grafik, tabel, dan ekspor.
- Tabel delapan kejadian terbesar, diurutkan berdasarkan magnitudo menurun; waktu menjadi pemecah urutan untuk magnitudo sama.
- Tooltip, ringkasan teks untuk setiap grafik, label formulir, navigasi keyboard, dan dukungan preferensi pengurangan animasi.
- Ekspor CSV sesuai filter dan unduh CSV asli. Teks yang berpotensi dianggap formula spreadsheet dinetralkan pada hasil ekspor.
- Tampilan responsif: empat kartu statistik pada desktop, dua kolom pada ponsel, grafik tersusun vertikal pada layar kecil. Tabel dapat digeser horizontal.
- Penanganan gagal memuat dataset/library serta kondisi filter tanpa hasil.

## Menjalankan secara lokal

Gunakan Node.js versi 20 atau lebih baru. Tidak perlu `npm install` karena tidak ada dependensi npm untuk menjalankan proyek.

```powershell
cd C:\VISDAT\web-dashboard-gempa
npm start
```

Buka **http://127.0.0.1:4173**. Jangan membuka `index.html` langsung dengan `file://` karena browser perlu memuat JSON dan JavaScript module melalui HTTP.

Jika PowerShell memblokir `npm.ps1`, gunakan `npm.cmd start` atau langsung:

```powershell
node scripts/serve.mjs
```

Server lokal hanya mendengarkan di komputer ini. Pengujian pada smartphone fisik dilakukan melalui URL Vercel setelah publikasi.

Setelah mengganti CSV, buat ulang JSON dan jalankan pemeriksaan:

```powershell
npm run data
npm test
```

Pengujian snapshot memang mengharapkan 1.796 kejadian; jika dataset sengaja diperbarui, perbarui ekspektasi snapshot berdasarkan validasi independen terhadap dataset baru.

## Struktur proyek

```text
web-dashboard-gempa/
  index.html                  Halaman dashboard
  styles.css                  Tampilan dan breakpoint responsif
  app.js                      Pengelolaan Chart.js, DOM, dan interaksi
  core.mjs                    Filter, agregasi, dan ekspor CSV
  favicon.svg                 Ikon aplikasi
  data/gempa_2024.csv          Snapshot CSV asli
  data/gempa_2024.json         Dataset dashboard beserta metadata
  vendor/chart.umd.min.js      Chart.js lokal
  vendor/Chart.js-LICENSE.md   Lisensi Chart.js
  scripts/prepare-data.mjs     Validasi dan konversi CSV
  scripts/core.test.mjs        Pengujian perhitungan
  scripts/serve.mjs            Server lokal
  screenshots/                Bukti tampilan dari Chrome
  package.json                Perintah pengembangan
  vercel.json                 Konfigurasi situs statis Vercel
  README.md                   Dokumentasi
```

## Deployment GitHub dan Vercel

Source code: **https://github.com/Garkahfi/dashboard-gempa-indonesia-2024**. Deployment produksi: **https://dashboard-gempa-indonesia-2024.vercel.app**. Panduan berikut disertakan untuk reproduksi deployment.

### 1. Upload ke GitHub

Buat repository publik bernama `dashboard-gempa-indonesia-2024` di akun sendiri. Repository publik diperlukan agar dosen dapat mengakses source code. Panduan resmi: https://docs.github.com/en/repositories/creating-and-managing-repositories/creating-a-new-repository

Unggah **isi folder `web-dashboard-gempa` saja** ke root repository. Pertahankan folder `data/`, `vendor/`, `scripts/`, dan `screenshots/`. Alternatif melalui Git, ganti `USERNAME` dengan akun sendiri dan jalankan setelah repository kosong dibuat:

```powershell
cd C:\VISDAT\web-dashboard-gempa
git init -b main
git add .
git commit -m "Buat dashboard visualisasi gempa 2024"
git remote add origin https://github.com/USERNAME/dashboard-gempa-indonesia-2024.git
git push -u origin main
```

Jika Git meminta identitas, atur nama dan email Git milik sendiri terlebih dahulu. Autentikasi GitHub dilakukan melalui alur login resmi. Jika folder sudah menjadi repository, periksa `git status` dan `git remote -v` terlebih dahulu sebelum mengulangi inisialisasi atau menambahkan remote.

### 2. Import ke Vercel

1. Masuk ke Vercel dan pilih **Add New → Project**.
2. Hubungkan akun GitHub dan import repository tersebut.
3. Pilih **Framework Preset: Other**.
4. **Root Directory:** `.` jika isi proyek berada di root repository. Jika seluruh folder web dimasukkan ke dalam repository lain, pilih `web-dashboard-gempa`.
5. **Build Command:** kosong; proyek HTML/CSS/JS ini tidak memerlukan build.
6. **Output Directory:** `.`. Konfigurasi `vercel.json` sudah menyediakannya.
7. Tidak perlu environment variable. Klik **Deploy**.
8. Buka URL produksi yang benar-benar diberikan Vercel, lalu masukkan URL tersebut ke tabel output di atas. Masukkan juga URL repository GitHub yang sebenarnya.
9. Pastikan URL produksi dapat dibuka tanpa login dan tidak dibatasi Deployment Protection.

Rujukan resmi untuk konfigurasi situs statis: https://vercel.com/docs/builds/configure-a-build dan https://vercel.com/docs/project-configuration/vercel-json

### 3. Pemeriksaan sebelum pengumpulan

- Buka URL produksi pada desktop dan smartphone fisik. Pastikan grafik tidak kosong dan filter dapat digunakan.
- Cocokkan tampilan awal: total 1.796; magnitudo maksimum 6,7; rata-rata kedalaman 95,3 km; proporsi dangkal 55,0%.
- Pilih Triwulan I: total 473. Tambahkan M ≥6,0: total 3. Reset: kembali ke 1.796.
- Uji tooltip, unduhan CSV, tautan detail USGS, dan navigasi halaman.
- Ambil screenshot baru dari **URL publik** pada desktop dan smartphone. Screenshot yang disertakan saat ini merupakan bukti versi lokal dan emulasi, bukan bukti deployment.
- Lengkapi identitas mahasiswa sesuai format dosen, lalu kumpulkan kedua URL dan screenshot. Pastikan README di GitHub sudah mencantumkan URL produksi yang benar.

## Hasil verifikasi lokal

- Lima pengujian Node lulus: jumlah/ID snapshot dan agregasi bulanan, 15 kombinasi filter, batas kategori kedalaman/magnitudo, hasil kosong, serta ekspor CSV.
- Melalui Chrome: data dimuat, tiga grafik tampil, filter periode dan magnitudo mengubah ringkasan serta grafik, dan reset mengembalikan seluruh kejadian.
- Tata letak diperiksa pada desktop dan emulasi viewport ponsel lebar 390 piksel. Screenshot desktop menggunakan zoom browser 50% agar tiga grafik terlihat bersamaan. Screenshot ponsel menyertakan DevTools sebagai bukti ukuran viewport.
- Deployment Vercel dilaporkan berhasil oleh status commit GitHub. URL produksi diperiksa tanpa autentikasi: halaman HTML, dataset JSON, dan library Chart.js memberikan HTTP 200. Dataset produksi identik dengan snapshot lokal dan berisi 1.796 kejadian.
- Pengujian smartphone fisik belum dilakukan. Screenshot yang disertakan masih berasal dari pemeriksaan versi lokal.

## Pratinjau

![Dashboard lokal pada Chrome desktop](screenshots/desktop.png)

![Emulasi ukuran ponsel 390 piksel pada Chrome DevTools](screenshots/mobile.png)
