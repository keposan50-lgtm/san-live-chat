# Sanz Live Chat

Web app + Node.js backend untuk membaca komentar TikTok LIVE dan mengirimkannya ke panel browser.

## Deploy yang disiapkan
Project menyertakan `render.yaml` untuk Render Web Service. Hosting harus menjalankan proses Node.js terus-menerus dan mendukung WebSocket.

## Menjalankan lokal
1. Ekstrak ZIP.
2. Jalankan `npm install` (Node.js 20+).
3. Jalankan `npm start`.
4. Buka `http://localhost:3000`.
5. Masukkan username TikTok yang sedang LIVE (tanpa @), lalu tekan Hubungkan LIVE.

## Deploy ke Render
1. Unggah folder project ini ke repository GitHub milikmu.
2. Di Render, pilih New > Blueprint dan hubungkan repository itu.
3. Render membaca `render.yaml` dan membuat web service `sanz-live-chat`.
4. Setelah deploy selesai, buka URL HTTPS service tersebut.

## Catatan penting
- Konektor `tiktok-live-connector` adalah proyek tidak resmi/reverse-engineered; TikTok dapat mengubah protokol sewaktu-waktu. Koneksi belum dapat dijamin dan harus diuji saat akun benar-benar LIVE.
- Tidak perlu memasukkan password TikTok, OTP, cookie, atau token akun.
- Hosting file statis saja (misalnya Vercel static/Netlify static) tidak cukup. Backend harus tetap berjalan dan mendukung WebSocket.
- Browser web biasa tidak dapat memaksa dirinya menjadi jendela mengambang di atas aplikasi lain. Fitur overlay sistem Android memerlukan dukungan floating window dari perangkat atau aplikasi Android native.
- Paket `tiktok-live-connector` memiliki lisensi AGPL-3.0; tinjau lisensi sebelum distribusi/komersialisasi.
