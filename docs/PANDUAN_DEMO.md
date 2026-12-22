# Panduan demo Laundry Solo

Sebelum demo: jalankan migration + seed; buat dua akun pelanggan, satu akun admin; isi konfigurasi, jalankan Expo; siapkan HP dengan GPS, file PDF/JPG kecil dan kamera. Untuk remote push, gunakan development build. Jangan gunakan AI saat ujian jika modul melarangnya. Pastikan Anda dapat menjelaskan dan memodifikasi kode sendiri.

## Alur demo utama
1. Login akun A. Beranda menampilkan nama dan data layanan database.
2. Buka layanan, pilih Cuci Setrika, jumlah 3 kg. Perlihatkan estimasi Rp27.000; dengan penjemputan Rp32.000. Pilih jadwal masa depan (ISO dengan zona +07:00), alamat dari GPS atau ketik manual. Ambil foto dan pilih dokumen, simpan draf atau konfirmasi.
3. Detail menampilkan ID dan timeline status aktual. Buka Pesanan, filter, cari ID, pull-to-refresh. Buat draf kedua lalu edit/hapus.
4. Buka Checklist: tambah "Periksa saku", centang, refresh, hapus.
5. Buka Profil: ubah nama, kembali ke Beranda, lalu Pengaturan. Ubah tema, tutup dan buka kembali.
6. Login admin, ubah status pesanan A. Login kembali akun A, buka Notifikasi dan detail status. Akun B tidak boleh bisa membaca order A melalui REST.
7. Uji native: lokasi, foto, dokumen, sensor. Uji notifikasi lokal dan remote secara terpisah.
8. Tunjukkan laporan testing yang sudah diisi aktual, jangan memberi status Pass pada pengujian yang belum dikerjakan.

## Modul 1 — UI dasar
Buka `src/components/ui.tsx`, `src/utils.ts`, `src/types.ts`.
Jelaskan: View wadah layout; Text teks; Pressable tombol kustom; TextInput menerima input; Image menampilkan aset; Button bawaan pada diagnostik. FlatList merender item yang dibutuhkan. StyleSheet menyimpan style, inline style mengubah warna berdasarkan tema. Interface memberi bentuk object, type membuat union status.
Demo: ubah quantity dan perhatikan harga berubah. Tunjukkan calculateLaundryPrice dan summarize dengan for...of. `map()` digunakan kategori/timeline.
Tanya: bedanya map dan FlatList? Map mentransformasi array, FlatList virtualisasi daftar. Live code: ubah biaya jemput dalam fungsi client **dan server** pada sandbox, jalankan unit test. Atau ubah padding Card.

## Modul 2 — state/hooks/router
Buka `order/create.tsx`, `context.tsx`, `services/[id].tsx`, `orders.tsx`, seluruh `_layout.tsx`.
useState menyimpan input yang berubah; useEffect menjalankan side effect dan cleanup; useRef menyimpan ID/lock tanpa memicu render; useMemo menyimpan hasil filter/perhitungan; Context membagikan state lintas halaman. useLocalSearchParams membaca ID route. `push` menambah layar, `back` kembali, `replace` mengganti layar, `setParams` mengubah filter.
Demo: tekan layanan > detail > pesan > kembali; ganti filter. Live code: tambahkan filter scheduled, ubah judul Stack.Screen. Tanya: mengapa guard penting? Agar route privat tidak langsung dibuka tanpa sesi.

## Modul 3 — async & API
Buka `src/lib/api.ts`, `src/services/orders.ts`, `src/utils.ts`, `checklist.tsx`.
API GET membaca, POST membuat, PATCH memperbarui, DELETE menghapus. Request mengembalikan Promise, async/await menunggu hasil tanpa memblokir UI, try/catch menangani gagal, finally menutup loading. `validateDraft` mengembalikan Promise.resolve/reject; `.then()` digunakan setelah tambah checklist. `Promise.all` menjalankan request independen secara concurrent, bukan berarti CPU multithread.
Demo: tambah item, centang, refresh, nonaktifkan jaringan, coba kembali. Live code: ubah batas panjang input atau timeout.

## Modul 4 — database & autentikasi
Buka `src/lib/supabase.ts`, `src/context.tsx`, `(protected)/_layout.tsx`, `supabase/migrations/001_laundry.sql`.
JWT diperoleh dari Supabase Auth; SecureStore menyimpan session, bukan password. Context memulihkan sesi dan subscription; `authLifecycle` menghentikan auto-refresh saat background. RLS adalah filter server berdasarkan auth.uid, bukan sekadar filter UI. Harga di `save_draft` dihitung server. Direct UPDATE order tidak diberikan kepada pelanggan.
Demo: register, login salah, login benar, restart, logout; 2 akun; SQL policy. Live code: ubah validasi nama; tambah query select; jelaskan check constraint. Jangan menampilkan token penuh. 

## Modul 5 — device access
Buka `location.tsx`, `camera.tsx`, `order/create.tsx`, `orders.tsx`, `device-diagnostics.tsx`.
GPS: minta izin -> cek service -> ambil coords -> reverse geocode -> marker -> simpan. Document picker: buka pemilih -> jika cancel berhenti -> validasi MIME/size -> state -> upload private. Camera: izin -> preview -> capture -> retake/accept -> upload. Accelerometer: subscribe -> nilai X/Y/Z -> threshold 2.3g + cooldown 2.5 detik -> refresh + haptic -> cleanup. Biometrik hanya membuka local lock yang punya sesi sah.
Demo: tolak lalu beri izin; geser HP, buka sensor diagnostics, stop sensor. Live code: ubah update interval 200 menjadi 500, atau batas file 5 MB (client dan server).

## Modul 6 — notifikasi
Buka `native/notifications.tsx`, `notifications.tsx`, `order/[id].tsx`, `supabase/functions/send-order-push/index.ts`.
Local notification dijadwalkan di HP, remote melalui backend > Expo Push Service > FCM > HP. `setNotificationHandler` untuk foreground. `scheduleNotificationAsync` mengembalikan ID; daftar jadwal dan cancel menggunakan ID. `getExpoPushTokenAsync` memerlukan EAS ID dan device; token diasosiasikan akun. Listener response dan getLastNotificationResponseAsync menangani tap/cold-start. Payload orderId divalidasi format UUID, kemudian akses diperiksa Supabase.
Demo: Notifikasi sekarang; jadwalkan 60 detik; batalkan sebelum muncul; jadwalkan lagi; tap; buka detail order dengan pengingat dari halaman detail. Untuk remote: development build + Firebase + token, kirim payload melalui Expo Push Tool atau update status admin. Uji foreground, background, cold-start. Live code: ubah delay 60 ke 10 detik; ubah isi pesan; tunjuk cancel spesifik. Tanya: kenapa Expo Go gagal remote? SDK 53+ tidak punya capability remote push.

## Week 2–14 — kaitkan demo dengan sprint
Week 2: ubah orientation/font scale, tunjuk reusable component dan aksesibilitas. Week 3: sesi dan biometrik. Week 4–5: GET API, JSON, auth bearer, RLS. Week 6: matikan internet, katalog cache, timeout dan retry; diagnostik error hanya simulasi. Week 7: sensor nyata dan shake refresh. Week 8/9: checklist asynchronous, Promise.all di beranda. Week 10: GPS, marker, radius, jarak lurus, watch 5 detik/20 m dan stop. Week 12: nama global, persist tema, AppState. Week 13: profiling dan cleanup, bandingkan hasil nyata. Week 14: app.config.ts, .env, eas.json, preview APK jika sudah build.

## Persiapan live coding
Latih tanpa bantuan: tambah status filter, ubah label tombol, ubah ambang sensor, ubah validasi quantity, ubah waktu reminder, tambah kondisi empty state. Jalankan ulang dan jelaskan alasan perubahan. Codelab praktikum wajib didemokan sesuai instruksi asisten; source final bukan bukti codelab telah dinilai.
