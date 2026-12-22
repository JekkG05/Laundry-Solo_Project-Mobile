# Pengujian revisi fungsional SDK 58

Sumber: ZIP terbaru pengguna, Expo 58.1.4 dan dependency yang disertakan.
Lingkungan: Node 22.16.0 (Linux); dependency diekstrak dari ZIP Windows.
- TypeScript (`tsc --noEmit`): exit 0.
- Unit test: 12 lulus, 0 gagal (7 awal + 5 regresi).
- Expo config public: exit 0 dengan env kosong.
- Tidak ada akses ke perangkat Android, sesi Supabase atau akun Firebase/EAS pengguna. Expo Doctor versi revisi belum dijalankan; lakukan di laptop.
- Tidak ada klaim bahwa seluruh fungsi native telah lulus runtime.

## Uji manual wajib
1. Login akun pelanggan, buat pesanan. Admin mengubah status. Pelanggan membuka beranda dan melihat titik notifikasi atau membuka inbox. Tandai dibaca, buka detail, periksa dengan akun lain.
2. Izinkan notifikasi OS. Aktifkan mode demo; uji instan, 60 detik, pembatalan, ketuk notifikasi. Matikan demo untuk UI normal.
3. Logout dari akun biasa dan layar biometrik; ulangi tanpa internet. Pastikan sesi tidak kembali setelah restart, dan akun lain tidak melihat profil atau notifikasi sebelumnya. Jika cleanup remote gagal, periksa token lama pada tabel `push_tokens` sebagai admin.
4. Buat pesanan jemput, pilih lokasi dari form, pastikan kembali ke form. Coba alamat manual, tanggal salah, tanggal lewat, tanggal valid, simpan draf/edit, lampiran kamera/dokumen.
5. Uji pengaturan tema, biometrik, GPS, sensor, CRUD alamat dan checklist.
6. Remote push hanya setelah EAS + FCM + Edge Function dikonfigurasi dan development build terpasang; uji foreground, background, cold start, status push ticket dan receipt.

---

## Arsip laporan versi awal (SDK 54)
# Laporan pengujian awal
Lingkungan pembuatan: Node 22.16.0. Tidak tersedia HP/emulator, kredensial Supabase, Firebase, EAS. npm registry tidak dapat diakses (EAI_AGAIN). Tidak ada pengujian runtime palsu.

| ID | Skenario | Expected | Actual | Status |
|---|---|---|---|---|
| UT01 | 2.5 kg x 7000 | 17500 | 17500 | Pass |
| UT02 | 3 kg x 9000 + 5000 | 32000 | 32000 | Pass |
| UT03 | Pecahan kg, integer pcs, NaN, 0 | validasi tepat | assertion lulus | Pass |
| UT04 | Promise resolve/reject validasi | sesuai input | assertion lulus | Pass |
| UT05 | Haversine 1° longitude ekuator | sekitar 111195 m | assertion lulus | Pass |
| UT06 | Pembatalan pending/washing/completed | true/false/false | assertion lulus | Pass |
| UT07 | Sum dan format | 3000, Rp7.000 | assertion lulus | Pass |
| ST01 | Parse TypeScript/TSX | 0 syntax error | 41 file, 0 syntax error | Pass |
| ST02 | Referensi import lokal dan asset require | semua path ada | 0 path hilang pada pemeriksaan statis | Pass |
| ENV01 | npm registry / npm install | dependency dapat diunduh | EAI_AGAIN DNS; install timeout | Blocked |
| ENV02 | expo-doctor, expo install --check, tsc penuh | tanpa error | dependency tidak tersedia | Blocked |
| AUTH01 | register, login valid/invalid/kosong | respons Auth sesuai | belum diuji | Blocked |
| AUTH02 | persistence, logout, guard, reset password | session dan route benar | belum diuji | Blocked |
| DB01 | create, read, edit/delete draft, cancel | sesuai aturan | belum diuji | Blocked |
| DB02 | akun A/B, privilege, harga, file privat | akses ilegal ditolak | belum diuji | Blocked |
| API01 | GET/POST/PATCH/DELETE | respons benar | belum diuji | Blocked |
| API02 | 401/404/500/timeout/no internet/cache/refresh | feedback tepat | belum diuji | Not Tested |
| DEV01 | kamera permission/denied/capture/switch | sesuai | belum diuji | Blocked |
| DEV02 | document picker cancel/file/size/type/upload | sesuai | belum diuji | Blocked |
| DEV03 | GPS disabled, denied, marker, sensor available/unavailable | sesuai | belum diuji | Blocked |
| DEV04 | foreground/background geofence | enter/exit terdeteksi | belum diuji | Blocked |
| NOT01 | local/schedule/cancel | notifikasi tepat | belum diuji | Blocked |
| NOT02 | token/push/foreground/background/cold start/deep link | pesan dan route tepat | belum diuji | Blocked |
| NOT03 | payload invalid/akun lain | tidak membuka data privat | belum diuji | Blocked |
| LIFE01 | background/active/cleanup/restart/theme | state konsisten | belum diuji | Blocked |
| PERF01 | CPU/RAM/FPS/list scrolling/repeated nav | ukur aktual | belum diukur | Blocked |
| UX01 | layar kecil/tablet/font/keyboard/screen reader/dark mode | layout bisa digunakan | belum diuji | Not Tested |
| REL01 | development/preview APK/production AAB | build sukses | belum dijalankan | Blocked |

## Pengujian dua akun
- Siapkan order ID A; login B. Coba akses detail dengan ID itu, hasil semestinya kosong.
- Gunakan REST client pada project sandbox, Authorization Bearer token B (jangan simpan token ke laporan), GET laundry_orders?id=eq.ID_A. Harus kosong. Coba PATCH langsung total_price, status, role: harus gagal. Coba RPC cancel_order untuk ID A: harus gagal.
- Coba Storage signed URL path A melalui akun B: harus ditolak.
- Uji admin sah dapat mengubah status, customer tidak. Periksa order_history dan notifications.
- Catat waktu, perangkat, expected, actual, bukti screenshot sendiri. Status Pass baru diberikan setelah hasil aktual sesuai.

Tidak ada pengukuran FPS atau screenshot perangkat yang diklaim sebagai bukti.
