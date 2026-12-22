# Pemetaan materi
Status "Source" = implementasi telah ditulis, belum diuji pada runtime. "Sebagian" = belum lengkap. Status runtime seluruh fitur native/backend: Not Tested / Blocked. Modul PDF dibaca khususnya daftar isi, target dan tugas demo; PPT berupa gambar, belum diaudit seluruh slide Task satu per satu. Week 9 pada nama file berjudul Week 8. Week 1, 8 terpisah, 11, 15 tidak tersedia; tidak dibuat asumsi tugas tambahan.

| Sumber | Task/Codelab atau kriteria | Fitur | File/fungsi | Cara demo | Status |
|---|---|---|---|---|---|
| Week 2 | UI responsive/inclusive | Beranda, katalog, form, komponen | components/ui.tsx; services/index.tsx | ubah ukuran font, orientasi, cari layanan | Source |
| Week 3 | Auth, local data security | Login, register, session, biometrik | lib/supabase.ts; context.tsx; (auth); protected layout | login salah/benar, tutup aplikasi, logout | Source; reset custom scheme perlu build |
| Week 4 | Data model, HTTP REST, JSON | Katalog, checklist | types.ts; lib/api.ts; lib/catalog.ts | GET layanan, POST/PATCH/DELETE checklist | Source |
| Week 5 | JWT, bearer, protected API | REST header dan RLS | lib/api.ts; SQL migration | 2 akun, uji order beda akun dan tanpa JWT | Source |
| Week 6 | Reliable API | timeout 12s, loading/error, offline/cache, refresh | lib/api.ts, lib/catalog.ts, useLoad, ui, diagnostik | matikan internet, retry; simulasi 401/404/500 | Sebagian: retry manual; simulasi bukan respons server aktual |
| Week 7 | Sensors | X/Y/Z, shake refresh | orders.tsx; device-diagnostics.tsx | goyang HP, aktifkan sensor, keluar halaman | Source |
| Week 8 (file week9) | Async Todo List: GET, loading, POST, PATCH, error, refresh | Checklist laundry | checklist.tsx; services/orders.ts | tambah, centang, refresh, putus koneksi | Source |
| Week 10 | LBS, map, geofencing, optimasi | Lokasi penjemputan | location.tsx; native/geofence.ts; utils.distance | GPS, marker, radius, watch, stop | Source; background perlu build |
| Week 12 Sprint 10 Task 01 | Global state | nama, tema, lampiran | context.tsx, profile.tsx, home.tsx, settings.tsx | ubah nama; buka Beranda/Pengaturan | Source; field order form lokal |
| Week 12 Task 02 | Persistence | preferensi AsyncStorage, session SecureStore, SQLite | context.tsx, lib/supabase.ts, lib/catalog.ts | restart aplikasi; offline katalog | Source |
| Week 12 Task 03 | AppState | refresh on focus/active, pause sensors/location | context.tsx; hooks/useLoad.ts; orders, location | background/foreground | Source |
| Week 13 Sprint 11 Task 01 | Profiling baseline FPS/CPU/RAM | render counter & panduan ukur | device-diagnostics.tsx; PERFORMANCE_REPORT.md | rekam metrik perangkat | Blocked |
| Week 13 Task 02 | Optimize rendering | memo, useMemo, debounce, FlatList, image | ui.tsx, orders.tsx, services/index.tsx, home.tsx | scroll, cari layanan | Source; belum ada perbandingan hasil |
| Week 13 Task 03 | Prevent leak | cleanup subscriptions, timer, abort | useLoad, api, context, notifications, sensor, location | navigasi 10x, profiler | Source; perlu audit runtime |
| Week 14 Sprint 12 | Responsive, validation, configuration, release | assets, EAS profiles, package, scheme | app.config.ts, eas.json, RELEASE_CHECKLIST.md | preview APK dan regression test | Sebagian: belum build |
| Modul 1 p.45–46 | Codelab 1–5 (40%); function/loop 10%; type/array 10%; inline/external style 10%; tanya 15%; live code 15% | UI, pricing, ringkasan admin, FlatList | utils.ts, types.ts, ui.tsx, home.tsx | ubah rumus, data dan style | Source; codelab live harus dilakukan sendiri |
| Modul 2 p.42–43 | Codelab 1–2 (40%); state/effect 10%; push/back/+1 10%; layout 10%; tanya 15%; live 15% | navigasi tab/dynamic/catch-all, ref, context, memo | app/**, order/create, orders | push detail, back, setParams, replace | Source; dismiss/dismissAll tidak diterapkan eksplisit |
| Modul 3 p.23–24 | Codelab 1 (40%); external API/interface 10%; async 10%; then/resolve/reject 10%; tanya/live 15% masing-masing | REST dan checklist | lib/api.ts, services/orders.ts, utils.ts | tunjuk response, async & then | Source |
| Modul 4 p.33–35 | Codelab 1–5: SecureStore, Cloud, Auth, Guard, CRUD/RLS | token, Supabase, auth routes, ownership | lib/supabase.ts, context, layouts, migration | login, restart, 2 akun, edit/hapus draf | Source |
| Modul 5 p.46–47 | Codelab 1–3 (40%); library modul 10%; library tambahan 10%; PDF 5–10 halaman 10%; tanya/live 15% masing-masing | GPS, camera, doc picker, sensor/haptic/biometric | location, camera, create, orders | izin, foto ulang, pilih file, refresh | Source; PDF disertakan |
| Modul 6 p.26–27 | Codelab 1–3 (30%); local/scheduled 5%; token 5%; remote 10%; routing 15%; tanya 15%; live 20% | pengingat, cancel, token, deep link, center, Edge Function | native/notifications.tsx, notifications.tsx, send-order-push | instan, jadwal, cancel, tap, remote | Sebagian; receipt/retry durable belum ada |

## Keputusan dan kekurangan
- Schema disederhanakan: role ada di profiles (column grants melindungi); metadata lampiran hanya path pada orders; alamat, outlets, order_history, laundry_checklist memakai nama ringkas. Order ID sekaligus idempotency key dan nomor tampilan LS-8 karakter. Tidak semua kolom contoh prompt diadopsi.
- Satu layanan per order, biaya jemput Rp5.000, diskon 0, bayar di outlet. Status admin dipilih sesuai jenis layanan secara manual. Belum ada payment gateway, upload avatar, penjadwalan UI kalender native, atau harga promo. Jadwal input ISO, lokasi outlet contoh Solo.
- Belum ada PUT karena Supabase PostgREST menggunakan PATCH untuk update. Draf order menggunakan RPC untuk menjaga harga/status. Tidak ada login dummy. Tidak ada offline order mutation; hanya katalog publik offline.
- Pengingat dapat dibuat/cancel berdasarkan ID; perubahan jadwal menghapus reminder lama, pengguna menjadwalkan ulang manual. Push ticket dikembalikan, receipt polling dan token invalid dari receipt belum ditangani. Background event tersimpan, belum memicu OS notification otomatis.
- UI belum diuji screenshot perangkat; map, camera, biometric, SDK dependencies, cold-start dan native build perlu verifikasi. Profile image ikon lokal, gambar layanan berupa ikon. No production readiness claim.
