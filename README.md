<p align="center">
  <img src="docs/branding/readme/header.svg" alt="WargaKITA — Neighborhood, connected" width="100%" />
</p>

<p align="center">
  <strong>Platform digital terpadu untuk administrasi warga, iuran, kas RT, kegiatan lingkungan, dan asisten cerdas NawakAI.</strong>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Version-2.1.2%20%7C%20VC%2063-0D6B65?style=for-the-badge" alt="Version 2.1.2 (VC 63)" />
  <img src="https://img.shields.io/badge/Android-17%20%7C%20Material%203%20Expressive-315C75?style=for-the-badge" alt="Android 17 Material 3 Expressive" />
  <img src="https://img.shields.io/badge/Platform-Android%20%2B%20Web%20PWA-3E806F?style=for-the-badge" alt="Android and Web PWA" />
  <img src="https://img.shields.io/badge/Languages-10%20Bahasa%20(ID%C2%B7EN%C2%B7MS%C2%B7Nusantara)-7565A8?style=for-the-badge" alt="10 Languages" />
</p>

> **Platform Multi-Tenant — RT 17, RT 15, dan siap diperluas untuk RT/komunitas lain**
>
> WargaKITA membantu pengurus dan warga mengelola informasi lingkungan dalam satu tempat: data keluarga, kalender kegiatan, iuran tahunan, kas RT, laporan, notifikasi real-time, dan NawakAI.

### Satu aplikasi, banyak kebutuhan lingkungan

| 🏘️ Administrasi warga | 💬 NawakAI | 💳 Iuran & kas | 🔔 Informasi real-time |
| :---: | :---: | :---: | :---: |
| Direktori KK dan warga | Asisten operasional RT | Pembayaran dan laporan | Agenda dan notifikasi |

---

**Sorotan rilis v2.1.2 (Version Code: 63)**
- **Palet Warna Baru — Burgundy Klasik:** Menambahkan palet `burgundy_klasik` lengkap dengan badge pill **`BARU`** (CSS murni) sehingga menu **Tema & Mode Tampilan** kini berisi **10 pilihan** dalam grid **5×2** simetris.

**Sorotan rilis v2.1.1 (Version Code: 62)**
- **Perbaikan Permanen CSS Murni NawakAI (Preview = APK):** Tombol scroll down (`↓`) memakai `.is-hidden { display: none !important; }` (100% tersembunyi di Home, hanya muncul di On-Chat saat jarak scroll `> 80px`), menu lampiran `+` memakai posisi CSS murni (`left: 12px; bottom: 70px; width: 210px; border-radius: 22px`) dengan rotasi `+` `45°`, serta pill preview Foto/PDF/Dokumen dipindahkan **ke dalam** kapsul input di atas baris ketik.
- **Port 6 Skill Konteks, Riwayat & Dokumen dari `itsmeferry/NawakAi` (`8edcb9d`):** Sanitasi riwayat percakapan (sensor NIK/KK/HP + langkah kontekstual), normalisasi bahasa daerah/walikan/typo + aturan salin/format ulang verbatim, pemisahan perencana dokumen (tidak lagi salah arah ke `scan kk`), generator dokumen PDF/Excel/Word langsung dari balasan sebelumnya (`.nawak-doc-card`), memori opt-in lokal bebas data sensitif, dan pill saran dinamis di Beranda NawakAI.
- **Kompatibilitas & Versi UI Bersih:** Mempertahankan `WKNative` (`speakText`/`stop_speak`/`saveAndShareBase64`), `NAWAK_AUDIO`, aset WebP/mata putih NawakAi (`27 + 8`), `wk_last_tenant_meta`, dan vendor offline Android; UI hanya menampilkan `v2.1.1` tanpa `VC 62`.

**Sorotan rilis v2.1.0 (Version Code: 61)**
- **Audio/TTS Native Android & Compact Dynamic Toast:** Bridge native `TextToSpeech` `id-ID` (`speak_text` & `stop_speak` lewat `WKNative`) lengkap dengan callback selesai otomatis dan fallback `window.speechSynthesis` di web; global toast pill ringkas mengikuti warna tema dinamis (`bottom: calc(82px + max(12px, var(--wk-inset-bottom)))`).
- **Timeline Event-Driven Ala Gemini & Navigasi Cerdas NawakAI:** Sapaan ringan dijawab instan **0 step** tanpa kotak proses; event SSE `status`/`tool`/`done` merender langkah realtime dengan titik tipis untuk analisis dan ikon outline khusus `data`/`route`/`format`/`done` + auto-collapse saat selesai; panah carousel `‹ ›` dan tombol `↓` auto-hide otomatis.
- **Informasi Aplikasi & Rollover Versi `0–10`:** Urutan kartu Pengaturan menjadi `Lingkungan Aktif → Application ID → Versi Aplikasi → Pemilik`, serta `VERSIONING.md` diperbarui dengan aturan rollover `0–10` (`v2.0.10` → `v2.1.0`).

**Sorotan rilis v2.0.10 (Version Code: 60)**
- **Hotfix CSS Murni WebView Offline APK:** Seluruh ukuran kritis NawakAI ditulis dalam CSS murni di `<style>` (`.nawak-eyes-wrap`/`.nawak-eyes-img` `14×14px`, `.nawak-gemini-modal` `clamp(560px, calc(100dvh - 120px), 740px)`, `#nawakChatScroll` `68px/92px`, `.nawak-sheet-handle` dipisah dari `.nawak-hdr` + safe-area top) agar rapi di APK offline tanpa class Tailwind arbitrer.
- **Chip Sapaan `Konsep C+` & Timeline Gemini Presisi:** Chip solid (`#182540` dark / `#fff` light, `max-width: 205px`, `×` pojok kanan atas, `chipGap = 6`, panah `::before` `10×10px` `45°`), serta rail vertikal tunggal `1px` dengan ikon outline terputus rapi (`--ng-bg`) khusus langkah aksi nyata dan akhir **`Selesai`** (`font-weight: 500`) di semua jalur balasan.
- **Perluasan Regex `smart_image`:** Mendukung frasa santai `buatin gambar`, `bikinin gambar`, `buatin poster`, `bikinin poster`, dan `buat poster` pada `classifyNawakRoute()`.

**Sorotan rilis v2.0.9 (Version Code: 59)**
- **Floating Transparent Header & Composer + Soft Edge Fade:** Header (`.nawak-hdr`) dan composer (`#nawakComposerArea`) transparan penuh dengan fade halus senada `--ng-bg` (`--ng-bg-rgb`), hanya 3 kontrol header, tombol `+`, dan kapsul input yang solid, plus auto-fit full-bleed scroll (`padding-top: 62px; padding-bottom: 84px`), bubble user `22px`, seluruh tombol aksi bot aktif, dan tombol `↓` khusus On-Chat (`bottom: 72px`).
- **Gemini-Style Realtime Timeline & Beranda M3 Expressive:** Loader mata putih mini `13.5px` + chevron `12px`, rail vertikal tipis `1px`, langkah redup `10.2px`, ikon outline pada aksi nyata, ditutup dengan **`Selesai`**; kartu `2×2` dengan subjudul 1 baris dan carousel pill **`‹` / `›`** eksklusif di Beranda NawakAI.
- **Auto-Dock `4.5s`, Chip `Konsep C+` & Dynamic Splash:** `#openNawakAIBtn` kembali ke mode `peek` `4.5s` lewat `scheduleNawakDock(4500)` dengan chip sapaan ringkas, serta splash screen dinamis (`wk_last_tenant_meta`) yang menyembunyikan badge sebelum login dan menampilkan RT login terakhir tanpa mengubah animasi bawaan.

**Sorotan rilis v2.0.8 (Version Code: 58)**
- **NawakAI Hybrid Engine & Privasi Multi-Tenant:** Intent router `classifyNawakRoute()` (8 intent), `NAWAK_RT_PROMPT_TEMPLATES`, sanitizer NIK/KK/HP (`sanitizeContextForExternalBff()`), streaming SSE `/api/gemini/stream` via `wk_nawakai_bff_url` (khusus `developer_admin`), auto-fallback mulus ke Supabase Edge Function, dan skill lanjutan role-gated (gambar/search/PDF/Excel/Word) dengan kuota harian lokal.
- **Polish UI NawakAi Resmi (`NgobrolView.tsx`):** Popover `+` di atas composer dock (`z-index: 60`), scrim kaca gelap tipis simetris header & composer (header pill `v2.0.6` tetap utuh), jawaban bot *unboxed*, blok `markdown` + `Salin`, baris aksi Like/Dislike/Share/Copy/Lainnya/TTS, tombol scroll bawah (`↓`), serta `Proses berpikir` resmi (`border-l-2`, mata putih `16×16px`, chevron SVG `14×14px`, tanpa bullet besar/`Selesai`).
- **Pengaturan & Auto-Updater APK:** Pill `RT 17` pojok kanan atas Pengaturan menjadi tombol rounded `h-10` switcher `RT 17 ↔ RT 15` (`developer_admin`), auto-download APK update dengan notifikasi Android progress bar `0–100%` (`POST_NOTIFICATIONS` & `FileProvider`), dan 1 tombol pembaruan dinamis auto-hide.

**Sorotan rilis v2.0.7 (Version Code: 57)**
- **Mata Putih NawakAi (WebP Offline):** 8 ekspresi `*_eyes.webp` lossless transparan (`128×128`) menggantikan SVG smiley lama di `Proses NawakAI` dan beranda *"Ada yang bisa dibantu?"* dengan kedip halus & pergantian frame asli (header pill `v2.0.6` tetap utuh).
- **Chatbox Detached `+` & Scrim Blur:** Tombol **`+` bulat `56×56px`** terpisah di kiri kapsul input (`border-radius: 30px`), mendukung mode *Transparan + Blur* (gradasi scrim saat teks melintas di bawah chatbox) dan *Solid (OLED)*.
- **Floating Dock Ngintip (`#openNawakAIBtn`):** Menempel miring (`±26°`) di tepi kiri/kanan tanpa overflow horizontal, keluar tegak saat greeting/aktif lalu kembali *peek*, serta auto-snap saat di-drag dengan `wk_nawak_pos` `{ side, y }`.

**Sorotan rilis v2.0.6 (Version Code: 56)**
- **Maskot Resmi NawakAi (WebP Pack, Offline):** Mengganti seluruh SVG inline `getNawakSvg()` & `getNawakMiniFaceSvg()` dengan aset WebP transparan `256×256` resmi dan `mascot-animator.css` di `assets/nawakai/` dan `android/app/src/main/assets/nawakai/`.
- **8 Mood Unik + 5 Reaksi Ketuk:** Seluruh mood (`idle`, `welcome`, `thinking`, `proud`, `shocked`, `party`, `update`, `mini_face`) memiliki ekspresi berbeda tanpa mulut, ditambah 5 reaksi ketuk acak (`NAWAK_TAP_REACTIONS`) dengan animasi `.anim-pop`.
- **Stabilitas & Tampilan Versi Bersih:** Mempertahankan `WKNative`, `NAWAK_AUDIO`, drag position, serta vendor offline Android; UI hanya menampilkan `v2.0.6`.

**Sorotan rilis v2.0.5 (Version Code: 55)**
- **Polish `Tema & Mode Tampilan` & Pindah `Gaya Kartu`:** Ikon *wand-sparkles* lega pada baris *Material You Dynamic Color*, pemindahan kontrol *Gaya Kartu* (`Kaca` | `Solid`) ke dalam sub-halaman *Tema & Mode Tampilan*, serta opsi baru **Warna Bottom Navbar** (`Monokrom` default | `Ikuti Tema` ultra-flat).
- **Pill Lokasi, Pill Bulan Seragam & Subtitle Bersih:** Subjudul *Lainnya* bersih (*Pusat menu & laporan*) dengan pill ganda (`● RT 17 / RW 03` + `Kebonagung`), subjudul *Kas RT* bersih (*Arus kas & iuran warga*), serta ukuran pill bulan identik (`.wk-month-pill`) di *Kas RT* dan *Data KK & Iuran*.
- **Ikon Dompet (`Iuran`) & Audit i18n Bahasa Indonesia:** Ikon tab *Iuran* berganti menjadi **Dompet** (*outline ↔ filled*) dan audit menyeluruh i18n (`Cash RT` → `Kas RT`, `Approved` → `Disetujui`, `Pending` → `Menunggu`, dll.) aktif *live* di 10 bahasa.

**Sorotan rilis v2.0.4 (Version Code: 54)**
- **Menu `Bahasa` (10 Bahasa, Live i18n):** Sub-halaman khusus berisi grup *Indonesia & Internasional* (`ID, EN, MS`) dan *Bahasa Daerah Nusantara* (`JV, SU, MA, MI, BJ, BA, BT`) dengan fallback otomatis ke Bahasa Indonesia.
- **Menu `Tema & Mode Tampilan` (9 Palet Material You):** 3 kartu preview wireframe (*Sistem, Terang, Gelap*), toggle *Material You Dynamic Color*, dan grid 2 kolom 9 palet warna harmonis (navbar bawah Monokrom Elegan tetap terkunci `#040404` / `#1e1e20`).
- **Polish Header, Profile Pill, Action Pill & Login CTA:** Header *Data KK & Iuran* 2 baris tanpa terpotong, pill identitas lingkungan terpisah berwarna emerald di tab *Lainnya*, tombol cepat Light/Dark tanpa garis pemisah pada pill header Dashboard, dan tombol Login menjadi **`Login`**.

**Sorotan rilis v2.0.3 (Version Code: 53)**
- **Bottom Navbar Monokrom Elegan Flat:** Kapsul `#040404` dengan pill aktif `#1e1e20` (`box-shadow: none`), tanpa Dynamic Color khusus pada navbar di semua palet & mode Terang/Gelap.
- **5 Pasangan Ikon SVG Exact:** *Rounded Home* (Beranda), *Rounded Profile* (Warga), *Rounded Bag* (Iuran), *Stacked Double Bookmark* (Catat Kas), dan *2×2 Rounded Category Grid* (Lainnya) dengan transisi outline idle ↔ filled+label aktif.

**Sorotan rilis v2.0.2 (Version Code: 52)**
- Tampilan versi bersih di seluruh UI (`v2.0.2` saja tanpa teks `Version Code`), catatan rilis langsung di kartu **Lingkungan & Aplikasi**, serta pembatasan **Ganti Lingkungan** khusus akun `developer_admin`.
- **Floating Pill Bottom Navbar** bergaya *flat dynamic* (ikon *outline* saat idle, *filled* + label saat aktif), penyeragaman jarak bawah semua tab (`--wk-nav-clearance`), serta perampingan pill **Tambah Warga / Catat Bayar / Catat Kas** menjadi *full-rounded*.
- **Panel Khusus Developer** menyatu dengan *surface sheet*, header Dashboard lebih bersih dengan pill identitas RT, dan footer Login menampilkan pill versi **`v2.0.2`** tanpa tombol **Ajukan RT Baru**.

**Sorotan rilis v2.0.1 (Version Code: 51)**

- **Layar Login Konsep B & Ajukan RT Baru:** Hero Location Chip interaktif dengan *Bottom Sheet* pencarian real-time, form login tunggal yang lebih lega, dan tombol pengajuan RT baru terverifikasi Developer via WhatsApp.
- **Dynamic Color Floating Pill Bottom Navbar:** Pill navigasi bawah dan *blur scrim* kini mengikuti palet aktif (**Dinamis**, **Samudra**, **Zamrud**, **Violet**, **Koral**) dengan kontras tinggi di mode Terang & Gelap.
- **Bento Grid `Lainnya` & Halaman `Pengaturan` Terpisah:** Merampingkan tab *Lainnya* menjadi Bento Grid 2×2 + *Mini Profile Card* + pratinjau 3 aktivitas terbaru, memindahkan kontrol akun/tema/bahasa/aplikasi ke sub-halaman **`Pengaturan`** (`⚙️`), serta membuka laporan/rekap/database/developer di *Bottom Sheet* yang rapi.
- **Poles UI/UX, Anti-Duplikasi & Posisi `NawakAI`:** Deduplikasi defensif *Laporan Keuangan 1 Bulan*, perbaikan pemotongan angka KPI (`tabular-nums`), divider penuh pada baris **`Lingkungan Aktif`**, serta penyesuaian posisi awal tombol mengambang **NawakAI** agar tidak menutupi kalender warga.

**Fondasi utama v2.0.0 (Version Code: 50)**

- **Arsitektur Multi-Tenant (`TENANT_REGISTRY`):** Satu aplikasi untuk banyak lingkungan RT (**RT 17**, **RT 15**, dan komunitas lain) dengan pemilih lingkungan di layar Login & menu Lainnya serta isolasi penuh database, sesi auth, cache lokal, IndexedDB, dan Realtime.
- **Rebrand Global (`com.wargakita.fsw`):** Identitas Android terpadu **`WargaKITA`**, sinkronisasi penuh *offline vendor* WebViewAssetLoader, dan repositori target [`itsmeferry/WargaKITA`](https://github.com/itsmeferry/WargaKITA).
- **Sticky Header Terpadu & Pill Aksi Ringkas:** Header seluruh menu tetap diam di bagian atas dengan efek *frosted glass* saat di-scroll, pil aksi Dashboard yang ringkas (Siaran Info & Notifikasi), serta *highlight pill* jumlah data kontras tinggi.
- **Dynamic Floating Pill Bottom Navbar & Dark Blur Scrim:** Navigasi bawah berbentuk pil mengambang gelap proporsional (`52px`, ikon *filled* + label utuh rapi pada tab aktif, *outline* terdistribusi merata pada tab nonaktif) lengkap dengan lapisan *blur scrim* lembut.
- **Optimasi Performa, Responsivitas & Perbaikan Bug:** Debounce `90ms` pada pencarian Warga & KK, pembersihan duplikasi ID, perlindungan warna navbar di seluruh palet tema, serta *clearance* presisi untuk `#scrollArea`, FAB, dan posisi *drag* NawakAI.
- **Fondasi Stabil Seri v1.17:** Trusted WebView origin (`WKNative` + `WebViewAssetLoader`), keamanan WebSocket & migrasi SQL `015`, update APK dalam aplikasi real-time, Material You 4 palet, NawakAI + OCR lokal, dan 14 hak akses granular.

---

## Daftar Isi (Menu, Sub-Menu & Kegunaan)

<details open>
<summary><strong>Navigasi Lengkap Menu & Sub-Menu WargaKITA v2.1.2 (VC 63)</strong></summary>

1. [**Tab 1 — Dashboard & Pusat Kendali**](#1-tab-1--dashboard--pusat-kendali)
   - **1.1 Ringkasan KPI & Grafik Tren 6 Bulan:** Pantau total KK aktif, warga aktif, saldo kas approved, piutang iuran, dan grafik batang pemasukan 6 bulan (Desktop Navigation Rail & Mobile).
   - **1.2 Kalender Kegiatan Warga & Jadwal Ronda:** Lihat kalender bulanan, Agenda Resmi RT, jadwal ronda malam, dan sinkronisasi ke Kalender Android.
   - **1.3 Daftar Ulang Tahun & Kartu Ucapan Ulang Tahun:** Cetak/kirim kartu ucapan 3 tema visual + 6 template sesuai usia ke WhatsApp (edit kartu khusus *Developer, Pak RT, Wakil RT*).
   - **1.4 Pusat Notifikasi & Siaran Info Warga Real-Time:** Pemisahan tab *Info Warga* vs *Approval Kas* serta formulir *Siarkan Info Baru* langsung ke seluruh perangkat aktif via WebSocket.
2. [**Asisten Cerdas — NawakAI (Panduan Khusus & Fitur Lengkap)**](#2-asisten-cerdas--nawak-ai-panduan-khusus--fitur-lengkap)
   - **2.1 Beranda Cepat & Antarmuka Gemini (Terang & Gelap OLED):** Tombol mengambang *draggable* dengan 6 ekspresi maskot dan akses 1 ketuk ke perintah populer.
   - **2.2 Eksekusi Perintah Data RT Real-Time (Kas, Tunggakan, Janda, Ronda, Briefing & Draft WA):** Tanya-jawab bahasa Indonesia, singkatan WA, hingga dialek Jawa-Malangan (*NLU 5 lapis anti-typo*).
   - **2.3 Menu Lampiran `+` (Foto, Kamera, File Dokumen, Google Drive) & OCR Lokal:** Baca gambar nota/KTP/KK, PDF, Excel, dan Word langsung untuk dirangkum atau diimpor ke database.
   - **2.4 Voice Input Inline, Suara TTS Offline & Export Data Warga 4 Format:** Perintah suara 14-bar waveform, pembacaan suara lokal, filter status warga, dan export **PNG, Excel, Word `.docx`, & PDF**.
3. [**Tab 2 — Data Warga**](#3-tab-2--data-warga)
   - **3.1 Direktori Terurut Baku & Mode Sortir Ganda:** Tampilan *Urut KK & Tgl Lahir* (`Kepala → Istri → Anak → dst`) atau *Urut Abjad A–Z*.
   - **3.2 Pencarian Instan & Filter Status/Agama:** Filter *Permanen, Kontrak, Kost, Tidak Aktif, Pindah Domisili, Meninggal Dunia* serta agama.
   - **3.3 Tambah Warga Baru (1 KK) & Tambah Warga Lama (KK Ada):** Input keluarga baru lengkap atau penambahan anggota pada KK terdaftar.
   - **3.4 Tinjau, Edit Data Warga & Sensor NIK Otomatis:** Pembaruan profil, status *Meninggal Dunia*, sinkronisasi alamat ke tabel `households`, dan proteksi NIK.
4. [**Tab 3 — Data KK & Iuran Tahunan**](#4-tab-3--data-kk--iuran-tahunan)
   - **4.1 Navigasi Periode Lintas Tahun & 4 Kartu Filter Cepat:** Pergantian bulan/tahun (`2026 ↔ 2027`), progres kepatuhan, dan filter *Wajib Penuh, Janda Rukem, Kost Bebas, Menunggak*.
   - **4.2 Detail KK, Urutan Anggota & Pengaturan Tunggakan Manual Beda Tahun:** Rincian piutang lintas tahun, tombol *Ingatkan WhatsApp*, dan modal koreksi tunggakan historis (`>= 2020`).
   - **4.3 Catat Pembayaran Iuran, Cicilan FIFO & QRIS Layar Penuh:** Pembayaran cicilan lintas bulan, pelunasan otomatis tahun terlama (*FIFO*), bukti wajib foto, serta **QRIS Layar Penuh DANA** dengan kecerahan layar otomatis 100%.
5. [**Tab 4 — Kas RT & Pelaporan Petugas**](#5-tab-4--cash-rt--pelaporan-petugas)
   - **5.1 Kartu Saldo, KPI & Edit Saldo Awal:** Pemantauan Saldo Approved, Pemasukan, Pengeluaran, Saldo Awal, dan Tunggakan.
   - **5.2 Grafik Donat Pemasukan Material You:** Distribusi seluruh kategori pemasukan dengan tooltip tepi luar dan palet warna sesuai tema aktif.
   - **5.3 Laporan Kas Bulanan & Per Petugas (PDF):** Perbandingan *Month-over-Month (MoM)*, cakupan otomatis sesuai Bendahara login, daftar pembayar, dan cetak PDF.
   - **5.4 Riwayat Transaksi Detail, Catat Kas (10 Kategori) & Approval Kas:** Pencarian anti-loncat scroll, paginasi 10 item, foto nota, dan konfirmasi *ACC / Tolak* berlatar blur.
6. [**Tab 5 — Lainnya, Tema Material You & Update In-App**](#6-tab-5--lainnya-tema-material-you--update-in-app)
   - **6.1 Profil Akun, Edit Profil & Ganti Password:** Pengelolaan nama tampilan, nomor HP/WA, jabatan, dan foto profil per pengguna.
   - **6.2 Laporan Keuangan 1 Bulan (Multi-PNG & PDF) & Rekap Kas Tahunan:** Rincian saldo, daftar lengkap KK belum lunas, dan *highlight* Bulan Aktif di rekap 12 bulan.
   - **6.3 Import & Export Excel Database Warga + Riwayat Aktivitas:** Template Excel terformat, Export Global, Import massal anti-duplikat, dan log audit berpaginasi.
   - **6.4 Tema & Mode Tampilan (9 Palet Material You + Dynamic Color) & Bahasa (10 Bahasa):** Sub-halaman *Bahasa* (`ID, EN, MS, JV, SU, MA, MI, BJ, BA, BT`) dan *Tema & Mode Tampilan* (*Sistem / Terang / Gelap* + 9 palet warna harmonis).
   - **6.5 Info Aplikasi & Pengunduh APK Dalam Aplikasi (`v2.0.4`):** Unduhan APK native dengan *progress bar* langsung di aplikasi, deteksi pembaruan pada versi yang sama, dan pemicu pemasang Android.
7. [**Panel Khusus Developer & 14 Hak Akses Granular**](#7-panel-khusus-developer--14-hak-akses-granular)
   - **7.1 Kelola User Login & 14 Centang Izin Granular (`custom_permissions`):** Manajemen akun penuh yang tersinkron langsung ke PostgreSQL RLS.
   - **7.2 Ubah Password User & Reset Data Periode Berjalan:** Pemulihan akses akun pengurus dan utilitas pembersihan periode pengujian.
8. [**Matriks Hak Akses & Arsitektur Sistem**](#8-matriks-hak-akses--arsitektur-sistem)

</details>

---

## 1. Tab 1 — Dashboard & Pusat Kendali

<p align="center"><img src="docs/branding/readme/section-01-dashboard.svg" alt="01 — Dashboard & Pusat Kendali" width="100%" /></p>

<p align="center">
  <img src="docs/screenshots/dash_desktop.jpg" width="680" alt="Desktop Navigation Rail & Dashboard Dark Mode Samudra RT 17" />
</p>
<p align="center">
  <img src="docs/screenshots/dash_1.jpg" width="165" alt="Dashboard KPI & Grafik 6 Bulan (Terang - Samudra)" />
  <img src="docs/screenshots/dash_2.jpg" width="165" alt="Kalender Kegiatan Warga & Ulang Tahun" />
  <img src="docs/screenshots/dash_3.jpg" width="165" alt="Kartu Ucapan Ulang Tahun 3 Tema" />
  <img src="docs/screenshots/dash_4.jpg" width="165" alt="Pusat Notifikasi Info Warga & Approval" />
  <img src="docs/screenshots/dash_5.jpg" width="165" alt="Siarkan Info Warga Real-Time WebSocket" />
</p>

Tab **Dashboard** adalah pusat kendali utama bagi pengurus dan warga untuk memantau ringkasan operasional RT 17 secara *real-time*:

- **1.1 Ringkasan KPI & Grafik Tren 6 Bulan (`dash_desktop.jpg`, `dash_1.jpg`):**
  - Responsif otomatis antara **Bottom Navigation Bar** di ponsel dan **Desktop Navigation Rail** di tablet/desktop lengkap dengan indikator **Live WS**.
  - Menampilkan 4 kartu KPI utama (**Total KK Aktif**, **Total Warga Aktif**, **Saldo Kas RT Approved**, **Tunggakan Iuran**) dan grafik batang kapsul 6 bulan terakhir yang menyesuaikan warna tema Material You aktif.
- **1.2 Kalender Kegiatan Warga & Jadwal Ronda (`dash_2.jpg`):**
  - Memisahkan **Agenda Resmi RT** (termasuk jadwal ronda malam terjadwal) dari **Ulang Tahun Warga Permanen**, dilengkapi tombol **`+ Kegiatan`** (`canEditCalendar`) dan sinkronisasi otomatis ke aplikasi Kalender Android.
- **1.3 Kartu Ucapan Ulang Tahun (`dash_3.jpg`):**
  - Menampilkan pemilih Kepala Keluarga, **6 template ucapan otomatis sesuai usia** (*Resmi, Hormat Sesepuh ≥55 Th, Santai, Lucu Malangan, Awet Muda, Islami*), **3 tema kartu visual** (*Biru RT 17, Navy Emas, Hijau Segar*), serta tombol **Unduh Gambar PNG** dan **Kirim Langsung ke WhatsApp Warga**. Hak sunting kartu dibatasi khusus **Developer, Pak RT, dan Wakil RT**.
- **1.4 Pusat Notifikasi & Siaran Info Warga Real-Time (`dash_4.jpg`, `dash_5.jpg`):**
  - Memisahkan tab **Info Warga** (*Info Ronda, Kerja Bakti, Pengumuman RT, Agenda Warga, Pembayaran*) dari tab **Approval Kas** agar informasi warga tidak tenggelam oleh antrean transaksi.
  - Tombol **Siarkan Info Baru** (`canBroadcastInfo`) khusus **Developer, Pak RT, dan Wakil RT** menyediakan 4 template otomatis siap sunting yang disiarkan seketika via WebSocket & Supabase Realtime ke semua HP aktif.

---

## 2. Asisten Cerdas — NawakAI (Panduan Khusus & Fitur Lengkap)

<p align="center"><img src="docs/branding/readme/section-02-nawakai.svg" alt="02 — NawakAI" width="100%" /></p>

<p align="center">
  <img src="docs/screenshots/nawak_1.jpg" width="170" alt="Beranda Cepat NawakAI & 6 Ekspresi" />
  <img src="docs/screenshots/nawak_2.jpg" width="170" alt="Perintah Langsung: Ringkasan Kas RT" />
  <img src="docs/screenshots/nawak_3.jpg" width="170" alt="Perintah Langsung: Cek Tunggakan & Rincian Iuran" />
  <img src="docs/screenshots/nawak_4.jpg" width="170" alt="Perintah Langsung: Data Janda RT 17" />
  <img src="docs/screenshots/nawak_5.jpg" width="170" alt="Perintah Langsung: Jadwal Ronda Malam" />
</p>
<p align="center">
  <img src="docs/screenshots/nawak_6.jpg" width="185" alt="Menu Lampiran + (Foto, Kamera, File, Google Drive)" />
  <img src="docs/screenshots/nawak_7.jpg" width="185" alt="Export Data Warga 4 Format & Filter Status" />
  <img src="docs/screenshots/nawak_8.jpg" width="185" alt="Mode Gelap OLED: Briefing Harian Cerdas RT 17" />
  <img src="docs/screenshots/nawak_9.jpg" width="185" alt="Mode Gelap OLED: Generator Draft Pengumuman WA" />
</p>

**NawakAI** adalah asisten AI interaktif RT 17 berikon **Wajik Biru** mengambang (*draggable*, posisi tersimpan di memori perangkat) dengan antarmuka **bergaya Gemini** yang beradaptasi penuh antara mode Terang dan Gelap OLED:

### Sub-Menu & Kemampuan Operasional NawakAI

| Sub-Fitur NawakAI | Contoh Perintah / Aksi Nyata | Fungsi & Kegunaan Utama |
| :--- | :--- | :--- |
| **2.1 Beranda Cepat & Tombol Aksi** (`nawak_1.jpg`) | Ketuk kartu *Ringkasan Kas*, *Cek Tunggakan*, *Data Janda*, *Export Warga*, atau chip *Briefing Hari Ini*, *Kartu Ultah*, *Pengumuman WA* | Jalan pintas 1 ketuk untuk memantau data RT terpenting tanpa mengetik dari awal, disertai tombol reset percakapan dan sakelar suara TTS (`🔊/🔇`). |
| **2.2 Analitik Kas & Tunggakan Real-Time** (`nawak_2.jpg`, `nawak_3.jpg`) | `"Ringkasan kas & pemasukan RT bulan ini"`, `"Siapa saja KK yang belum lunas bulan ini?"` | Menghitung otomatis Saldo Awal, Pemasukan/Pengeluaran Approved, Pending Approval, serta mengelompokkan KK status **Lunas**, **Sebagian** (lengkap dengan sisa kurang bayar), dan **Belum Bayar**. |
| **2.3 Direktori Khusus & Jadwal Ronda** (`nawak_4.jpg`, `nawak_5.jpg`) | `"Ada berapa janda di RT 17?"`, `"Jadwal ronda malam regu 1"` | Menyaring daftar KK Janda (*Wajib Rukem* vs *Bayar Penuh*), menampilkan daftar personel regu ronda + personel Kost tambahan lengkap beserta jam wajib jaga. |
| **2.4 Briefing Harian & Audit Data** (`nawak_8.jpg`) | `"Briefing hari ini"`, `"Audit kebersihan NIK & data warga"` | Merangkum kondisi kas, transaksi menunggu ACC, tingkat kepatuhan iuran, jadwal ronda terdekat, daftar ulang tahun hari ini, hingga deteksi data warga tanpa NIK 16 digit. |
| **2.5 Pembuat Draft Pengumuman WA & Surat** (`nawak_9.jpg`) | `"Buatkan draft pengumuman WA kerja bakti Minggu pagi"`, `"Buat surat pengantar domisili"` | Menyusun teks pengumuman WhatsApp terstruktur (*Acara, Kerja Bakti, Tahlil, Berita Duka/Lelayu, Iuran*) maupun draf surat pengantar RT 17 dengan memori revisi multi-turn. |
| **2.6 Pembaca Lampiran `+` & OCR Lokal** (`nawak_6.jpg`) | Lampirkan lewat *Foto, Kamera, File, Google Drive* | Membaca struk belanja/nota, gambar KTP/KK, PDF hingga 10 halaman (*Tesseract.js OCR*), Excel/CSV/ODS, dan Word `.docx` untuk diringkas, dicatat ke kas, atau diimpor anti-duplikat. |
| **2.7 Export Data Warga 4 Format & Filter** (`nawak_7.jpg`) | `"Export warga ke PDF/Excel"`, centang kolom & status | Memilih kolom spesifik (*No, Alamat, No. KK, NIK, Hubungan, Tgl Lahir, No. HP, Status*) dan filter 6 status warga (*Permanen, Kontrak, Kost, Janda, Pindah, Meninggal*) ke **PNG, Excel, Word `.docx`, dan PDF**. |
| **2.8 NLU 5 Lapis, Voice Input & Eksekusi Aksi** | Bahasa gaul/dialek Malangan (`"kas saiki"`, `"sopo drg byr"`), perintah suara | Koreksi typo *Damerau-Levenshtein (≤ 2)*, disambiguasi nama ganda, perekam suara *14-bar waveform* inline, 7 audio ElevenLabs *offline*, serta tombol aksi pelunasan FIFO & *batch approval* khusus pengurus berwenang. |

---

## 3. Tab 2 — Data Warga

<p align="center"><img src="docs/branding/readme/section-03-data-warga.svg" alt="03 — Data Warga" width="100%" /></p>

<p align="center">
  <img src="docs/screenshots/warga_1.jpg" width="165" alt="Direktori Data Warga Terurut KK (Palet Zamrud Asri)" />
  <img src="docs/screenshots/warga_2.jpg" width="165" alt="Filter Status Kependudukan & Agama" />
  <img src="docs/screenshots/warga_3.jpg" width="165" alt="Form Tambah Warga Baru (1 KK)" />
  <img src="docs/screenshots/warga_4.jpg" width="165" alt="Form Tambah Warga Lama (KK Terdaftar)" />
  <img src="docs/screenshots/warga_5.jpg" width="165" alt="Modal Tinjau & Edit Data Warga" />
  <img src="docs/screenshots/warga_6.jpg" width="165" alt="Filter Warga Berstatus Meninggal Dunia" />
</p>

*(Ditampilkan dalam palet **Zamrud Asri** — Tema Terang)*

- **3.1 Direktori Terurut Baku & Mode Sortir (`warga_1.jpg`):** Seluruh anggota dalam 1 KK tersusun konsisten mengikuti standar **`Kepala Keluarga → Istri/Suami → Anak → Menantu → Cucu → Orang Tua → Mertua → Famili Lain → Lainnya`** dari tanggal lahir tertua ke termuda (`sortKKMembers` & view database `v_residents_kk_ordered` berkeamanan `security_invoker = true`), dengan opsi beralih ke **Urut Abjad A–Z**.
- **3.2 Pencarian & Filter Multi-Kategori (`warga_2.jpg`, `warga_6.jpg`):** Pencarian nama, NIK, No. KK, alamat, dan nomor HP dipadukan dengan dropdown **Agama** dan **Status** (*Semua, Permanen, Kontrak, Kost, Tidak Aktif di RT 17, Pindah Domisili, Meninggal Dunia*).
- **3.3 Pendaftaran Warga Baru & Tambah Anggota KK (`warga_3.jpg`, `warga_4.jpg`):** Memisahkan alur pembuatan KK baru beserta anggotanya dari penambahan anggota baru pada KK yang sudah tercatat.
- **3.4 Tinjau, Sunting & Sensor NIK Otomatis (`warga_5.jpg`):** Pembaruan alamat otomatis tersinkron ke tabel `households`; tampilan nomor NIK otomatis disensor (`••••0004`) bagi akun yang tidak memegang izin `canUnmaskNik`.

---

## 4. Tab 3 — Data KK & Iuran Tahunan

<p align="center"><img src="docs/branding/readme/section-04-iuran.svg" alt="04 — Data KK & Iuran Tahunan" width="100%" /></p>

<p align="center">
  <img src="docs/screenshots/kk_1.jpg" width="170" alt="Daftar KK & Progres Iuran Tahunan (Palet Koral Hangat)" />
  <img src="docs/screenshots/kk_2.jpg" width="170" alt="Filter Cepat Menunggak & Piutang Lintas Tahun" />
  <img src="docs/screenshots/kk_3.jpg" width="170" alt="Detail KK & Susunan Anggota Baku" />
  <img src="docs/screenshots/kk_4.jpg" width="170" alt="Atur Tunggakan Manual Beda Tahun (2020+)" />
</p>
<p align="center">
  <img src="docs/screenshots/kk_5.jpg" width="190" alt="Modal Catat Pembayaran & Cicilan FIFO" />
  <img src="docs/screenshots/kk_6.jpg" width="190" alt="QRIS Layar Penuh DANA Kecerahan 100%" />
  <img src="docs/screenshots/kk_7.jpg" width="190" alt="Filter Kategori Khusus Janda (Wajib Rukem)" />
</p>

*(Ditampilkan dalam palet **Koral Hangat** — Tema Terang)*

- **4.1 Navigasi Periode Lintas Tahun & 4 Kartu Filter Cepat (`kk_1.jpg`, `kk_2.jpg`, `kk_7.jpg`):**
  - Menampilkan bar progres kepatuhan bayar, tombol pindah periode **`‹` / `›`** yang otomatis berganti tahun (`2026 ↔ 2027`), serta 4 filter cepat (**Wajib Penuh** `Rp 138.000/thn`, **Janda Rukem** `Rp 42.000/thn`, **Kost Bebas**, dan **Menunggak**).
  - Status kartu membedakan **`LUNAS <Tahun>`**, **`SEBAGIAN`**, dan **`BELUM BAYAR`** lengkap dengan lencana akumulasi tunggakan lintas tahun.
- **4.2 Detail KK, Pengingat WA & Tunggakan Manual Beda Tahun (`kk_3.jpg`, `kk_4.jpg`):**
  - Menampilkan susunan anggota keluarga terurut baku, tombol **Edit No. KK**, **Rincian Piutang per Tahun & Kategori**, serta tombol **Ingatkan WhatsApp** santun otomatis.
  - Petugas berizin `canManageManualArrears` dapat membuka **Atur Tunggakan Manual** untuk mencatat atau mengoreksi kewajiban historis tahun sebelumnya (`>= 2020`).
- **4.3 Pembayaran Cicilan FIFO & QRIS Layar Penuh (`kk_5.jpg`, `kk_6.jpg`):**
  - Menggunakan sistem **1 tagihan per tahun per kategori (`010_annual_dues_and_manual_arrears.sql`)**: pembayaran parsial/cicilan di bulan mana pun otomatis mengurangi saldo tahun berjalan atau tahun terlama lebih dulu (*FIFO*), mewajibkan lampiran foto bukti pembayaran, serta menyediakan **QRIS Layar Penuh DANA** yang menaikkan kecerahan layar HP ke 100% secara otomatis.

---

## 5. Tab 4 — Cash RT & Pelaporan Petugas

<p align="center"><img src="docs/branding/readme/section-05-cash-rt.svg" alt="05 — Cash RT & Pelaporan" width="100%" /></p>

<p align="center">
  <img src="docs/screenshots/cash_1.jpg" width="170" alt="Saldo Kas Approved & KPI (Palet Violet Senja)" />
  <img src="docs/screenshots/cash_2.jpg" width="170" alt="Grafik Donat Material You & Filter Riwayat" />
  <img src="docs/screenshots/cash_3.jpg" width="170" alt="Laporan Kas Bulanan & Per Petugas (PDF)" />
  <img src="docs/screenshots/cash_4.jpg" width="170" alt="Riwayat Transaksi Detail & Paginasi 10 Item" />
</p>
<p align="center">
  <img src="docs/screenshots/cash_5.jpg" width="190" alt="Detail Transaksi & Foto Bukti Nota" />
  <img src="docs/screenshots/cash_6.jpg" width="190" alt="Catat Pemasukan Kas (10 Kategori)" />
  <img src="docs/screenshots/cash_7.jpg" width="190" alt="Catat Pengeluaran Kas & Lampiran Nota" />
</p>

*(Ditampilkan dalam palet **Violet Senja** — Tema Terang)*

- **5.1 Kartu Saldo & Edit Saldo Awal (`cash_1.jpg`):** Memantau **Saldo Kas Saat Ini (Approved)**, **Pemasukan**, **Pengeluaran**, **Saldo Awal** (dengan tombol *Edit* khusus izin `canEditOpening`), dan **Tunggakan**.
- **5.2 Grafik Donat Material You (`cash_2.jpg`):** Menampilkan seluruh kategori pemasukan beserta persentasenya dengan *tooltip* luar agar angka total di tengah tetap bersih terbaca.
- **5.3 Laporan Kas Bulanan & Per Petugas PDF (`cash_3.jpg`):** Menyajikan perbandingan **Month-over-Month (MoM)**, rincian pemasukan/pengeluaran per kategori, rekap tugas **4 Bendahara RT** & pengurus (otomatis memilih cakupan sesuai akun login), serta ekspor **PDF siap cetak**.
- **5.4 Riwayat Transaksi, Catat Kas & Approval (`cash_4.jpg` – `cash_7.jpg`):** Pencarian teks anti-loncat scroll, filter status (**Semua, Pending, Approved, Rejected**), tipe, dan petugas berpaginasi 10 item; pencatatan **10 kategori pemasukan tambahan** atau pengeluaran; serta peninjauan foto nota dengan dialog konfirmasi *ACC / Tolak*.

---

## 6. Tab 5 — Lainnya, Tema Material You & Update In-App

<p align="center"><img src="docs/branding/readme/section-06-pengaturan.svg" alt="06 — Pengaturan & Pengalaman" width="100%" /></p>

<p align="center">
  <img src="docs/screenshots/lain_1.jpg" width="170" alt="Edit Profil Akun Pengguna" />
  <img src="docs/screenshots/lain_2.jpg" width="170" alt="Preview & Share Laporan Multi-PNG 1 Bulan" />
  <img src="docs/screenshots/lain_3.jpg" width="170" alt="Rekap Kas Tahunan, Import/Export Excel & Audit" />
  <img src="docs/screenshots/lain_8.jpg" width="170" alt="Kartu Info Aplikasi & Update Dalam Aplikasi" />
</p>
<p align="center">
  <img src="docs/screenshots/lain_4.jpg" width="190" alt="Tema Terang — Palet Samudra RT 17" />
  <img src="docs/screenshots/lain_5.jpg" width="190" alt="Tema Gelap — Palet Zamrud Asri" />
  <img src="docs/screenshots/lain_6.jpg" width="190" alt="Tema Gelap — Palet Violet Senja" />
  <img src="docs/screenshots/lain_7.jpg" width="190" alt="Tema Terang — Palet Koral Hangat" />
</p>

- **6.1 Profil Akun & Pengaturan Sandi (`lain_1.jpg`):** Pembaruan nama tampilan, nomor WhatsApp, jabatan, foto avatar, dan penggantian kata sandi mandiri.
- **6.2 Laporan Keuangan 1 Bulan & Rekap Kas Tahunan (`lain_2.jpg`, `lain_3.jpg`):** Preview dan ekspor laporan kas bulanan menjadi **Multi-PNG tajam (16 KK/halaman)** maupun **PDF A4 multi-halaman**, lengkap dengan daftar KK belum lunas, disertai Rekap Kas Tahunan 12 bulan yang menyorot **Bulan Aktif** di posisi teratas.
- **6.3 Import/Export Excel & Log Aktivitas (`lain_3.jpg`):** Unduh template Excel resmi, Export Global data warga terurut baku, Import massal `.xlsx/.csv` anti-duplikat, serta riwayat aktivitas audit berpaginasi.
- **6.4 Tema Material You: 4 Palet Warna & Mode Terang/Gelap (`lain_4.jpg` – `lain_7.jpg`):**
  - Mendukung 3 mode (**Terang**, **Gelap**, **Otomatis Sistem**) serta 4 palet warna (*Samudra WargaKITA*, *Zamrud Asri*, *Violet Senja*, *Koral Hangat*) + 3 pilihan bahasa (`ID / EN / JV`) dan pengaman dropdown anti-salah pencet saat *scroll*.
- **6.5 Info Aplikasi & Pengunduh APK Dalam Aplikasi (`lain_8.jpg`):**
  - Menekan **Unduh APK Terbaru** atau **Cek Update Aplikasi** mengunduh file `.apk` terbaru **langsung di dalam aplikasi** dengan *progress bar* persentase & ukuran MB hingga pemasangan otomatis (`PackageInstaller`) tanpa mengalihkan pengguna keluar ke browser, serta mendeteksi pembaruan build baru meski masih menggunakan nomor versi utama yang sama melalui perbandingan `Version Code`.

---

## 7. Panel Khusus Developer & 14 Hak Akses Granular

<p align="center"><img src="docs/branding/readme/section-07-developer.svg" alt="07 — Panel Developer" width="100%" /></p>

<p align="center">
  <img src="docs/screenshots/dev_1.jpg" width="170" alt="Panel Khusus Developer SUPERUSER" />
  <img src="docs/screenshots/dev_2.jpg" width="170" alt="Daftar Akun User Login & Status Izin" />
  <img src="docs/screenshots/dev_3.jpg" width="170" alt="Form Tambah Akun User Baru" />
  <img src="docs/screenshots/dev_4.jpg" width="170" alt="14 Centang Hak Akses Granular" />
  <img src="docs/screenshots/dev_5.jpg" width="170" alt="Modal Ubah Password User" />
  <img src="docs/screenshots/dev_6.jpg" width="170" alt="Reset Data Periode Berjalan" />
</p>

Khusus akun dengan peran **Developer Admin (`SUPERUSER`)**, tersedia **Panel Khusus Developer**:

- **7.1 Kelola User Login & 14 Centang Izin Granular (`dev_1.jpg` – `dev_4.jpg`):**
  - Pembuatan, penyuntingan, dan penghapusan akun aman lintas tabel (`developer_list_users`, `developer_create_user`, `developer_update_user`, `developer_delete_user`).
  - Pengaturan **14 centang izin per akun (`custom_permissions`)** yang langsung ditegakkan hingga level PostgreSQL RLS (`public.user_has_permission()`):
    1. Lihat Data Warga & KK (`canViewWarga`)
    2. Tambah Warga Baru (`canAddWarga`)
    3. Edit Data Warga & Alamat (`canEditWarga`)
    4. Hapus Data Warga (`canDeleteWarga`)
    5. Catat Pembayaran Iuran (`canPay`)
    6. Catat Transaksi Kas RT (`canCash`)
    7. Approval Kas / ACC & Tolak (`canApprove`)
    8. Edit Saldo Awal Kas (`canEditOpening`)
    9. Kelola Agenda Resmi RT (`canEditCalendar`)
    10. Siarkan Info Warga Real-Time (`canBroadcastInfo`)
    11. Edit Kartu Ucapan Ulang Tahun (`canEditBirthdayCard`)
    12. Atur Tunggakan Manual Beda Tahun (`canManageManualArrears`)
    13. Unduh Laporan PDF / PNG / Excel (`canExportReports`)
    14. Lihat NIK Penuh Tanpa Sensor (`canUnmaskNik`)
- **7.2 Ubah Password User & Reset Periode (`dev_5.jpg`, `dev_6.jpg`):** Fitur pemulihan sandi darurat akun lain dan reset data transaksi periode berjalan untuk keperluan uji coba sistem.

---

## 8. Matriks Hak Akses & Arsitektur Sistem

<p align="center"><img src="docs/branding/readme/section-08-arsitektur.svg" alt="08 — Arsitektur & Keamanan" width="100%" /></p>

| Role Database | Cakupan Akun | Warga (Lihat/Tambah/Edit/Hapus) | Bayar Iuran & Kas RT | Approval Kas | Tunggakan Manual | Siaran Info & Edit Ultah | Agenda & Saldo Awal | Unduh Laporan | Lihat NIK Penuh | Panel Developer |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **Developer Admin** | Akun developer berwenang | Penuh | Auto-Approved | Ya | Ya | Ya | Penuh | Ya | Ya | Ya |
| **Pak RT** | Akun Ketua RT | Penuh | Auto-Approved | Ya | Ya | Ya | Penuh | Ya | Ya | Tidak |
| **Wakil RT** | Akun Wakil RT | Lihat, Tambah, Hapus | Tidak | Ya | Ya | Ya | Agenda saja | Ya | Tidak | Tidak |
| **Bendahara RT** | Akun petugas bendahara | Lihat saja | Pending Approval | Tidak | Ya | Tidak | Tidak | Ya | Tidak | Tidak |
| **Sekretaris RT** | Akun sekretaris | Lihat & Tambah | Tidak | Tidak | Tidak | Tidak | Tidak | Ya | Ya | Tidak |

*(Seluruh izin bawaan di atas dapat dikustomisasi per akun oleh **Developer Admin** melalui **14 centang `custom_permissions`** di menu **Kelola User Login**).*

### Arsitektur Teknis
1. **Autentikasi, RLS & Migrasi Terstruktur (`supabase/005`–`015`):** Login Supabase Auth + proteksi *Row Level Security (RLS)* melalui `user_has_permission()`, view berkeamanan `security_invoker = true` (`v_residents_kk_ordered`), konsolidasi tagihan tahunan (`ensure_period_dues`, `upsert_manual_household_due`), serta hardening `FOR UPDATE`, validasi duplikasi batch, dan hak `EXECUTE` RPC (`015`).
2. **Backend Express & WebSocket (`server.ts` + Supabase Realtime):** Kanal WebSocket `/ws` dan endpoint `/api/notifications/*` + saluran `wk_realtime_dashboard_<tenantId>_v1` untuk siaran info lingkungan serta sinyal pembaruan APK ke perangkat aktif.
3. **WebView Origin Bridge & Updater APK Native (`MainActivity.kt` & `UpdateCheckReceiver.kt`):** Penyajian aset terisolasi melalui `WebViewAssetLoader` (`https://appassets.androidplatform.net`) dengan jembatan pesan terketik `WKNative` (`WebMessageCompat`), pengunduhan APK `HttpURLConnection` + pelaporan progres *real-time* + instalasi via `FileProvider` & `REQUEST_INSTALL_PACKAGES`, serta bundel dependensi vendor lokal terverifikasi SHA-256.
4. **Asisten AI Hibrida & Offline Assets:** Supabase Edge Function `nawak-ai` + *silent fallback* NLU 5 lapis lokal + OCR & pembaca dokumen lokal (`Tesseract.js`, `PDF.js`, `Mammoth.js`, `SheetJS`, `jsPDF`) + 7 audio ElevenLabs MP3 *offline*.
5. **Build, Pengujian & Rilis APK Otomatis:** GitHub Actions (`.github/workflows/android-feature-validation.yml`, `android-webview-vendor.yml`, dan `build-apk.yml`) memvalidasi unit test, uji instrumentasi emulator Android, integritas aset vendor, serta membangun APK Android (`versionCode = 63`, `versionName = "2.1.2"`) untuk dipublikasikan ke **GitHub Releases**.

---

## Riwayat Perubahan
Lihat rincian lengkap pembaruan fitur, antarmuka, skema SQL, dan perbaikan bug pada [CHANGELOG.md](CHANGELOG.md).

Standar penomoran versi dan aturan rilis: [VERSIONING.md](VERSIONING.md).


---

## Lisensi & Hak Penggunaan

WargaKITA berstatus **Proprietary / All Rights Reserved**. Source code, desain, dokumentasi, branding, dan materi orisinal yang dimiliki pemegang hak cipta tidak diberikan sebagai lisensi open-source. Penggunaan ulang, modifikasi, distribusi, atau pembuatan karya turunan memerlukan izin tertulis terlebih dahulu.

Pemberitahuan ini **tidak mencakup** materi pihak ketiga yang tunduk pada lisensi masing-masing maupun data pribadi, data warga, dan informasi rahasia. Data pribadi bukan aset berlisensi dan tidak boleh diekstrak, dipublikasikan, atau digunakan ulang tanpa dasar hukum dan otorisasi yang sesuai.

Baca [LICENSE](LICENSE) untuk ketentuan lengkap.
