<p align="center">
  <img src="docs/assets/docs/con-header.svg" width="100%" alt="Contributing — WargaKITA" />
</p>

> **Catatan Lisensi:** Repository ini bersifat **proprietary** (`LICENSE`). Perubahan kode, aset, dan dokumentasi hanya diperuntukkan bagi pemilik dan kontributor yang telah mendapat izin tertulis dari [`itsmefsw`](https://github.com/itsmeferry).

## 1. Prinsip Pengembangan WargaKITA

- **Parity Preview = APK (CSS Murni):** Semua aturan ukuran, posisi, radius, padding, dan visibility komponen UI baru wajib ditulis dengan **CSS murni** di blok `<style>` `index.html`, bukan class Tailwind arbitrer, agar tampilan WebView offline APK identik dengan preview browser.
- **Sinkronisasi Dua File Utama:** Setiap perubahan pada `index.html` wajib disinkronkan ke `android/app/src/main/assets/wargakita.html` dengan tetap mempertahankan bridge `WKNative`, `NAWAK_AUDIO`, aset WebP/mata putih NawakAi, dan vendor offline.
- **Kepatuhan Versioning:** Ikuti aturan **rollover `0–10`** dan `versionCode +1` linear di [VERSIONING.md](VERSIONING.md). Jangan menampilkan `VC N` di dalam UI aplikasi.
- **Jaga Screenshot & Arsip:** Jangan menghapus screenshot di `docs/screenshots/` atau riwayat audit di `docs/security/` dan `docs/project/CHANGELOG.md` saat memperbarui dokumentasi.

## 2. Standar Alur Kerja & Commit

<p align="center">
  <img src="docs/assets/docs/con-workflow-table.svg" width="100%" alt="Standar Alur Kerja & Commit WargaKITA" />
</p>

1. Pastikan bekerja dari branch `main` terbaru atau branch fitur terpisah.
2. Perbarui `CHANGELOG.md` dan `README.md` terlebih dahulu sebelum melakukan bump versi rilis.
3. Validasi sintaks JS inline `<script>` pada `index.html` & `android/app/src/main/assets/wargakita.html` sebelum commit.
4. Sertakan versi & `versionCode` pada pesan commit rilis: `<type>(<scope>): <ringkasan> (vX.Y.Z / VC N)`.

## 3. Daftar Periksa Dokumentasi

- Gunakan gaya visual **Samudra Blue** (`viewBox="0 0 640 ..."` pada aset SVG) agar rapi di GitHub Mobile maupun Desktop.
- Pastikan tidak ada data pribadi warga, nomor HP asli, NIK/KK, atau API key rahasia pada screenshot, contoh, maupun file Markdown.
