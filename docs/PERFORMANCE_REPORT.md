# Sprint 11 — Performance Optimization

Baseline dan hasil setelah optimasi belum diukur. Gunakan HP yang sama, mode build yang sama, network yang sama, versi data yang sama.

| Skenario | Metrik | Sebelum | Sesudah |
|---|---|---|---|
| Beranda terbuka | FPS/CPU/RAM | belum diukur | belum diukur |
| Scroll 100+ layanan/pesanan uji | FPS / frame drop | belum diukur | belum diukur |
| Ketik pencarian | render count | belum diukur | belum diukur |
| Navigasi home/detail 10x | RAM sebelum dan sesudah | belum diukur | belum diukur |
| Kamera buka/tutup 10x | RAM/CPU | belum diukur | belum diukur |
| Sensor dan GPS aktif/nonaktif | RAM/CPU | belum diukur | belum diukur |

Cara ukur: gunakan Android Studio Profiler (CPU/memory, development build debuggable), React Native DevTools profiler/render, performance monitor FPS jika tersedia. Rekam baseline di branch eksperimen tanpa memo/debounce, lalu bandingkan branch optimasi dengan skenario yang sama. Jangan mengubah branch final sebelum mencatat hasil. Ulangi 3 kali, catat median dan kondisi. 
Implementasi: React.memo pada card, useMemo pada list/filter, debounce 250ms, FlatList, expo-image banner, abort request saat blur, timer cleanup, listener AppState/auth/sensor/location/notification dilepas. Memo bukan jaminan render tidak terjadi; callback inline dan Context update masih bisa merender ulang. Belum ada pagination backend dan profiling nyata.
