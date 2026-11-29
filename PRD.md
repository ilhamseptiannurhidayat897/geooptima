# Product Requirements Document (PRD)

## GeoOptima — Simulasi Kapasitas dan Optimasi Kardus

| Atribut | Isi |
| --- | --- |
| Status | Draf untuk MVP |
| Versi | 1.0 |
| Tanggal | 30 November 2026 |
| Platform | Aplikasi web responsif |
| Pengguna utama | Mahasiswa dan pelajar yang mempelajari kalkulus dasar |

## 1. Ringkasan Produk

GeoOptima adalah aplikasi pembelajaran kalkulus yang menghubungkan perhitungan geometri dengan contoh penyimpanan sehari-hari. Pengguna dapat menyimpan ukuran wadah dan barang, memperkirakan kapasitas susunan barang, lalu mempelajari optimasi volume kardus tanpa tutup menggunakan turunan.

GeoOptima merupakan prototipe sisi-klien. Data disimpan di `localStorage` pada browser pengguna. Simulasi kapasitas menggunakan susunan kisi sederhana dan harus dijelaskan sebagai perkiraan, bukan jaminan jumlah barang yang pasti muat secara fisik.

## 2. Latar Belakang dan Masalah

Materi turunan sering dipelajari sebagai manipulasi simbol tanpa contoh yang mudah dibayangkan. Pada saat yang sama, perhitungan kapasitas wadah sering disederhanakan menjadi pembagian volume, padahal bentuk dan orientasi barang memengaruhi susunannya.

GeoOptima membantu pengguna untuk:

- melihat bagaimana ukuran wadah dan barang menentukan volume;
- membandingkan beberapa orientasi susunan sederhana;
- memahami bagaimana turunan digunakan untuk mencari volume kardus maksimum;
- menghubungkan hasil hitung dengan grafik dan visualisasi 3D.

## 3. Tujuan dan Ukuran Keberhasilan

### Tujuan

1. Menyediakan contoh interaktif penerapan turunan pertama pada masalah optimasi.
2. Membantu pengguna memperkirakan kapasitas berdasarkan ukuran dan orientasi barang.
3. Menyajikan hasil dan langkah hitung dalam bahasa Indonesia yang mudah diikuti.
4. Memungkinkan pengguna menyimpan data dan melihat kembali hasil analisis pada browser yang sama.

### Ukuran keberhasilan MVP

- Pengguna dapat menyelesaikan alur dari memasukkan wadah dan barang hingga melihat hasil simulasi.
- Pengguna dapat mengubah ukuran karton dan melihat nilai potongan, dimensi kardus, volume maksimum, langkah turunan, grafik, dan model 3D.
- Hasil simulasi diberi penjelasan bahwa susunan yang dihitung merupakan perkiraan kisi sederhana.
- Data yang disimpan tetap tersedia setelah halaman dimuat ulang pada browser dan perangkat yang sama.

## 4. Pengguna dan Kebutuhan

### Pengguna utama: mahasiswa atau pelajar

Mempelajari kalkulus dasar dan membutuhkan contoh visual tentang titik kritis, maksimum fungsi, serta hubungan perubahan dimensi dengan volume.

### Pengguna sekunder: pengajar atau presenter

Menggunakan aplikasi sebagai alat demonstrasi untuk memperlihatkan contoh optimasi kardus dan simulasi kapasitas.

### Kebutuhan pengguna

- Memasukkan ukuran dengan satuan yang jelas.
- Mengetahui cara perhitungan, bukan hanya menerima angka akhir.
- Membandingkan susunan barang tanpa menganggap model sederhana sebagai simulasi fisik yang sempurna.
- Menyimpan dan meninjau hasil tanpa perlu membuat akun.

## 5. Ruang Lingkup MVP

### Termasuk

- Dashboard ringkasan dan pintasan ke modul aplikasi.
- Pengelolaan data wadah berbentuk balok dan tabung.
- Pengelolaan data barang berbentuk balok dan tabung.
- Perhitungan volume otomatis berdasarkan dimensi.
- Simulasi kapasitas dengan orientasi kisi sederhana dan pratinjau 3D.
- Satu studi optimasi kalkulus utama: kardus tanpa tutup dari karton persegi panjang.
- Grafik volume, penjelasan turunan, dan visualisasi lipatan kardus 3D.
- Penyimpanan lokal dan riwayat simulasi serta optimasi.

### Di luar ruang lingkup

- Akun pengguna, autentikasi, backend, API, dan basis data server.
- Sinkronisasi data antarperangkat atau antarbrowser.
- Perhitungan susunan fisik yang menjamin pola packing optimal.
- Packing campuran dengan banyak jenis barang dalam satu wadah.
- Optimasi tabung sebagai studi kalkulus terpisah.
- Ekspor atau impor data, laporan PDF, dan kolaborasi pengguna.

## 6. Alur Pengguna Utama

### A. Menghitung perkiraan kapasitas

1. Pengguna menambahkan wadah pada halaman **Wadah Saya**.
2. Pengguna menambahkan barang pada halaman **Barang Saya**.
3. Pengguna membuka **Simulasi Kapasitas**, lalu memilih satu wadah dan satu barang.
4. Aplikasi membandingkan orientasi kisi yang didukung.
5. Aplikasi menampilkan perkiraan jumlah barang, susunan terpilih, rincian volume, pemanfaatan ruang, dan visualisasi 3D.
6. Pengguna dapat menyimpan hasil ke riwayat.

### B. Mempelajari optimasi kardus

1. Pengguna membuka **Optimasi Kalkulus**.
2. Pengguna memasukkan panjang `P` dan lebar `L` karton.
3. Aplikasi membentuk fungsi volume kardus tanpa tutup.
4. Aplikasi mencari akar `V'(x) = 0` dan memilih akar dalam domain fisik.
5. Aplikasi menampilkan langkah hitung, uji turunan kedua, volume dan dimensi maksimum, grafik, serta model 3D.
6. Pengguna dapat mengubah nilai `x` melalui slider, menyimpan hasil, atau menyimpan kardus sebagai wadah.

## 7. Persyaratan Fungsional

| ID | Prioritas | Persyaratan |
| --- | --- | --- |
| FR-01 | Must | Dashboard menampilkan jumlah wadah, barang, dan riwayat yang tersimpan serta pintasan ke modul utama. |
| FR-02 | Must | Pengguna dapat menambah, melihat, mengubah, dan menghapus wadah balok atau tabung. |
| FR-03 | Must | Pengguna dapat menambah, melihat, mengubah, dan menghapus barang balok atau tabung. |
| FR-04 | Must | Volume balok dihitung dengan `P × L × T`; volume tabung dihitung dengan `πr²t`. Untuk tabung, pengguna dapat memasukkan diameter dan aplikasi menghitung jari-jari. |
| FR-05 | Must | Formulir menolak nama kosong dan dimensi yang bukan angka positif. |
| FR-06 | Must | Simulasi menerima satu wadah dan satu barang, lalu membandingkan orientasi kisi yang didukung untuk pasangan bentuknya. |
| FR-07 | Must | Hasil simulasi menampilkan perkiraan kapasitas, orientasi terpilih, rincian volume, dan persentase pemanfaatan ruang. |
| FR-08 | Must | Hasil simulasi dan antarmuka menjelaskan bahwa perhitungan packing adalah perkiraan berdasarkan susunan sederhana. |
| FR-09 | Should | Simulasi menampilkan susunan barang dalam visualisasi 3D yang dapat diputar. |
| FR-10 | Must | Modul optimasi menerima panjang dan lebar karton yang positif. |
| FR-11 | Must | Modul optimasi menggunakan `V(x) = x(P - 2x)(L - 2x)` dengan domain `0 < x < min(P,L)/2`. |
| FR-12 | Must | Modul optimasi menyelesaikan `V'(x)=0`, memilih akar yang berada di domain, dan memeriksa `V''(x) < 0` untuk memastikan maksimum lokal pada domain tersebut. |
| FR-13 | Must | Modul optimasi menampilkan langkah perhitungan, nilai `x` optimal, dimensi kardus, volume maksimum, dan grafik fungsi volume. |
| FR-14 | Should | Slider `x` memperbarui bentuk kardus 3D dan volume pada nilai saat ini. |
| FR-15 | Must | Pengguna dapat menyimpan hasil simulasi dan optimasi ke riwayat, melihat detail, memfilter kategori, menghapus satu catatan, dan mengosongkan riwayat. |
| FR-16 | Must | Data wadah, barang, dan riwayat disimpan di `localStorage` browser. Pada penggunaan pertama, aplikasi dapat mengisi data contoh bawaan. |

## 8. Aturan Bisnis dan Rumus

### Volume bentuk

- Balok: `V = panjang × lebar × tinggi`.
- Tabung: `V = π × r² × tinggi`, dengan `r = diameter / 2` bila pengguna memasukkan diameter.
- Dimensi harus bernilai positif.

### Simulasi kapasitas

- Jumlah barang dihitung dari ukuran dimensi, bukan dari pembagian volume wadah dengan volume barang saja.
- Aplikasi membandingkan orientasi ortogonal/kisi yang tersedia untuk pasangan bentuk wadah dan barang.
- Orientasi dengan jumlah unit terbanyak menjadi hasil terpilih.
- Hasil merupakan perkiraan model kisi sederhana. Aplikasi tidak mencoba semua pola susunan yang mungkin dan tidak menjamin kapasitas aktual.
- Persentase pemanfaatan ruang dihitung berdasarkan volume total unit yang diperkirakan muat dibanding volume wadah.

### Optimasi kardus tanpa tutup

- Empat persegi berukuran `x × x` dipotong dari sudut karton.
- Dimensi alas setelah dilipat adalah `(P - 2x)` dan `(L - 2x)`, sedangkan tinggi kardus adalah `x`.
- Fungsi volume: `V(x) = x(P - 2x)(L - 2x)`.
- Turunan pertama: `V'(x) = 12x² - 4(P + L)x + PL`.
- Domain fisik: `0 < x < min(P,L)/2`.
- Akar yang berada di luar domain ditolak. Maksimum diverifikasi menggunakan `V''(x) = 24x - 4(P+L) < 0` pada titik terpilih.

## 9. Persyaratan Nonfungsional

- **Kemudahan penggunaan:** navigasi dan label menggunakan bahasa Indonesia yang ringkas dan langsung.
- **Visual:** tipografi sederhana, latar terang, panel putih, garis tipis, sudut moderat, serta aksen teal dan biru yang digunakan seperlunya.
- **Responsif:** halaman dapat digunakan pada layar desktop dan perangkat seluler.
- **Privasi:** data aplikasi tersimpan lokal di browser dan tidak dikirim ke server.
- **Kompatibilitas:** membutuhkan browser modern dengan dukungan JavaScript, `localStorage`, dan WebGL untuk visualisasi 3D.
- **Ketergantungan jaringan:** Tailwind CSS, DM Sans, KaTeX, Chart.js, Three.js, dan OrbitControls dimuat melalui CDN; koneksi internet diperlukan untuk memuat dependensi tersebut.

## 10. Data dan Persistensi

### Entitas Wadah

- `id`, `name`, `shape` (`balok` atau `tabung`), `dimensions`, `volume`, `createdAt`.
- Dimensi balok: `length`, `width`, `height`.
- Dimensi tabung: `diameter`, `radius`, `height`.

### Entitas Barang

- `id`, `name`, `shape` (`balok` atau `tabung`), `dimensions`, `volume`, `createdAt`.
- Bentuk dan data dimensi mengikuti aturan yang sama dengan wadah.

### Entitas Riwayat

- `id`, `type` (`simulasi` atau `optimasi`), `title`, `summary`, `details`, `timestamp`.

### Batasan persistensi

Data terikat pada penyimpanan browser dan origin yang sama. Menghapus data situs/browser dapat menghapus data GeoOptima. Tidak tersedia backup atau pemulihan otomatis.

## 11. Kriteria Penerimaan MVP

1. Data wadah balok dengan dimensi `40 × 30 × 25 cm` menghasilkan volume `30.000 cm³`.
2. Barang tabung berdiameter `6 cm` dan tinggi `20 cm` menghasilkan volume sekitar `565,49 cm³`.
3. Dimensi nol, negatif, kosong, atau bukan angka tidak dapat disimpan sebagai ukuran valid.
4. Simulasi menampilkan orientasi dengan perkiraan kapasitas tertinggi dan rincian hasil yang relevan.
5. Simulasi memberi tahu pengguna bahwa kapasitas adalah perkiraan susunan kisi sederhana.
6. Untuk karton `40 × 30 cm`, optimasi memilih potongan sekitar `5,66 cm`, menghasilkan dimensi kardus sekitar `28,69 × 18,69 × 5,66 cm`, dan volume maksimum sekitar `3.032,30 cm³`.
7. Langkah optimasi menampilkan domain fisik, akar turunan pertama, akar yang dipilih, dan uji turunan kedua bernilai negatif.
8. Grafik dan model 3D menunjukkan perubahan volume ketika nilai potongan diubah.
9. Data dan riwayat tetap tersedia setelah halaman dimuat ulang pada browser yang sama.
10. Pengguna dapat membuka detail riwayat dan menghapus catatan sesuai kategori.

## 12. Teknologi dan Ketergantungan

- HTML untuk struktur aplikasi.
- CSS dan Tailwind CSS untuk tampilan responsif.
- JavaScript sisi-klien untuk validasi, kalkulasi, navigasi, dan penyimpanan.
- KaTeX untuk notasi matematika.
- Chart.js untuk grafik volume.
- Three.js dan OrbitControls untuk visualisasi 3D.
- `localStorage` sebagai penyimpanan prototipe tanpa backend.

## 13. Risiko dan Batasan

- Estimasi kisi dapat berbeda dari hasil penyusunan nyata, terutama untuk benda tabung atau wadah tabung.
- Pengguna dapat kehilangan data ketika menghapus data browser atau menggunakan perangkat/browser lain.
- Dependensi CDN membuat sebagian antarmuka tidak berfungsi penuh tanpa koneksi internet.
- Visualisasi 3D merupakan alat bantu belajar, bukan model teknis untuk produksi atau logistik.

## 14. Pengembangan Lanjutan

Jika GeoOptima akan digunakan oleh banyak pengguna atau lintas perangkat, kebutuhan lanjutan perlu mencakup autentikasi, backend, basis data, sinkronisasi, dan kebijakan backup. Pengembangan algoritma packing yang lebih realistis juga perlu didefinisikan dan diuji secara terpisah dari tujuan pembelajaran kalkulus.
