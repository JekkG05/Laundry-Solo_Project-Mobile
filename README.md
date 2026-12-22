# Laundry Solo

**Bersih, rapi, tanpa repot.** Project Android Pemrograman Mobile (Expo SDK 58, React Native, TypeScript, Expo Router, Supabase).

Versi ini merupakan revisi fungsional atas project pengguna, untuk pengujian, bukan APK yang telah diverifikasi. Harga dan lokasi outlet adalah seed demonstrasi. Tidak ada login simulasi. Layanan backend harus dikonfigurasi sebelum login/pemesanan.

## 1. Persiapan
- Node.js 22 LTS (gunakan Node 22.16 atau versi LTS yang memenuhi persyaratan dependency SDK 58), VS Code, HP Android dan internet.
- Ekstrak ZIP, buka folder `laundry-solo` di VS Code.
- Buka Terminal > New Terminal. Pastikan terminal berada di folder yang memiliki `package.json`.
- SDK 58: gunakan Expo Go versi Android yang kompatibel dari https://expo.dev/go atau development build sendiri. Expo Go terbaru belum tentu kompatibel.

## 2. Backend Supabase
Jika database Laundry Solo sudah dibuat, gunakan URL dan public key lama dan lewati langkah 1–4. Jangan menjalankan migration awal lagi.
1. Buka https://supabase.com/dashboard dan buat project baru. Tunggu database siap.
2. Buka SQL Editor > New query, salin seluruh isi `supabase/migrations/001_laundry.sql`, klik Run satu kali. Jangan jalankan migration ini di project lama tanpa meninjau konflik schema.
3. New query lagi, salin `supabase/seed.sql`, klik Run.
4. Table Editor: periksa laundry_services (9 layanan), outlets (1 lokasi demo), profiles, laundry_orders, laundry_checklist, notifications.
5. Settings / Connect: salin Project URL dan anon key (atau publishable key). Jangan menggunakan service_role key di client.
6. Authentication > Providers > Email: aktifkan email/password. Untuk uji cepat pada project sandbox, email confirmation dapat dinonaktifkan sementara; aktifkan lagi sebelum rilis. Jika aktif, konfirmasi email melalui browser sebelum login.
7. Authentication > URL Configuration: tambahkan `laundrysolo://reset-password` pada Redirect URLs. Reset password dengan custom scheme perlu development build yang terpasang.
8. Buat file `.env` di root dengan menyalin `.env.example` (PowerShell: `Copy-Item .env.example .env`). Isi:

```
EXPO_PUBLIC_SUPABASE_URL=https://PROJECT-REF.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=KEY-PUBLIC-ANDA
EXPO_PUBLIC_EAS_PROJECT_ID=
EXPO_PUBLIC_MAPS_KEY=
EXPO_PUBLIC_BACKGROUND_GEOFENCE=false
EXPO_PUBLIC_DEMO_TOOLS=false
EXPO_PUBLIC_REMOTE_PUSH_ENABLED=false
```

Jangan menyalin contoh tersebut tanpa mengganti URL dan key. EXPO_PUBLIC berarti dapat dilihat dari client; RLS merupakan batas keamanan. Jika sebelumnya ada akun, trigger profil hanya berlaku pada akun baru. Gunakan project baru, atau backfill profil dengan SQL terkontrol.

## 3. Jalankan project

```
npm ci
npx expo install --check
npx expo-doctor
npm run typecheck
npm test
npx expo start --go --clear
```

Pindai QR di Expo Go Android yang kompatibel. Laptop dan HP pada Wi-Fi sama. Jika koneksi LAN gagal, coba `npx expo start --go --tunnel`. Restart Metro dengan `--clear` setelah perubahan .env. Jangan mengupgrade SDK secara acak. Jika `expo install --fix` mengganti package, uji kembali.

Pengujian awal: daftar akun, konfirmasi email jika diperlukan, login, pilih layanan, simpan draf, konfirmasi, buka Pesanan. Lakukan pengujian dua akun dan admin.

## 4. Admin (hanya melalui SQL Editor)
Daftarkan akun admin dengan cara biasa. Cari UUID-nya di Authentication > Users. Jalankan sebagai pemilik database:

```sql
update public.profiles set role='admin' where id='UUID-AKUN-ADMIN';
```

Ganti UUID. Jangan membuat fitur pemilihan role admin saat register. Login ulang pada akun admin. Profil > Kelola Laundry. Perbarui status berurutan. Notifikasi in-app tersimpan di database; pengiriman push membutuhkan Edge Function dan Firebase.

## 5. Firebase + EAS + remote push
1. Buat project Firebase (https://console.firebase.google.com) > Add app > Android. Package **com.laundrysolo.app** (harus persis sama dengan app.config.ts).
2. Unduh `google-services.json` dari project Firebase sendiri dan tempatkan di root, sejajar dengan package.json. File tidak disediakan palsu.
3. `npx eas-cli@latest login`, `npx eas-cli@latest init`. Kaitkan project Expo Anda. Salin EAS Project ID ke `.env` (`EXPO_PUBLIC_EAS_PROJECT_ID`). Periksa `npx expo config --type public`.
4. Firebase Project Settings > Cloud Messaging: aktifkan FCM HTTP v1. Service account credentials diunduh dari Firebase, jangan letakkan dalam repo. Jalankan `npx eas-cli@latest credentials --platform android`, pilih konfigurasi development dan FCM V1 service account key, unggah credential ke EAS sesuai prompt.
5. Untuk Google Maps pada APK sendiri, aktifkan Maps SDK for Android di Google Cloud, buat API key dengan pembatasan package dan SHA-1 yang sesuai. Isi `EXPO_PUBLIC_MAPS_KEY`. Expo Go dapat memakai konfigurasi peta bawaannya.
6. Background geofence opsional: isi `EXPO_PUBLIC_BACKGROUND_GEOFENCE=true` hanya jika ingin menguji permission background dan memahami kebijakan rilis Google Play. Build ulang.
7. `npx eas-cli@latest build --platform android --profile development` lalu instal APK hasilnya di HP. Jalankan `npx expo start --dev-client --clear`.
8. Isi `EXPO_PUBLIC_REMOTE_PUSH_ENABLED=true` setelah backend push dikonfigurasi. Restart Metro. Login, buka Profil > Pengaturan > Hubungkan notifikasi HP. Token tidak ditampilkan di UI pelanggan; untuk pengujian berwenang periksa tabel `push_tokens` pada Supabase. Uji status melalui akun admin setelah langkah 9.
9. Untuk push otomatis dari admin, jalankan dari root:
```
npx supabase login
npx supabase link --project-ref PROJECT-REF
npx supabase functions deploy send-order-push
```
   Edge Function menggunakan environment Supabase server. Jika enhanced Expo push security diaktifkan, simpan `EXPO_ACCESS_TOKEN` menggunakan `npx supabase secrets set EXPO_ACCESS_TOKEN=...` (jangan di EXPO_PUBLIC). Admin mengubah status, fungsi memvalidasi role lalu mengirim push. Push ticket bukan bukti pesan sudah diterima; receipt dan retry durable belum diimplementasikan.

## Mode demonstrasi (opsional)
Isi `EXPO_PUBLIC_DEMO_TOOLS=true` di `.env` dan restart Metro. Di Profil > Pengaturan tampil Alat demonstrasi praktikum (sensor, simulasi error, notifikasi instan/60 detik, pembatalan). Kontrol shake-to-refresh dan geofencing foreground tampil di halaman Pesanan dan Lokasi. Background geofence tetap memerlukan development build. Kembalikan flag ke `false` untuk UI pelanggan biasa.

## 6. Build
```
npx eas-cli@latest build --platform android --profile preview
npx eas-cli@latest build --platform android --profile production
```
Preview = APK internal; production = AAB. Pastikan variabel konfigurasi tersedia di EAS environment untuk profil yang digunakan (development/preview/production). Jangan mengirim kredensial server sebagai EXPO_PUBLIC. EAS build belum dijalankan di lingkungan pembuatan source ini.

## 7. Kemampuan runtime

| Fitur | Expo Go Android SDK 58 | Development build |
|---|---|---|
| UI, REST, Supabase Auth, SQLite, Context | Ya (uji diperlukan) | Ya |
| Kamera, dokumen, GPS foreground, sensor | Jika hardware/izin tersedia | Ya |
| Peta | Maps bawaan Expo Go | Key Google Maps diperlukan |
| Local notification | Ya (uji diperlukan) | Ya |
| Remote push | Tidak | FCM, EAS, HP fisik |
| Background geofence | Tidak | Izin dan konfigurasi khusus |
| Biometrik | Tergantung perangkat/platform | Tergantung perangkat |
| Reset password custom scheme | Tidak andal | Scheme terdaftar |

## 8. Struktur
- `src/app/`: route Expo Router (auth, protected, tabs, dynamic, catch-all)
- `src/components/ui.tsx`: komponen reusable + theme
- `src/context.tsx`: sesi, profil, preferensi, draf lampiran, lifecycle
- `src/lib/`: REST API, SecureStore adapter, SQLite cache publik
- `src/services/orders.ts`: CRUD & RPC, upload
- `src/native/`: notifikasi & geofence
- `supabase/`: migration, seed, Edge Function
- `docs/`: materi mapping, panduan demo, laporan pengujian dan keterbatasan
- `tests/`: unit test fungsi murni Node.js

## 9. Troubleshooting
- Config Supabase belum diisi: cek nama `.env` (bukan `.env.txt`), URL dan public key, restart Metro.
- Invalid credentials: periksa email/password dan status confirmation.
- Profile kosong: periksa trigger `create_profile`; akun lama belum otomatis dibackfill.
- 401/403: periksa sesi, RLS, role, dan URL yang sama dengan database.
- Peta kosong pada build: key Google Maps dan SHA-1 harus sesuai.
- Push gagal: gunakan development build, package Firebase harus sama, EAS ID harus valid, cek FCM credentials. Jika Android menolak permission, buka pengaturan.
- Lokasi tidak tersedia: aktifkan GPS, berikan izin saat aplikasi digunakan, isi alamat manual pada form.
- Upload gagal: ukuran maksimum 5 MB; JPG, PNG, PDF. Order harus berupa draf milik akun.
- Periksa `docs/TEST_REPORT.md` untuk pengujian yang belum dilakukan. Jangan mengklaim production ready.

Dokumentasi resmi:
- https://docs.expo.dev/versions/v58.0.0/
- https://docs.expo.dev/push-notifications/push-notifications-setup/
- https://docs.expo.dev/versions/v58.0.0/sdk/location/
- https://supabase.com/docs/guides/auth/quickstarts/react-native
- https://supabase.com/docs/guides/database/postgres/row-level-security
