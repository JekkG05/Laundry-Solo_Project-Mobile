# Problem Specification Document — Notifikasi
Masalah: pelanggan perlu diingatkan jadwal dan mengetahui perkembangan pesanan tanpa selalu membuka aplikasi.
Input: user session sah, orderId UUID opsional, delay detik positif, permission, EAS project ID, token perangkat, status dari admin.
Output: identifier jadwal, notifikasi sistem, catatan notifikasi cloud, halaman detail sesuai order.
Aturan: local instant menggunakan trigger null, scheduled menggunakan TIME_INTERVAL; simpan ID dalam scheduler OS; cancel satu ID tidak menghapus jadwal lain; batal order menghapus reminder terkait. Admin saja dapat mengubah status/mengirim push; server mengecek role dan mengambil token milik pemilik order. Payload tidak mengandung data sensitif. Deep link hanya membuka order yang lolos RLS.
Alur: permission -> channel -> schedule/register -> OS/Expo -> tap -> session restore -> validasi UUID -> query ownership -> navigasi.
Gagal: izin ditolak, device tidak tersedia, EAS/FCM belum benar, jaringan mati, payload invalid, akun lain, token kedaluwarsa. Tampilkan pesan error, jangan buat session palsu.
Uji: instan, 60 detik, cancel satu, cancel semua, jadwal ulang manual, push remote, foreground/background/cold start, tap order ID valid/invalid/akun lain. Catat actual. Belum ada receipt polling durable.
