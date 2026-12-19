# QA • 19 Desember 2026
Lihat results.txt untuk satu run Linux x64 Node 24.24.0. Angka tidak mengukur performa Windows. Tidak ada klaim tanpa bug.

| Masalah | Perbaikan | Bukti dan batas |
|---|---|---|
| Ban lalu pick, pick ganda dan ban ganda | Satu daftar ID per game, cek global sebelum commit | test.mjs, 12 kombinasi Minotaur pada dua format |
| Duplikasi saat koreksi atau dua operator | Validasi seluruh slot dan revisi server | test.mjs dan integration.mjs, 200 / 409 |
| Swap lintas tim | Hanya sesama P atau sesama Q pada adjustment | Uji lintas tim pada 120 draft |
| Logo berpindah tanpa info | Konfirmasi, feedback setelah commit, undo dan animasi | API swap dan undo diuji, perlu inspeksi toast langsung |
| Timer nol | Tolak lock setelah tenggat sampai operator bertindak | Jam sintetis |
| Hilang saat restart | SQLite dengan full sync, backup dan pemulihan revisi | Restart normal lolos, cabut daya belum diuji |
| Koneksi putus | SSE mengirim ulang snapshot | Snapshot dan event diuji, gangguan Wi-Fi nyata belum diuji |
| Hasil OCR aneh | Dua bacaan dan batas perubahan | Fixture sintetis, belum ada pembuktian OCR nyata |

smoke.mjs memakai DOM tiruan dan menguji pembuatan markup. Tidak menguji klik, layout, kompatibilitas CEF, audio, shader atau frame pacing. Launcher diperiksa melalui header PE, tabel impor dan disassembly. Belum diuji menjalankan proses di Windows.

## Checklist sebelum produksi
1. Jalankan di Windows x64 menggunakan folder berisi spasi. Coba EXE, CMD, instalasi dan shortcut desktop. Pastikan PIN tersedia. Buka 2 panel dan 1 program.
2. Uji enam dan sepuluh ban. Coba Minotaur ban lalu pick, pick ganda di QQ, swap lintas tim, koreksi, restart timer nol, undo dan pergantian sisi setelah game. Catat log jika ada state tidak cocok.
3. Upload dua logo dan roster panjang. Batalkan swap, lakukan swap dan undo. Pastikan toast hanya di operator. Uji HP dan 720p, 1080p, 1440p dan 4K.
4. Kalibrasi ScoreSight. Bandingkan manual dengan setidaknya satu rekaman game. Lepaskan OCR, putus LAN, sambungkan kembali. Uji OBS Studio Mode, ganti sumber, konfirmasi live dan pantau audio.
5. Jalankan 8 jam bersama OBS di ASUS RAM 8 GB. Catat p95 aksi sampai program, CPU, memori, ukuran database, frame render tertinggal dan kehilangan frame. Target LAN p95 <100 ms. Coba 30 lalu 60 FPS. Hentikan pemakaian produksi bila ada duplikasi, hilang data, penggunaan memori terus naik atau overlay membeku.
