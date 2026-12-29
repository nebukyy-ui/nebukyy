# Sistem akses privat — starter untuk web belajar bahasa Inggris

## Peringatan penting
File ini masih di-hosting sebagai situs statis GitHub Pages. Gate login di `index.html` hanya menyembunyikan antarmuka; pengunjung tetap dapat mengunduh HTML/JavaScript dan aset publik, serta login tidak melindungi data/konten yang sudah tertanam dalam file. **Jangan gunakan GitHub Pages untuk konten yang benar-benar rahasia.** Untuk proteksi sungguhan, pindahkan halaman/konten rahasia ke backend yang memeriksa sesi pada setiap permintaan, atau gunakan hosting yang mendukung autentikasi di sisi server.

## Setup backend
1. Buat proyek di https://supabase.com/.
2. Di SQL Editor, jalankan isi `supabase-schema.sql`.
3. Buat Edge Function bernama `private-access`, gunakan isi `supabase-function.ts` sebagai `index.ts`.
4. Set secrets di Supabase Edge Functions: `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `ADMIN_KEY`. Buat `ADMIN_KEY` panjang dan acak; jangan taruh di GitHub, HTML, atau `private-config.js`.
5. Deploy function `private-access`.
6. Edit `private-config.js`: ganti `PROJECT_REF` dengan project ref Supabase.
7. Commit file `index.html` dan `private-config.js` ke repo GitHub Pages.
8. Buka situs. Untuk membuat pengguna pertama, buka Panel admin, masukkan `ADMIN_KEY`, lalu buat username. Simpan kode yang muncul dan kirim secara pribadi. Kode hanya ditampilkan saat dibuat/diganti.

## Fitur panel
- Buat username dan kode unik acak.
- Mendukung 100+ pengguna (database tidak membatasi ke 100).
- Ganti kode (kode lama langsung tidak berlaku).
- Cabut akses / aktifkan kembali.
- Kode disimpan sebagai hash SHA-256; kode asli tidak bisa dilihat dari daftar.

## Catatan keamanan dan batasan starter
- Login saat ini hanya memvalidasi kredensial ke backend dan membuka gate UI. Tidak ada sesi terautentikasi yang melindungi rute statis GitHub Pages. Jangan anggap ini proteksi konten yang kuat.
- CORS disetel `*` untuk memudahkan demo; batasi ke domain situs setelah domain final diketahui.
- Admin key dikirim dari browser ke function saat admin melakukan aksi; gunakan hanya di perangkat tepercaya dan pertimbangkan mengganti ini dengan login admin Supabase Auth/MFA untuk produksi.
- Tambahkan rate limiting / CAPTCHA dan log audit sebelum penggunaan publik.
- Fungsi ini menggunakan kode acak berentropi tinggi; jangan menggantinya dengan kode pendek/berurutan.
