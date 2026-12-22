# Laundry Solo — perbaikan fungsional SDK 58

## Instalasi
1. Hentikan Metro (Ctrl+C), simpan folder lama sebagai backup.
2. Ekstrak ZIP ke folder baru, buka folder `laundry-solo` di VS Code.
3. Salin file `.env` dari project lama ke root project baru. ZIP tidak menyertakan .env, node_modules, google-services.json atau kredensial privat.
4. Gunakan `npm ci`, `npm run typecheck`, `npm test`, `npx expo-doctor`, `npm start -- --clear`.
5. Pindai QR Expo Go SDK 58. Jangan jalankan browser; versi ini ditargetkan untuk Android.
6. Database yang lama tetap digunakan; jangan jalankan ulang migration atau seed.

## Perubahan
- Logout: cleanup notifikasi/geofence terisolasi, timeout bantuan 4,5 detik; sign-out sesi lokal tetap dijalankan. Jika pembersihan token push server gagal, tampilkan peringatan, bukan mengklaim sukses.
- Inbox: filter akun aktif, polling saat halaman aktif setiap 20 detik, badge beranda, tandai dibaca, buka detail, pengingat waktu nyata, pembatalan; tidak menampilkan token push.
- Admin: update status & inbox tidak bergantung pada konfigurasi push; pengiriman push opsional dengan flag. Draf pelanggan tidak masuk daftar operasional.
- Form: tanggal lokal DD/MM/YYYY HH:mm, pilihan besok/lusa, validasi tanggal, rute khusus pilih alamat, alamat manual.
- Pengaturan: mode demo terpisah, opsi background/remote push hanya jika tersedia. Tema dan desain awal dipertahankan.
- Keamanan: pembatasan akses melalui RLS tetap ada; payload push menyertakan uid; kontrol pelanggan di detail pesanan hanya untuk pemilik.
- Default `npm start` menggunakan Expo Go.

## Demo praktikum
Tambahkan `EXPO_PUBLIC_DEMO_TOOLS=true` ke .env lalu restart. Menu Profil > Pengaturan > Alat demonstrasi praktikum. Kontrol teknis juga tampil di Pesanan dan Lokasi. Default false.

## Remote push (opsional)
Tidak perlu untuk inbox Supabase dan local notification. Untuk remote push siapkan Firebase FCM, EAS development build, deploy Edge Function `send-order-push`, isi EAS Project ID, set `EXPO_PUBLIC_REMOTE_PUSH_ENABLED=true` pada client admin dan pelanggan, dan hubungkan notifikasi HP pada Pengaturan. Jika sudah pernah deploy fungsi, deploy ulang agar payload uid terbaru berlaku. Jika perangkat offline saat logout, token lama mungkin belum terhapus dari server; periksa pada Supabase. Push delivery dan receipt belum diverifikasi.

## Hasil
TypeScript exit 0; 12/12 unit test; expo config public exit 0. Expo Doctor dan pengujian Android/Supabase aktual tetap perlu dilakukan. Lihat docs/TEST_REPORT.md untuk skenario manual.
