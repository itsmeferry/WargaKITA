<p align="center">
  <img src="android/app/src/main/res/mipmap-xxxhdpi/ic_launcher.png" alt="Logo resmi WargaKITA" width="108" />
</p>

<p align="center">
  <img src="docs/branding/readme/header.svg" alt="WargaKITA — Satu Aplikasi, Lingkungan Lebih Tertata." width="100%" />
</p>

<p align="center">
  <strong>Platform digital multi-tenant untuk administrasi warga, iuran tahunan, kas RT transparan, agenda lingkungan, dan asisten cerdas NawakAI.</strong>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/VERSION-v2.1.2%20%7C%20VC%2063-1d4ed8?style=for-the-badge&amp;labelColor=0F172A" alt="Version v2.1.2 (VC 63)" />
  <img src="https://img.shields.io/badge/ANDROID-17%20%7C%20API%2037-1d3d61?style=for-the-badge&amp;labelColor=0F172A" alt="Android 17 API 37" />
  <img src="https://img.shields.io/badge/DESIGN-MATERIAL%203%20%E2%80%A2%2010%20PALET-0284c7?style=for-the-badge&amp;labelColor=0F172A" alt="Material 3 Expressive 10 Palet" />
  <img src="https://img.shields.io/badge/PLATFORM-ANDROID%20%2B%20WEB%20PWA-2563eb?style=for-the-badge&amp;labelColor=0F172A" alt="Android and Web PWA" />
  <img src="https://img.shields.io/badge/LANGUAGES-10%20BAHASA-1e40af?style=for-the-badge&amp;labelColor=0F172A" alt="10 Bahasa" />
</p>

<p align="center">
  <a href="#tentang-wargakita"><img src="docs/branding/readme/nav-tentang.svg" alt="Tentang" height="30" /></a>
  <a href="#1-tab-1--dashboard--pusat-kendali"><img src="docs/branding/readme/nav-dashboard.svg" alt="01 Dashboard" height="30" /></a>
  <a href="#2-asisten-cerdas--nawakai"><img src="docs/branding/readme/nav-nawakai.svg" alt="02 NawakAI" height="30" /></a>
  <a href="#3-tab-2--data-warga"><img src="docs/branding/readme/nav-warga.svg" alt="03 Data Warga" height="30" /></a>
  <a href="#4-tab-3--data-kk--iuran-tahunan"><img src="docs/branding/readme/nav-iuran.svg" alt="04 Iuran &amp; KK" height="30" /></a>
  <a href="#5-tab-4--kas-rt--pelaporan-petugas"><img src="docs/branding/readme/nav-kas.svg" alt="05 Kas RT" height="30" /></a>
  <a href="#6-tab-5--lainnya-10-palet-tema--update-in-app"><img src="docs/branding/readme/nav-tema.svg" alt="06 Tema" height="30" /></a>
  <a href="#7-panel-khusus-developer--14-hak-akses-granular"><img src="docs/branding/readme/nav-developer.svg" alt="07 Developer" height="30" /></a>
  <a href="#8-matriks-hak-akses--arsitektur-sistem"><img src="docs/branding/readme/nav-arsitektur.svg" alt="08 Arsitektur" height="30" /></a>
</p>

---

<p align="center"><img src="docs/branding/readme/overview.svg" alt="Tentang WargaKITA" width="100%" /></p>

## Tentang WargaKITA

**WargaKITA** adalah aplikasi manajemen RT/RW modern yang menyatukan seluruh kebutuhan pengurus dan warga dalam satu ruang kerja yang rapi dan aman. Mulai dari direktori keluarga (KK) berurutan baku, pengelolaan iuran tahunan lintas periode dengan pelunasan otomatis FIFO, pencatatan kas dan laporan PDF/PNG siap cetak, kalender kegiatan dan jadwal ronda, hingga siaran info real-time. Dilengkapi **NawakAI** yang siap membantu merangkum kas, mengecek tunggakan, membaca lampiran dokumen, dan menyusun draf pengumuman WhatsApp dalam hitungan detik—mendukung banyak lingkungan RT (**RT 17**, **RT 15**, dan siap diperluas) dalam satu platform dengan 10 pilihan palet Material You dan 10 bahasa.

<p align="center"><img src="docs/branding/readme/tagline-card.svg" alt="4 Pilar WargaKITA" width="100%" /></p>

### Rilis Terbaru — v2.1.2 (VC 63)
- **Palet Warna Baru — Burgundy Klasik:** Menambahkan palet `burgundy_klasik` dari NawakAi lengkap dengan badge pill **`BARU`** (CSS murni) sehingga menu **Tema &amp; Mode Tampilan** kini berisi **10 pilihan** dalam grid **5×2** simetris.

<details>
<summary><strong>Lihat ringkasan rilis sebelumnya (v2.0.0 – v2.1.1)</strong></summary>

- **v2.1.1 (VC 62):** Perbaikan permanen CSS murni NawakAI (Preview = APK), pill lampiran di dalam kapsul chatbox, dan port 6 skill konteks/riwayat/dokumen dari `itsmeferry/NawakAi`.
- **v2.1.0 (VC 61):** Audio/TTS Native Android (`WKNative`), compact dynamic toast, timeline event-driven ala Gemini, auto-hide carousel &amp; scroll button, serta aturan rollover versi `0–10` (`VERSIONING.md`).
- **v2.0.10 (VC 60):** Hotfix CSS murni WebView offline APK, chip sapaan `Konsep C+`, rail timeline presisi, dan perluasan regex `smart_image`.
- **v2.0.9 (VC 59):** Floating transparent header &amp; composer + soft edge fade, beranda M3 Expressive, auto-dock `4.5s`, dan dynamic splash.
- **v2.0.8 (VC 58):** Hybrid engine SSE + sanitasi NIK/KK/HP, switcher `RT 17 ↔ RT 15`, dan auto-updater APK dengan progress bar `0–100%`.
- **v2.0.0 – v2.0.7 (VC 50–57):** Arsitektur multi-tenant `TENANT_REGISTRY`, rebrand `com.wargakita.fsw`, maskot WebP &amp; mata putih NawakAi, 10 bahasa i18n, dan floating pill navbar modern.

</details>

---

## 1. Tab 1 — Dashboard &amp; Pusat Kendali

<p align="center"><img src="docs/branding/readme/section-01-dashboard.svg" alt="01 — Dashboard &amp; Pusat Kendali" width="100%" /></p>

<p align="center">
  <img src="docs/screenshots/dash_desktop.jpg" width="880" alt="Desktop Navigation Rail &amp; Dashboard Dark Mode" />
</p>
<p align="center">
  <img src="docs/screenshots/dash_1.jpg" width="170" alt="Dashboard KPI &amp; Grafik 6 Bulan" />
  <img src="docs/screenshots/dash_2.jpg" width="170" alt="Kalender Kegiatan Warga &amp; Ulang Tahun" />
  <img src="docs/screenshots/dash_3.jpg" width="170" alt="Kartu Ucapan Ulang Tahun" />
  <img src="docs/screenshots/dash_4.jpg" width="170" alt="Pusat Notifikasi Info Warga &amp; Approval" />
  <img src="docs/screenshots/dash_5.jpg" width="170" alt="Siarkan Info Warga Real-Time" />
</p>

<p align="center">
  <img src="docs/branding/readme/sub-1-1.svg" alt="1.1 Ringkasan KPI &amp; Grafik Tren 6 Bulan" width="100%" /><br/>
  <img src="docs/branding/readme/sub-1-2.svg" alt="1.2 Kalender Kegiatan Warga &amp; Jadwal Ronda" width="100%" /><br/>
  <img src="docs/branding/readme/sub-1-3.svg" alt="1.3 Kartu Ucapan Ulang Tahun" width="100%" /><br/>
  <img src="docs/branding/readme/sub-1-4.svg" alt="1.4 Pusat Notifikasi &amp; Siaran Info Warga Real-Time" width="100%" />
</p>

---

## 2. Asisten Cerdas — NawakAI

<p align="center"><img src="docs/branding/readme/section-02-nawakai.svg" alt="02 — Asisten Cerdas NawakAI" width="100%" /></p>

<p align="center">
  <img src="docs/screenshots/nawak_1.jpg" width="170" alt="Beranda Cepat NawakAI" />
  <img src="docs/screenshots/nawak_2.jpg" width="170" alt="Ringkasan Kas RT" />
  <img src="docs/screenshots/nawak_3.jpg" width="170" alt="Cek Tunggakan &amp; Rincian Iuran" />
  <img src="docs/screenshots/nawak_4.jpg" width="170" alt="Data Janda RT 17" />
  <img src="docs/screenshots/nawak_5.jpg" width="170" alt="Jadwal Ronda Malam" />
</p>
<p align="center">
  <img src="docs/screenshots/nawak_6.jpg" width="170" alt="Menu Lampiran +" />
  <img src="docs/screenshots/nawak_7.jpg" width="170" alt="Export Data Warga 4 Format" />
  <img src="docs/screenshots/nawak_8.jpg" width="170" alt="Briefing Harian Cerdas" />
  <img src="docs/screenshots/nawak_9.jpg" width="170" alt="Draft Pengumuman WA" />
</p>

### Sub-Menu &amp; Kemampuan Operasional NawakAI

| Sub-Fitur NawakAI | Contoh Perintah / Aksi Nyata | Fungsi &amp; Kegunaan Utama |
| :--- | :--- | :--- |
| **2.1 Beranda Cepat &amp; Tombol Aksi** (`nawak_1.jpg`) | Ketuk kartu *Ringkasan Kas*, *Cek Tunggakan*, *Data Janda*, *Export Warga*, atau chip *Briefing Hari Ini*, *Kartu Ultah*, *Pengumuman WA* | Jalan pintas 1 ketuk untuk memantau data RT terpenting tanpa mengetik dari awal, disertai tombol reset percakapan dan sakelar suara TTS. |
| **2.2 Analitik Kas &amp; Tunggakan Real-Time** (`nawak_2.jpg`, `nawak_3.jpg`) | `"Ringkasan kas & pemasukan RT bulan ini"`, `"Siapa saja KK yang belum lunas bulan ini?"` | Menghitung otomatis Saldo Awal, Pemasukan/Pengeluaran Approved, Pending Approval, serta mengelompokkan KK status **Lunas**, **Sebagian**, dan **Belum Bayar**. |
| **2.3 Direktori Khusus &amp; Jadwal Ronda** (`nawak_4.jpg`, `nawak_5.jpg`) | `"Ada berapa janda di RT 17?"`, `"Jadwal ronda malam regu 1"` | Menyaring daftar KK Janda (*Wajib Rukem* vs *Bayar Penuh*), menampilkan daftar personel regu ronda + personel Kost tambahan lengkap beserta jam wajib jaga. |
| **2.4 Briefing Harian &amp; Audit Data** (`nawak_8.jpg`) | `"Briefing hari ini"`, `"Audit kebersihan NIK & data warga"` | Merangkum kondisi kas, transaksi menunggu ACC, tingkat kepatuhan iuran, jadwal ronda terdekat, daftar ulang tahun hari ini, hingga deteksi data warga tanpa NIK 16 digit. |
| **2.5 Pembuat Draft Pengumuman WA &amp; Surat** (`nawak_9.jpg`) | `"Buatkan draft pengumuman WA kerja bakti Minggu pagi"`, `"Buat surat pengantar domisili"` | Menyusun teks pengumuman WhatsApp terstruktur (*Acara, Kerja Bakti, Tahlil, Berita Duka/Lelayu, Iuran*) maupun draf surat pengantar RT dengan memori revisi multi-turn. |
| **2.6 Pembaca Lampiran `+` &amp; OCR Lokal** (`nawak_6.jpg`) | Lampirkan lewat *Foto, Kamera, File, Google Drive* | Membaca struk belanja/nota, gambar KTP/KK, PDF hingga 10 halaman (*Tesseract.js OCR*), Excel/CSV/ODS, dan Word `.docx` untuk diringkas, dicatat ke kas, atau diimpor anti-duplikat. |
| **2.7 Export Data Warga 4 Format &amp; Filter** (`nawak_7.jpg`) | `"Export warga ke PDF/Excel"`, centang kolom &amp; status | Memilih kolom spesifik (*No, Alamat, No. KK, NIK, Hubungan, Tgl Lahir, No. HP, Status*) dan filter 6 status warga ke **PNG, Excel, Word `.docx`, dan PDF**. |
| **2.8 NLU 5 Lapis, Voice Input &amp; Eksekusi Aksi** | Bahasa gaul/dialek Malangan (`"kas saiki"`, `"sopo drg byr"`), perintah suara | Koreksi typo *Damerau-Levenshtein (≤ 2)*, disambiguasi nama ganda, perekam suara *14-bar waveform* inline, TTS native Android (`WKNative`), serta 6 skill konteks/riwayat dari NawakAi. |

---

## 3. Tab 2 — Data Warga

<p align="center"><img src="docs/branding/readme/section-03-data-warga.svg" alt="03 — Data Warga" width="100%" /></p>

<p align="center">
  <img src="docs/screenshots/warga_1.jpg" width="170" alt="Direktori Data Warga" />
  <img src="docs/screenshots/warga_2.jpg" width="170" alt="Filter Status &amp; Agama" />
  <img src="docs/screenshots/warga_3.jpg" width="170" alt="Tambah Warga Baru" />
</p>
<p align="center">
  <img src="docs/screenshots/warga_4.jpg" width="170" alt="Tambah Anggota KK Terdaftar" />
  <img src="docs/screenshots/warga_5.jpg" width="170" alt="Tinjau &amp; Edit Data Warga" />
  <img src="docs/screenshots/warga_6.jpg" width="170" alt="Filter Meninggal Dunia" />
</p>

<p align="center">
  <img src="docs/branding/readme/sub-3-1.svg" alt="3.1 Direktori Terurut Baku &amp; Mode Sortir" width="100%" /><br/>
  <img src="docs/branding/readme/sub-3-2.svg" alt="3.2 Pencarian &amp; Filter Multi-Kategori" width="100%" /><br/>
  <img src="docs/branding/readme/sub-3-3.svg" alt="3.3 Pendaftaran Warga Baru &amp; Tambah Anggota KK" width="100%" /><br/>
  <img src="docs/branding/readme/sub-3-4.svg" alt="3.4 Tinjau, Sunting &amp; Sensor NIK Otomatis" width="100%" />
</p>

---

## 4. Tab 3 — Data KK &amp; Iuran Tahunan

<p align="center"><img src="docs/branding/readme/section-04-iuran.svg" alt="04 — Data KK &amp; Iuran Tahunan" width="100%" /></p>

<p align="center">
  <img src="docs/screenshots/kk_1.jpg" width="170" alt="Daftar KK &amp; Progres Iuran" />
  <img src="docs/screenshots/kk_2.jpg" width="170" alt="Filter Cepat Menunggak" />
  <img src="docs/screenshots/kk_3.jpg" width="170" alt="Detail KK &amp; Anggota" />
  <img src="docs/screenshots/kk_4.jpg" width="170" alt="Tunggakan Manual Beda Tahun" />
</p>
<p align="center">
  <img src="docs/screenshots/kk_5.jpg" width="170" alt="Catat Pembayaran &amp; Cicilan FIFO" />
  <img src="docs/screenshots/kk_6.jpg" width="170" alt="QRIS Layar Penuh DANA" />
  <img src="docs/screenshots/kk_7.jpg" width="170" alt="Filter Kategori Janda" />
</p>

<p align="center">
  <img src="docs/branding/readme/sub-4-1.svg" alt="4.1 Navigasi Periode Lintas Tahun &amp; 4 Kartu Filter Cepat" width="100%" /><br/>
  <img src="docs/branding/readme/sub-4-2.svg" alt="4.2 Detail KK, Pengingat WA &amp; Tunggakan Manual Beda Tahun" width="100%" /><br/>
  <img src="docs/branding/readme/sub-4-3.svg" alt="4.3 Pembayaran Cicilan FIFO &amp; QRIS Layar Penuh" width="100%" />
</p>

---

## 5. Tab 4 — Kas RT &amp; Pelaporan Petugas

<p align="center"><img src="docs/branding/readme/section-05-cash-rt.svg" alt="05 — Kas RT &amp; Pelaporan Petugas" width="100%" /></p>

<p align="center">
  <img src="docs/screenshots/cash_1.jpg" width="170" alt="Saldo Kas Approved &amp; KPI" />
  <img src="docs/screenshots/cash_2.jpg" width="170" alt="Grafik Donat Material You" />
  <img src="docs/screenshots/cash_3.jpg" width="170" alt="Laporan Kas Bulanan PDF" />
  <img src="docs/screenshots/cash_4.jpg" width="170" alt="Riwayat Transaksi Detail" />
</p>
<p align="center">
  <img src="docs/screenshots/cash_5.jpg" width="170" alt="Detail Transaksi &amp; Bukti Nota" />
  <img src="docs/screenshots/cash_6.jpg" width="170" alt="Catat Pemasukan Kas" />
  <img src="docs/screenshots/cash_7.jpg" width="170" alt="Catat Pengeluaran Kas" />
</p>

<p align="center">
  <img src="docs/branding/readme/sub-5-1.svg" alt="5.1 Kartu Saldo &amp; Edit Saldo Awal" width="100%" /><br/>
  <img src="docs/branding/readme/sub-5-2.svg" alt="5.2 Grafik Donat Material You" width="100%" /><br/>
  <img src="docs/branding/readme/sub-5-3.svg" alt="5.3 Laporan Kas Bulanan &amp; Per Petugas PDF" width="100%" /><br/>
  <img src="docs/branding/readme/sub-5-4.svg" alt="5.4 Riwayat Transaksi, Catat Kas &amp; Approval" width="100%" />
</p>

---

## 6. Tab 5 — Lainnya, 10 Palet Tema &amp; Update In-App

<p align="center"><img src="docs/branding/readme/section-06-pengaturan.svg" alt="06 — Lainnya, 10 Palet Tema &amp; Update" width="100%" /></p>

<p align="center">
  <img src="docs/screenshots/lain_1.jpg" width="170" alt="Edit Profil Akun" />
  <img src="docs/screenshots/lain_2.jpg" width="170" alt="Laporan Multi-PNG 1 Bulan" />
  <img src="docs/screenshots/lain_3.jpg" width="170" alt="Rekap Kas &amp; Export Excel" />
  <img src="docs/screenshots/lain_8.jpg" width="170" alt="Info Aplikasi &amp; Update APK" />
</p>
<p align="center">
  <img src="docs/screenshots/lain_4.jpg" width="170" alt="Tema Terang Samudra" />
  <img src="docs/screenshots/lain_5.jpg" width="170" alt="Tema Gelap Zamrud" />
  <img src="docs/screenshots/lain_6.jpg" width="170" alt="Tema Gelap Violet" />
  <img src="docs/screenshots/lain_7.jpg" width="170" alt="Tema Terang Koral" />
</p>

<p align="center">
  <img src="docs/branding/readme/sub-6-1.svg" alt="6.1 Profil Akun &amp; Pengaturan Sandi" width="100%" /><br/>
  <img src="docs/branding/readme/sub-6-2.svg" alt="6.2 Laporan Keuangan 1 Bulan &amp; Rekap Kas Tahunan" width="100%" /><br/>
  <img src="docs/branding/readme/sub-6-3.svg" alt="6.3 Import/Export Excel &amp; Log Aktivitas" width="100%" /><br/>
  <img src="docs/branding/readme/sub-6-4.svg" alt="6.4 Tema Material You (10 Palet 5×2) &amp; 10 Bahasa" width="100%" /><br/>
  <img src="docs/branding/readme/sub-6-5.svg" alt="6.5 Info Aplikasi &amp; Pengunduh APK Dalam Aplikasi" width="100%" />
</p>

---

## 7. Panel Khusus Developer &amp; 14 Hak Akses Granular

<p align="center"><img src="docs/branding/readme/section-07-developer.svg" alt="07 — Panel Khusus Developer" width="100%" /></p>

<p align="center">
  <img src="docs/screenshots/dev_1.jpg" width="170" alt="Panel Khusus Developer" />
  <img src="docs/screenshots/dev_2.jpg" width="170" alt="Daftar Akun User Login" />
  <img src="docs/screenshots/dev_3.jpg" width="170" alt="Tambah Akun User Baru" />
</p>
<p align="center">
  <img src="docs/screenshots/dev_4.jpg" width="170" alt="14 Centang Hak Akses Granular" />
  <img src="docs/screenshots/dev_5.jpg" width="170" alt="Ubah Password User" />
  <img src="docs/screenshots/dev_6.jpg" width="170" alt="Reset Data Periode Berjalan" />
</p>

<p align="center">
  <img src="docs/branding/readme/sub-7-1.svg" alt="7.1 Kelola User Login &amp; 14 Centang Izin Granular" width="100%" />
</p>

| No | Hak Akses (`custom_permissions`) | No | Hak Akses (`custom_permissions`) |
| :---: | :--- | :---: | :--- |
| 1 | Lihat Data Warga &amp; KK (`canViewWarga`) | 8 | Edit Saldo Awal Kas (`canEditOpening`) |
| 2 | Tambah Warga Baru (`canAddWarga`) | 9 | Kelola Agenda Resmi RT (`canEditCalendar`) |
| 3 | Edit Data Warga &amp; Alamat (`canEditWarga`) | 10 | Siarkan Info Warga Real-Time (`canBroadcastInfo`) |
| 4 | Hapus Data Warga (`canDeleteWarga`) | 11 | Edit Kartu Ucapan Ulang Tahun (`canEditBirthdayCard`) |
| 5 | Catat Pembayaran Iuran (`canPay`) | 12 | Tunggakan Manual Beda Tahun (`canManageManualArrears`) |
| 6 | Catat Transaksi Kas RT (`canCash`) | 13 | Unduh Laporan PDF / PNG / Excel (`canExportReports`) |
| 7 | Approval Kas / ACC &amp; Tolak (`canApprove`) | 14 | Lihat NIK Penuh Tanpa Sensor (`canUnmaskNik`) |

<p align="center">
  <img src="docs/branding/readme/sub-7-2.svg" alt="7.2 Ubah Password User &amp; Reset Periode" width="100%" />
</p>

---

## 8. Matriks Hak Akses &amp; Arsitektur Sistem

<p align="center"><img src="docs/branding/readme/section-08-arsitektur.svg" alt="08 — Matriks Hak Akses &amp; Arsitektur" width="100%" /></p>

| Role Database | Cakupan Akun | Warga (Lihat/Tambah/Edit/Hapus) | Bayar Iuran &amp; Kas RT | Approval Kas | Tunggakan Manual | Siaran Info &amp; Edit Ultah | Agenda &amp; Saldo Awal | Unduh Laporan | Lihat NIK Penuh | Panel Developer |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **Developer Admin** | Akun developer berwenang | Penuh | Auto-Approved | Ya | Ya | Ya | Penuh | Ya | Ya | Ya |
| **Pak RT** | Akun Ketua RT | Penuh | Auto-Approved | Ya | Ya | Ya | Penuh | Ya | Ya | Tidak |
| **Wakil RT** | Akun Wakil RT | Lihat, Tambah, Hapus | Tidak | Ya | Ya | Ya | Agenda saja | Ya | Tidak | Tidak |
| **Bendahara RT** | Akun petugas bendahara | Lihat saja | Pending Approval | Tidak | Ya | Tidak | Tidak | Ya | Tidak | Tidak |
| **Sekretaris RT** | Akun sekretaris | Lihat &amp; Tambah | Tidak | Tidak | Tidak | Tidak | Tidak | Ya | Ya | Tidak |

### Arsitektur Teknis
1. **Autentikasi, RLS &amp; Migrasi Terstruktur (`supabase/005`–`015`):** Login Supabase Auth + proteksi *Row Level Security (RLS)* melalui `user_has_permission()`, view berkeamanan `security_invoker = true` (`v_residents_kk_ordered`), konsolidasi tagihan tahunan FIFO, serta hardening RPC (`015`).
2. **Backend Express &amp; WebSocket (`server.ts` + Supabase Realtime):** Kanal WebSocket `/ws` dan saluran `wk_realtime_dashboard_<tenantId>_v1` untuk siaran info lingkungan serta sinyal pembaruan APK real-time.
3. **WebView Origin Bridge &amp; Updater APK Native:** `WebViewAssetLoader` + jembatan pesan terketik `WKNative` (`speak_text`, `stop_speak`, unduh APK dengan notifikasi progres), serta vendor lokal terverifikasi SHA-256.
4. **Asisten AI Hibrida &amp; Offline Assets:** Edge Function `nawak-ai` + *silent fallback* NLU 5 lapis lokal, OCR &amp; pembaca dokumen lokal (*Tesseract.js, PDF.js, Mammoth.js, SheetJS, jsPDF*), dan aset audio/WebP offline.
5. **Build, Pengujian &amp; Rilis APK Otomatis:** GitHub Actions membangun APK Android (`versionCode = 63`, `versionName = "2.1.2"`) untuk dipublikasikan ke **GitHub Releases**.

---

### Dokumen &amp; Lisensi

<p align="left">
  <a href="LICENSE"><img src="docs/branding/readme/doc-license.svg" alt="LICENSE" height="34" /></a>&nbsp;
  <a href="CHANGELOG.md"><img src="docs/branding/readme/doc-changelog.svg" alt="CHANGELOG.md" height="34" /></a>&nbsp;
  <a href="VERSIONING.md"><img src="docs/branding/readme/doc-versioning.svg" alt="VERSIONING.md" height="34" /></a>&nbsp;
  <a href="SECURITY.md"><img src="docs/branding/readme/doc-security.svg" alt="SECURITY.md" height="34" /></a>&nbsp;
  <a href="CONTRIBUTING.md"><img src="docs/branding/readme/doc-contributing.svg" alt="CONTRIBUTING.md" height="34" /></a>&nbsp;
  <a href="docs/README.md"><img src="docs/branding/readme/doc-docs.svg" alt="docs/README.md" height="34" /></a>
</p>

WargaKITA berstatus **Proprietary / All Rights Reserved**. Source code, desain, dokumentasi, branding, dan materi orisinal yang dimiliki pemegang hak cipta tidak diberikan sebagai lisensi open-source. Penggunaan ulang, modifikasi, distribusi, atau pembuatan karya turunan memerlukan izin tertulis terlebih dahulu. Data pribadi dan data warga bukan aset berlisensi dan tidak boleh diekstrak atau dipublikasikan tanpa otorisasi yang sesuai. Baca [LICENSE](LICENSE) untuk ketentuan lengkap.

<p align="center"><img src="docs/branding/readme/footer.svg" alt="WargaKITA — Satu Aplikasi, Lingkungan Lebih Tertata. Copyright © 2026 itsmefsw" width="100%" /></p>
