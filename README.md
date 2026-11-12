# Laundry Solo — Modul 3: Asynchronous & API Call

Ini adalah pengembangan project Laundry Solo (Modul 1–2) untuk tugas demo Modul 3.
Fitur lama dipertahankan. Tambahan: **Cuaca Kota Solo** dari Open-Meteo API.

## Menjalankan

```bash
npm install
npx expo start --go
```

Untuk web: `npx expo start --web`.

## Panduan demo dan lokasi kode

Lihat `PANDUAN_DEMO_MODUL3.md`.

## Penting

Layanan dan pemesanan laundry adalah simulasi lokal; data cuaca berasal dari API
Open-Meteo (butuh koneksi internet). Tombol Simulasi Gagal sengaja menolak Promise
untuk memperlihatkan `reject()` dan `.catch()` dan **tidak** mengirim request ke API.
