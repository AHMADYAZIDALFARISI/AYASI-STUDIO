# AYASI Broadcast Studio · beta 0.1
Console siaran MLBB untuk operator turnamen lokal. Satu proses Node.js melayani panel, output transparan dan database SQLite. Tidak ada npm install atau layanan internet yang diperlukan saat siaran.

## Mulai
1. Siapkan Node.js 24.x x64 dengan node:sqlite. Di Windows jalankan node -v di terminal. Jika Node tidak ada di PATH, Start.cmd juga menerima runtime/node.exe yang disiapkan sendiri. Runtime tidak dibundel.
2. Jika mengunduh kode publik, tambahkan media yang berhak Anda gunakan. Dengan Python 3, jalankan `python import.py "False MLBB Overlay Tool V5.1.zip"` di folder proyek untuk menyalin hanya gambar dan suara lokal. Paket pribadi sudah memuat media. Tanpa aset, gunakan label nama untuk simulasi.
3. Jalankan `node server.mjs` atau Start.cmd. Buka [panel](http://127.0.0.1:3000/). Masukkan PIN yang tampil di terminal. PIN acak berganti setiap server dimulai. Gunakan tombol PIN untuk memperbarui sesi.
4. OBS → Browser Source → URL [program](http://127.0.0.1:3000/air.html), 1920 × 1080. Pakai satu sumber yang sama lintas scene agar suara tidak ganda. Preview panel tidak memutar audio.
5. Untuk LAN tepercaya pilih LAN.cmd sebagai pengganti Start.cmd dan gunakan alamat IPv4 komputer server dengan port 3000. Jangan membuka akses internet. Port tetap 3000 untuk launcher. Tutup terminal dengan Ctrl+C setelah acara.

## Latihan pertama
- Tim → isi nama dan pemain, muat logo yang berbeda, Simpan tim. Untuk tim baru buat ID baru sebelum menyimpan. Ganti kedua peserta sebelum memulai draft. Pilih dua tim dari daftar sebelum mengunggah gambar.
- Aturan → pilih 10 atau 6 ban, BO ganjil, waktu dalam detik, Simpan. Klik Intro lalu Draft. Start menjalankan jam. Ketika nol, operator harus restart atau reset timer. Draft tanpa timer juga tersedia.
- Tekan / untuk mencari, Enter untuk preview pilihan teratas, Enter lagi untuk lock. Klik slot terisi untuk koreksi. Saat adjustment, pilih Swap pick lalu dua slot tim yang sama. Undo dan redo berlaku global.
- Live + OCR → aktifkan Live, masukkan skor dan Apply. Ada tombol baca satu kali dan mode otomatis. Simpan KDA, build dan foto di Tim, lalu pilih MVP sebelum Win. Win mengarsipkan game lalu menampilkan Victory. Tampilkan MVP atau History sebelum kembali ke Draft. Seri baru mengosongkan skor dan memindahkan game ke arsip.
- Tema & audio → geser preview atau ubah x/y, skala, warna dan volume 0–100. Apply menyimpan. Transition → scene menyimpan override untuk scene aktif. Simpan dahulu sebelum pindah tab. Clear mengosongkan program.
- Riwayat → Backup SQLite. Untuk pemulihan lengkap tutup server, salin folder data di tempat terpisah, lalu pulihkan salinan berkas backup ke data/studio.db beserta file PNG dari folder data. Jangan menghapus database awal sebelum verifikasi.

## Windows
AYASI.exe dan Setup.exe pada paket pribadi adalah launcher x64 unsigned dengan skrip pendamping, sehingga seluruh folder harus diekstrak. Start.cmd juga dapat dijalankan langsung. Install.cmd memasang salinan per pengguna ke %LOCALAPPDATA%/AYASI-Studio dan membuat shortcut desktop. Installer menolak menimpa instalasi lama. Untuk menghapus instalasi, cadangkan data lalu hapus folder instalasi dan shortcut. Pada GNU/Linux, `sh build.sh` dengan GCC x86-64 dan GNU ld yang mendukung i386pep menghasilkan kedua launcher.

## Pengujian dan batas beta
Jalankan `node test.mjs`, `node integration.mjs` dan `node smoke.mjs`. Lihat [catatan QA](docs/QA.md), [aturan dan operasi](docs/OPERATIONS.md) dan [arsitektur](docs/ENGINEERING.md).

- Belum lolos uji Windows, OBS nyata, ScoreSight nyata, ponsel, LAN fisik, beban 8 jam atau FPS perangkat target. Jangan langsung menggunakannya untuk final turnamen tanpa gladi bersih.
- ID/EN masih parsial. Filter role adalah label manual yang dapat dikoreksi. Ada 133 nama sesuai urutan katalog V5.1, termasuk ejaan sumber. Belum ada deteksi otomatis gambar hero. Waktu pertandingan dan statistik detail perlu verifikasi manual.
- Mode Auto memilih preset berdasarkan jumlah thread saat render. Belum ada pengendali FPS adaptif. Editor menggeser komposisi utuh. Belum ada editor tiap layer, shader 3D lengkap, tactical drawing, pengganti seluruh halaman legacy, pemetaan hotkey OBS lengkap, peran operator terpisah atau installer standalone dengan Node.
- Kode asli mengikuti Apache-2.0 sesuai LICENSE. Nama game dan karakter dimiliki pemegang hak masing-masing. Repo publik tidak menyertakan gambar, rekaman suara, profil ScoreSight, kredensial, data pengguna atau runtime.
