# GeoOptima

GeoOptima adalah prototipe pembelajaran kalkulus untuk memahami hubungan ukuran wadah, volume, dan kapasitas penyimpanan.

## Fitur

- Mengelola wadah dan barang berbentuk balok atau tabung.
- Menghitung volume dari ukuran yang dimasukkan.
- Memperkirakan jumlah barang yang muat dengan susunan kisi sederhana dan membandingkan orientasinya. Hasil simulasi adalah perkiraan, bukan jaminan pola susunan fisik.
- Menjelaskan optimasi kardus tanpa tutup melalui fungsi volume, turunan pertama, titik kritis, uji turunan kedua, grafik, dan model 3D.
- Menyimpan data dan riwayat di `localStorage` pada browser.

## Menjalankan

Buka `index.html` di browser modern. Aplikasi menggunakan Tailwind CSS, DM Sans, KaTeX, Chart.js, dan Three.js dari CDN, sehingga koneksi internet diperlukan untuk memuat tampilan serta visualisasi tersebut. Tidak ada server atau basis data yang diperlukan.

## Model optimasi

Untuk karton berukuran panjang `P` dan lebar `L`, sudut berukuran `x × x` dipotong lalu sisi-sisinya dilipat. Volume kardus tanpa tutup adalah:

```text
V(x) = x(P - 2x)(L - 2x)
V'(x) = 12x² - 4(P + L)x + PL
```

Aplikasi memilih titik kritis yang berada pada domain fisik `0 < x < min(P, L)/2`, kemudian memeriksa `V''(x) < 0` untuk memastikan titik tersebut menghasilkan maksimum.

## Catatan kapasitas

Simulasi kapasitas memakai kisi ortogonal dan beberapa orientasi barang. Model ini tidak mencoba semua kemungkinan pola susunan, sehingga hasilnya perlu dipahami sebagai perkiraan. Pembagian volume wadah dengan volume barang saja tidak digunakan untuk menentukan jumlah barang yang muat.
