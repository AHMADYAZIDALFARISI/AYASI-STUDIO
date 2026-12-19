# AYASI Broadcast Studio • Spesifikasi produk
Revisi keputusan 40.F • kode open source di AYASI-STUDIO dengan Apache-2.0. Media hanya di paket lokal.
Keputusan 01–10  A E D E C A E D E A
11–20  D D D D D D D E D B
21–30  D D D E E F G F+G E E
31–40  D+E J F E E K E D E F

Target utama ASUS VivoBook Go 14, Ryzen 3 7320U, RAM 8 GB bersama OBS. Penggunaan pribadi, kampus, komunitas dan jasa. Windows x64, operator desktop atau ponsel LAN, ID/EN, seluruh fungsi di lokasi tanpa internet. Render transparan 16:9 dari 720p sampai 4K, profil ringan 30 dan 60 adaptif. Hindari CDN, font remote, telemetry dan updater otomatis.

## Alur kerja
1. Registrasi tim dengan ID stabil, logo, pemain, lane, foto, cadangan dan pelatih. Jadwalkan grup, klasemen, single/double elimination dan playoff. Seri BO ganjil, tutup saat mayoritas tercapai.
2. Operator mengatur 6/10 ban atau urutan khusus, Global Ban off/display/own/both dan pengecualian. Fase berisi satu atau dua pilihan berbeda. Satu jam server per fase, nol menunggu operator. Fokus → preview lokal → lock. Koreksi slot dan undo selalu tunduk pada validasi. Swap pick hanya saat adjustment dalam tim. Pergantian sisi memindahkan seluruh identitas dan data tim. Logo saja membutuhkan konfirmasi, toast setelah commit dan undo.
3. Console menampilkan preview, koneksi, pencarian, filter role, hotkey dan log. OBS memakai output hanya baca. OCR harus ditinjau saat ragu, manual menang jika data bertabrakan. Data sasaran mencakup kill, gold, selisih dan grafik, objektif, waktu, KDA, item, MVP. OBS v5 mengatur scene, preview, sumber dan status.
4. Tema metallic minimal dengan preset dan editor drag, impor/ekspor. Gunakan portrait lokal dan motion kontekstual. Opening dan victory paling intens, gameplay paling tenang. Atur efek per kategori, transisi per scene, voice dan mixer. Simpan hasil sebelum reset, tautkan fearless ke ID tim.
## Arsitektur
Server Node 24, SQLite lokal, transaksi tunggal per perintah. UI JS modul tanpa build, HTTP untuk aksi dan SSE untuk perubahan. WebSocket untuk OBS. Simpan riwayat revisi agar dua operator tidak menimpa perubahan. Pisahkan aset dari data. Kunci akses operator, LAN opt-in. Backup harus bisa dipulihkan setelah restart. Prioritas P0 keabsahan draft dan pemulihan, P1 alur siaran, P2 visual lanjutan.
## Kriteria penerimaan
Tolak duplikat di semua jalur, termasuk koreksi dan dua klien bersamaan. Uji minimal 100 game, restart, putus sambung, audio, LAN p95 <100 ms, 8 jam OBS dan konsumsi sumber daya. Labeli kandidat sebagai beta sampai bukti Windows, OBS dan ScoreSight fisik tersedia. Catat selisih target di README.
