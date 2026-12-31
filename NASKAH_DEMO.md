# Naskah & Alur Live Demo Presentasi: Toko Yuli — Warung Pintar

**Durasi Target:** 5 – 7 Menit  
**Pembagian Peran:**
- **Latif (Presenter 1 — Laptop / Dashboard Pemilik):** Pembukaan, arsitektur teknis, pengelolaan toko/stok/EXP, paket bundling, laporan, buku kasbon & WhatsApp, serta penutup.
- **Nabil (Presenter 2 — HP / Tampilan Pelanggan):** Demo pengalaman pelanggan secara *real-time* dari HP (cek status toko, katalog bergambar, paket bundling, checkout pesan antar & kasbon, hingga notifikasi).

---

## Persiapan Sebelum Maju (Checklist 30 Detik)
1. **Laptop (Latif):** Buka aplikasi di browser (`http://localhost:5173` atau URL deploy), masuk ke `/pemilik/login` (PIN demo: `1234`), lalu biarkan di `/pemilik/beranda` dengan status **Toko Buka**.
2. **HP (Nabil):** Buka URL yang sama di browser HP (atau tab kedua jika lokal), masuk lewat **Saya Pelanggan** (`/pelanggan/masuk`), isi nama `Nabil`, No. HP `08127692620`, dan alamat singkat, lalu berhenti di `/pelanggan/beranda`.
3. **Pastikan:** Koneksi internet aktif agar **Supabase Realtime** berjalan lancar.

---

## 1. Pembukaan & Arsitektur Teknologi (± 1 Menit)

**[AKSI LATIF]:** *Tampilkan layar awal `/` (Selamat Datang) atau `/pemilik/beranda` di proyektor.*

> **Latif:**  
> "Assalamualaikum warahmatullahi wabarakatuh, selamat pagi/siang Bapak/Ibu Dosen. Saya **Latif**, dan rekan saya **Nabil**. Hari ini kami akan mempresentasikan proyek Web Mobile PWA kami bernama **Toko Yuli — Warung Pintar**.  
>   
> Aplikasi ini kami rancang khusus untuk membantu warung kelontong tradisional seperti Toko Yuli agar tetap ramah dipakai pemilik toko maupun warga sekitar—dengan desain **Mobile-First**, tombol besar, kontras tinggi, serta tema warna hijau emerald dan krem hangat.  
>   
> Dari sisi teknologi, frontend-nya kami bangun dengan **React (Vite) dan Tailwind CSS**, sedangkan backend-nya terhubung langsung ke **Supabase PostgreSQL** dengan **12+ tabel relasional** (seperti `produk`, `pelanggan`, `pesanan_antar`, `transaksi`, `kasbon`, `promo_bundling`, `barang_masuk`, hingga `riwayat_harga`) lengkap dengan fitur **Supabase Realtime**."

---

## 2. Sinkronisasi Status Toko Real-Time (± 45 Detik)

**[AKSI LATIF]:** *Tunjukkan status **Buka** (pulsing dot hijau) di pojok kanan atas `/pemilik/beranda`. Tunjukkan juga ikon gerigi Pengaturan di sebelahnya.*

> **Latif:**  
> "Di halaman utama pemilik, Bu Yuli langsung melihat ringkasan **Omzet Hari Ini**, **Total Kasbon**, dan **Stok Menipis**. Di pojok kanan atas ada sakelar status toko dan ikon **Pengaturan** untuk mengubah jam buka, minimal pesan antar, atau PIN pemilik. Sekarang kita coba fitur *real-time*-nya. Nabil, di HP status tokonya apa?"

**[AKSI NABIL]:** *Perlihatkan layar HP `/pelanggan/beranda` yang menampilkan badge **Toko Buka**.*

> **Nabil:**  
> "Di HP saya sekarang tampil **Toko Buka** dan tombol **Pesan Sekarang** aktif, Pak/Bu."

**[AKSI LATIF]:** *Klik tombol **Buka** di laptop hingga berubah menjadi **Tutup** (merah).*

> **Latif:**  
> "Sekarang saya tutup tokonya dari laptop."

**[AKSI NABIL]:** *Tunjukkan layar HP tanpa menekan refresh—status berubah otomatis menjadi **Toko Sedang Tutup** dan tombol pemesanan nonaktif.*

> **Nabil:**  
> "Nah, tanpa di-*refresh*, di HP saya otomatis berubah jadi **Toko Sedang Tutup** dan tombol pesan langsung terkunci agar pelanggan tidak salah pesan saat warung tutup."

**[AKSI LATIF]:** *Klik kembali tombol **Tutup** menjadi **Buka** agar bisa lanjut demo belanja.*

---

## 3. Simulasi Pesanan Antar & Bayar Kasbon (± 1,5 Menit)

**[AKSI NABIL]:** *Di HP, masuk ke tab **Produk** (`/pelanggan/produk`), ketik kata kunci di kolom pencarian atau pilih kategori, lalu tekan `+` pada produk hingga total `>= Rp 30.000` (misal: 1x Minyak Goreng 1L + 1x Gula Pasir 1kg = Rp 34.000).*

> **Nabil:**  
> "Sebagai pelanggan, Nabil tidak perlu ribet pakai password atau kode OTP—cukup masukkan nama, nomor HP, dan alamat. Di halaman **Daftar Produk**, katalognya sudah dilengkapi foto produk, indikator sisa stok, dan tombol *stepper* `-` dan `+`.  
>   
> Di bagian bawah ada **Floating Cart Bar** yang menghitung total belanja secara otomatis. Jika masih di bawah minimal antar Rp 30.000, tombol **Pesan Antar** belum aktif. Setelah mencapai Rp 34.000, bar-nya aktif."

**[AKSI NABIL]:** *Klik **Pesan Antar** → masuk ke `/pelanggan/keranjang`, pilih cara bayar **Kasbon**, lalu klik **Pesan Antar** hingga muncul layar **Pesanan Terkirim!**.*

> **Nabil:**  
> "Di halaman keranjang, saya pilih metode bayar **Kasbon** lalu klik **Pesan Antar**. Pesanan langsung terkirim ke Ibu Yuli!"

**[AKSI LATIF]:** *Tunjukkan bagian **Pesanan Antar Masuk** di `/pemilik/beranda`—pesanan atas nama **Nabil** langsung muncul.*

> **Latif:**  
> "Di laptop pemilik, pesanan atas nama Nabil dengan metode **Kasbon** langsung muncul secara *real-time*. Ibu Yuli tinggal klik **Antar Sekarang**..."

**[AKSI LATIF]:** *Klik **Antar Sekarang** (status berubah menjadi `Sedang Diantar`), lalu setelah 2 detik klik **Selesai**.*

**[AKSI NABIL]:** *Buka tab **Pesanan** (`/pelanggan/pesanan`) di HP untuk menunjukkan tracker status berpindah dari Diterima → Diantar → Selesai.*

> **Latif:**  
> "Saat saya klik **Selesai**, sistem otomatis melakukan 3 hal sekaligus di Supabase: mengurangi stok produk yang dibeli, mencatat transaksi, dan karena pembayarannya **Kasbon**, otomatis masuk ke **Buku Catatan Kasbon**."

**[AKSI LATIF]:** *Buka tab **Lainnya** (`/pemilik/lainnya`) → tunjukkan kartu **Nabil** di daftar kasbon, lalu tunjukkan tombol **Ingatkan via WA** dan **Catat Lunas**.*

> **Latif:**  
> "Di tab **Lainnya**, nama Nabil langsung tercatat di Buku Catatan Kasbon lengkap dengan tombol **Ingatkan via WA** yang otomatis membuat draf pesan WhatsApp sopan ke nomor HP pelanggan, serta tombol **Catat Lunas** saat dibayar."

---

## 4. Pencegahan Kerugian: Stok EXP → Paket Bundling Hitung Otomatis (± 1 Menit)

**[AKSI LATIF]:** *Buka tab **Stok** (`/pemilik/stok`), tunjukkan 3 kartu ringkasan di atas, lalu klik tab **Mendekati EXP**.*

> **Latif:**  
> "Untuk mencegah barang kedaluwarsa terbuang rugi, di menu **Stok** ada tab **Mendekati EXP** yang membaca tanggal kedaluwarsa dari tabel `barang_masuk`. Jika ada barang yang hampir EXP, Bu Yuli bisa langsung menjadikannya **Paket Bundling**."

**[AKSI LATIF]:** *Buka tab **Lainnya → Bundling**, klik **Buat Bundling**, pilih 2 produk dengan `+` untuk menunjukkan **Total Harga Normal** dan preset **Diskon 10%** / **Hemat Rp 2rb** terhitung otomatis, lalu simpan.*

> **Latif:**  
> "Di modal **Buat Paket Bundling**, pemilik tidak perlu menghitung manual. Begitu produk dipilih, sistem langsung menghitung **Total Harga Normal**, menyediakan tombol preset diskon cepat, dan menampilkan badge penghematannya. Setelah disimpan..."

**[AKSI NABIL]:** *Buka tab **Beranda** (`/pelanggan/beranda`) di HP dan geser bagian **Paket Bundling Hemat**.*

> **Nabil:**  
> "...paket bundling barunya langsung muncul di Beranda HP pelanggan sebagai kartu voucher hemat dan siap diambil dengan satu klik."

---

## 5. Update Harga & Laporan Penjualan (± 45 Detik)

**[AKSI LATIF]:** *Buka tab **Stok** (`/pemilik/stok`), klik **Edit Harga** pada salah satu produk, ubah harganya (tunjukkan preview harga lama dicoret → harga baru & riwayat harga), lalu klik **Simpan Harga Baru**. Setelah itu buka tab **Laporan** (`/pemilik/laporan`).*

> **Latif:**  
> "Jika harga kulakan berubah, pemilik tinggal klik **Edit Harga** di menu Stok. Harga baru langsung diperbarui dan perubahan sebelumnya tercatat di tabel `riwayat_harga`.  
>   
> Terakhir di menu **Laporan**, semua data omzet, grafik **Jam Ramai & Jam Sepi**, perbandingan metode bayar **Tunai vs Kasbon**, serta **Produk Paling Laris** dihitung langsung dari transaksi nyata."

**[AKSI NABIL]:** *Buka tab **Notifikasi** (`/pelanggan/notifikasi`) di HP.*

> **Nabil:**  
> "Dan di HP pelanggan, perubahan harga tadi otomatis muncul di tab **Notifikasi** sehingga warga sekitar selalu tahu info harga terbaru dari Toko Yuli."

---

## 6. Penutup & Persiapan Tanya Jawab (± 30 Detik)

> **Latif:**  
> "Demikian demo aplikasi **Toko Yuli — Warung Pintar**. Harapannya aplikasi ini bisa membantu warung tradisional mencatat kasbon, menjaga stok, dan melayani pesan antar warga dengan mudah. Terima kasih atas perhatiannya, kami persilakan apabila ada pertanyaan dari Bapak/Ibu Dosen."

---

## Daftar Pertanyaan yang Sering Ditanyakan Dosen (Q&A)

1. **Tanya:** *Mengapa pelanggan tidak memakai password atau OTP saat masuk?*  
   **Jawab:** Karena target penggunanya adalah warga sekitar/tetangga warung yang rata-rata sudah saling mengenal dan mengutamakan kecepatan. Cukup menggunakan Nama, No. HP, dan Alamat singkat (disimpan di tabel `pelanggan` & `localStorage`), pelanggan bisa langsung berbelanja tanpa terhambat proses OTP berbayar.

2. **Tanya:** *Bagaimana keamanan akses halaman Pemilik agar pelanggan tidak bisa membuka dashboard kasir?*  
   **Jawab:** Seluruh rute `/pemilik/*` dilindungi oleh `ProtectedPemilikRoute` yang memeriksa autentikasi PIN 4 angka terhadap kolom `pin_hash` di tabel `pengaturan_toko` Supabase. Tanpa memasukkan PIN yang benar, pengguna otomatis diarahkan kembali ke `/pemilik/login`.

3. **Tanya:** *Bagaimana jika stok produk di dalam Paket Bundling habis, atau bagaimana pencatatan stoknya?*  
   **Jawab:** Saat pesanan yang berisi Paket Bundling berstatus `selesai`, sistem menelusuri komponen produk di `detail_bundling` dan otomatis mengurangi stok masing-masing produk di tabel `produk` Supabase.

4. **Tanya:** *Bagaimana jika koneksi internet sedang lambat atau gambar produk gagal dimuat?*  
   **Jawab:** Aplikasi sudah dikonfigurasi sebagai PWA (*manifest* + *code splitting* per halaman dengan `React.lazy`) agar ringan dimuat di HP, menggunakan *cache* `localStorage` sebagai cadangan, serta memiliki penanganan `onError` pada gambar produk agar otomatis menampilkan ikon kategori yang rapi jika gambar gagal dimuat.
