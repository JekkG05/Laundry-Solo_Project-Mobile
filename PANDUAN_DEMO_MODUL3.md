# Laundry Solo — Panduan Demo Pemrograman Mobile Modul 3

Berdasarkan Modul 3 (halaman 23–24), tugas demo dilakukan pada tema project kelompok
(melanjutkan project Modul 1–2), bukan mengubah aplikasi menjadi Anime Hunter.

## Fitur yang ditambahkan

Menu **Cuaca Kota Solo — Demo API Modul 3**. Halaman `src/app/weather.tsx` mengambil
cuaca dari Open-Meteo melalui GET request. Data merupakan data cuaca
kota, bukan harga atau status pesanan laundry. Koneksi internet diperlukan.

**Sumber API:** https://open-meteo.com/en/docs

## Peta materi → lokasi kode

| Kriteria | Lokasi | Bukti |
| --- | --- | --- |
| External API + Interface (10%) | `src/types/weather.ts` dan `src/services/weatherService.ts` | `fetch(SOLO_WEATHER_API)` mengirim HTTP GET; response JSON bertipe `OpenMeteoResponse`, diolah menjadi `SoloWeather` |
| Custom async (10%) | `src/utils/delay.ts` & `simulateConnection()` | Promise buatan sendiri dengan `setTimeout` |
| Pre-built async (10%) | `src/services/weatherService.ts` | `fetch()` dan `response.json()` |
| .then() (bagian 10%) | `src/app/weather.tsx` | `.then()` menerima hasil Promise dan memperbarui UI |
| resolve/reject (bagian 10%) | `simulateConnection()` | `resolve()` pada demo sukses; `reject()` jika tombol simulasi gagal |
| Penanganan error | `src/app/weather.tsx` | `.catch()` menampilkan pesan error, lalu pengguna bisa mencoba lagi |

Catatan: 10% Custom & Pre-built async adalah **satu kriteria** dalam modul,
dan 10% `.then()`, `resolve()`, `reject()` juga **satu kriteria**.

## Cara menjalankan

1. Ekstrak ZIP, buka folder `laundry-solo` di VS Code.
2. Jalankan `npm install`.
3. Jalankan `npx expo start --go`, lalu buka lewat Expo Go.
4. Untuk web: `npx expo start --web`.
5. Pada beranda, buka **Cuaca Solo — Demo API Modul 3**.
6. Tekan **Ambil Data Asli Lagi**, perlihatkan loading lalu data.
7. Tekan **Simulasi Gagal (reject)**, perlihatkan pesan error. Tekan **Ambil Data Asli Lagi** untuk pulih.

## Alur penjelasan saat demo

1. "Ini aplikasi Laundry Solo yang dilanjutkan dari modul sebelumnya."
2. "Saya menambah fitur cuaca Solo sebagai contoh pengambilan data dari server eksternal."
3. "Interface `OpenMeteoResponse` mengatur bentuk JSON dari API dan `SoloWeather` untuk data yang ditampilkan."
4. "Di `fetchSoloWeather()`, `fetch()` mengirim request GET, `await` menunggu response dan JSON."
5. "Saya menulis `simulateConnection()` menggunakan `new Promise`, `resolve` ketika sukses dan `reject` untuk simulasi gagal."
6. "Di `weather.tsx`, `.then()` menampilkan data, `.catch()` menangani kegagalan, dan `.finally()` mencatat bahwa proses selesai."

## Prediksi pertanyaan & jawaban singkat

**Apa perbedaan synchronous dan asynchronous?**
Synchronous berjalan berurutan dan menunggu langkah saat ini selesai. Asynchronous
memungkinkan kode lain lanjut saat operasi seperti fetch sedang diproses.

**Apa fungsi async dan await?**
`async` membuat fungsi mengembalikan Promise. `await` menunggu Promise menghasilkan
nilai sebelum kode berikutnya pada fungsi tersebut dijalankan.

**Apa itu Promise?**
Objek yang mewakili hasil operasi yang mungkin belum selesai. Hasil bisa fulfilled
(berhasil) atau rejected (gagal).

**Apa fungsi resolve dan reject?**
`resolve` menyelesaikan Promise dengan sukses; `reject` menolaknya dengan alasan/error.

**Apa fungsi .then() dan .catch()?**
`.then()` menangani hasil sukses; `.catch()` menangani rejection/error.

**Apa itu API, endpoint, dan JSON?**
API menjembatani komunikasi antarsistem. Endpoint adalah URL layanan.
JSON adalah format data yang dikirim sebagai respons.

**Apa beda data API cuaca dan data layanan?**
Data cuaca diambil dari **server Open-Meteo**. Data layanan masih lokal di
`src/data/services.ts`. Jadi hanya fitur cuaca yang merupakan API eksternal nyata.

**Mengapa memakai interface?**
Agar properti data yang digunakan TypeScript terdefinisi dengan jelas; pemeriksaan
sederhana runtime tetap dilakukan karena data server bisa tidak sesuai.

**Apa contoh custom dan pre-built async?**
Custom: `simulateConnection` / `delay`. Pre-built: `fetch`.

**Kalau internet mati?**
`fetch` bisa melempar error. UI menampilkan pesan kesalahan melalui `.catch()`.

## Latihan modifikasi untuk asisten (lakukan sendiri sebelum demo)

A. Ubah jeda simulasi dari 650 menjadi 1200 pada `src/services/weatherService.ts`,
lalu jelaskan bahwa 1000 ms = 1 detik.

B. Ubah pesan error simulasi pada `reject(new Error(...))` dan buktikan UI ikut berubah.

C. Tambah satu properti data, misalnya `wind_speed_10m`: tambah pada parameter
`current` URL, interface `OpenMeteoResponse.current`, `SoloWeather`, mapping
`fetchSoloWeather`, lalu tampilkan di `weather.tsx`. Pastikan API mengembalikan variabel
tersebut.

D. Tambah tombol "Coba lagi" yang memanggil `loadWeather(false)` (di versi ini
sudah disediakan tombol "Ambil Data Asli Lagi").

E. Ubah judul `Stack.Screen` untuk route `weather` di `_layout.tsx`.

## Catatan penting

- Codelab 1 dalam modul menggunakan *simulasi data anime*; itu berbeda dari **tugas pekan demo**.
- Fitur Modul 3 ini menggunakan API eksternal nyata sehingga dapat dinilai pada komponen demo.
- Kode disiapkan untuk dipelajari; uji semua layar langsung di perangkat sebelum demo.
- Modul melarang penggunaan AI pada code editor dan membuka modul saat demo.
