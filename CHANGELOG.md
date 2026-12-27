## [2.1.2] - 2026-12-27 (`applicationId = com.wargakita.fsw`, `versionCode = 63`, Owner: [`itsmefsw`](https://itsmefsw-portfolio.ai.studio/))
- **Detail Aplikasi:** Application ID `com.wargakita.fsw` • `v2.1.2` (`versionCode = 63`) • Owner [`itsmefsw`](https://itsmefsw-portfolio.ai.studio/)

### Palet Warna Material You Baru: Burgundy Klasik (`versionCode = 63`)
- **Palet Baru `burgundy_klasik` (`isNew: true`):** Menambahkan palet signature **Burgundy Klasik** (*Burgundy & rose elegan*, `#9E1B32` / `#FF8FAB`) lengkap dengan warna *light*, *dark*, `previewLight`, `previewDark`, dan `chartColors` sehingga menu **Tema & Mode Tampilan** kini memiliki **10 pilihan** dalam grid **5×2** simetris.
- **Badge Pill `"BARU"` (CSS Murni):** Menambahkan `.palette-new-badge` dengan CSS murni tanpa class arbitrary Tailwind di sudut kanan atas kartu palet yang memiliki `isNew: true` (`position: relative; overflow: visible;` pada kartu & grid) tanpa mengganggu posisi ikon centang aktif.
- **Integrasi Penuh:** Otomatis terhubung ke penyimpanan `localStorage`, mode Gelap/Terang, kapsul navigasi bawah (**Monokrom** / **Ikuti Tema**), warna grafik/chart, serta variabel CSS tema tanpa mengubah 9 palet yang sudah ada.

## [2.1.1] - 2026-12-23 (`applicationId = com.wargakita.fsw`, `versionCode = 62`, Owner: [`itsmefsw`](https://itsmefsw-portfolio.ai.studio/))
- **Detail Aplikasi:** Application ID `com.wargakita.fsw` • `v2.1.1` (`versionCode = 62`) • Owner [`itsmefsw`](https://itsmefsw-portfolio.ai.studio/)

### Perbaikan Permanen CSS Murni NawakAI & Port 6 Skill Konteks/Dokumen NawakAi (`versionCode = 62`)
- **Anti-Beda Preview vs APK (CSS Murni):** Menghapus ketergantungan pada class Tailwind arbitrer di modal NawakAI dan memindahkan seluruh aturan ukuran, padding, posisi, serta visibility ke CSS murni di blok `<style>` `index.html`.
- **Tombol Scroll Down (`↓`) Anti-Bocor:** Menambahkan `.nawak-scroll-bottom-btn.is-hidden, .nawak-scroll-bottom-btn.hidden { display: none !important; }` agar tombol `↓` 100% tersembunyi di Home NawakAI dan hanya muncul di On-Chat saat jarak scroll `> 80px` dengan animasi tekan `scale(0.9)` + `scrollTo({ behavior: "smooth" })`.
- **Menu Lampiran (`+`) & Rotasi Ikon:** Menetapkan posisi CSS murni `#nawakAttachPopover` (`position: absolute; left: 12px; bottom: 70px; z-index: 50; width: 210px; border-radius: 22px; padding: 8px; transform-origin: bottom left;`) lengkap dengan rotasi `45°` halus pada ikon `+` (`.is-open`).
- **Pill Preview Lampiran di Dalam Kapsul Input:** Mengubah `.nawak-composer-capsule` menjadi layout kolom fleksibel (`min-height: 46px; border-radius: 26px; padding: 6px 5px 6px 12px; gap: 5px;`) dan merender preview Foto/PDF/Dokumen sebagai pill ringkas (`.nawak-att-pill`: thumbnail/badge `24×24px`, nama terpotong `max-width: 155px`, tombol hapus `×` `18×18px`) tepat di dalam kapsul input di atas baris ketik.
- **Port 6 Skill Konteks, Riwayat & Dokumen dari `itsmeferry/NawakAi` (`8edcb9d`):**
  1. `sanitizeConversationHistory()` & `buildContextualStudioSteps()` — sanitasi riwayat percakapan (sensor NIK/KK 12–16 digit & nomor HP, mempertahankan pesan terakhir asisten lebih panjang) serta langkah proses kontekstual.
  2. `normalizeRegionalAndTypoPrompt()`, `REGIONAL_AND_WALIKAN_LEXICON`, & `isReformatOrCopyRequest()` (+ `VERBATIM_REFORMAT_SYSTEM_RULE`) — normalisasi typo/bahasa daerah/walikan serta deteksi permintaan format ulang/salin markdown verbatim.
  3. `heuristicPlan()` & `planUserRequest()` — memisahkan permintaan pembuatan PDF/Excel/Word dari data sebelumnya ke generator dokumen (tidak pernah salah diarahkan ke panduan impor `scan kk`).
  4. `generateDocumentArtifact()` (+ kartu download `.nawak-doc-card` di chat) — ekspor langsung PDF/Excel/Word `.docx` dari balasan asisten sebelumnya dengan simpan/bagikan native via `WKNative.saveAndShareBase64` di APK atau unduhan Blob di browser.
  5. `retrieveOptInMemories()` (opt-in lokal ringan dengan cosine similarity, blokir penuh NIK/KK/HP sensitif).
  6. `getSuggestionsBySurface()` & `enrichSystemInstructionWithSuggestion()` — pill saran dinamis kontekstual di Beranda NawakAI.
- **Kompatibilitas & Versi UI Bersih:** Mempertahankan `WKNative` (`speakText`/`stop_speak`/`saveAndShareBase64`), `NAWAK_AUDIO`, aset WebP/mata putih NawakAi (`27 + 8`), `wk_last_tenant_meta`, dan vendor offline Android; UI hanya menampilkan `v2.1.1` tanpa `VC 62`.

## [2.1.0] - 2026-12-23 (`applicationId = com.wargakita.fsw`, `versionCode = 61`, Owner: [`itsmefsw`](https://itsmefsw-portfolio.ai.studio/))
- **Detail Aplikasi:** Application ID `com.wargakita.fsw` • `v2.1.0` (`versionCode = 61`) • Owner [`itsmefsw`](https://itsmefsw-portfolio.ai.studio/)

### Audio/TTS Native, Compact Dynamic Toast, Timeline Event-Driven & Rollover Versi 0–10 (`versionCode = 61`)
- **Bridge Audio/TTS Native Android (`MainActivity.kt` + `NativeMessageProtocol.kt`):** Menambahkan command allowlisted **`speak_text`** dan alias **`stop_speak`** dengan `TextToSpeech` `Locale("id", "ID")` dan `UtteranceProgressListener` (`window.onNawakTtsDone`), dipanggil via `WKNative.speakText()` di APK Android dengan fallback otomatis ke `window.speechSynthesis` di browser web.
- **Global Toast Compact Pill Dinamis:** Mengubah `#toastBox` menjadi pill ringkas CSS murni (`.wk-toast-pill`: `padding: 7px 14px; font-size: 11px; max-width: 82vw; border-radius: 999px; white-space: nowrap;`), warna lebih terang mengikuti tema dinamis (`--md-primary-container` & `--md-on-primary-container`), posisi aman `bottom: calc(82px + max(12px, var(--wk-inset-bottom)))`, `z-index: 120`, serta pesan ringkas `"Suara belum tersedia"`.
- **Timeline Berpikir Event-Driven Ala Gemini:** Menambahkan `isNawakLightGreeting()` agar sapaan/ucapan ringan (`hi`, `hai`, `halo`, `pagi`, `siang`, `sore`, `malam`, `oke`, `makasih`, `terima kasih`, dll.) dijawab instan dengan **0 step** tanpa `.nawak-process-box`; callback real `onStep(label, kind)` menerima event SSE `status`/`tool`/`step`/`done` secara realtime; langkah analisis polos bertitik tipis `.nawak-tl-dot`, ikon outline solid (`--ng-bg`) hanya untuk `data`/`route`/`format` dan akhir `done` (`Selesai`, `font-weight: 500`); serta auto-collapse `<details>` dengan ringkasan hasil akhir.
- **Auto-Hide Panah Carousel `‹ ›` & Tombol Scroll Down `↓`:** Menyembunyikan `#nawakCarouselPrev` saat `scrollLeft <= 2` dan `#nawakCarouselNext` saat mencapai ujung kanan (tersinkron pada render, `scroll`, dan `resize`); menyembunyikan total `#nawakScrollBottomBtn` di Home dan hanya menampilkannya di On-Chat saat jarak scroll `> 80px` dengan feedback klik halus `scale(0.9)` + `scrollTo({ behavior: "smooth" })`.
- **Kartu Informasi Aplikasi & `VERSIONING.md` Rollover `0–10`:** Menukar urutan baris Pengaturan menjadi **`Lingkungan Aktif` → `Application ID` → `Versi Aplikasi` → `Pemilik`**, serta merapikan `VERSIONING.md` dengan aturan rollover `0–10` (`v2.0.10` → `v2.1.0`, `v2.10.10` → `v3.0.0`), tabel contoh, dan fungsi referensi `nextVersion(current)`.
- **Kompatibilitas & Versi UI Bersih:** Mempertahankan aset WebP/mata putih NawakAi, `NAWAK_AUDIO`, `wk_last_tenant_meta`, updater APK, dan vendor offline Android; UI hanya menampilkan `v2.1.0` tanpa `VC 61`.

## [2.0.10] - 2026-12-23 (`applicationId = com.wargakita.fsw`, `versionCode = 60`, Owner: [`itsmefsw`](https://itsmefsw-portfolio.ai.studio/))
- **Detail Aplikasi:** Application ID `com.wargakita.fsw` • `v2.0.10` (`versionCode = 60`) • Owner [`itsmefsw`](https://itsmefsw-portfolio.ai.studio/)

### Hotfix CSS Murni APK, Chip `Konsep C+`, Timeline Gemini & Regex Gambar (`versionCode = 60`)
- **Ukuran CSS Murni untuk WebView Offline APK:** Mengganti seluruh class Tailwind arbitrer yang hilang di `tailwind.min.css` offline dengan CSS murni di `<style>` — `.nawak-eyes-wrap` & `.nawak-eyes-img` (`14×14px !important`), tinggi modal `.nawak-gemini-modal` (`clamp(560px, calc(100dvh - 120px), 740px)`), padding `#nawakChatScroll` (`68px` atas / `92px` bawah), serta memindahkan `.nawak-sheet-handle` keluar dari flex bar `.nawak-hdr` (`padding-top: max(10px, env(safe-area-inset-top, 0px))`) agar tombol `Sync`, pill `NawakAI`, dan `Close` rapi tanpa bertabrakan dengan *"Proses berpikir"*.
- **Chip Sapaan `Konsep C+` Rapi & Presisi:** Membatasi `.nawak-bubble-card` (`max-width: 205px; padding: 9px 26px 9px 12px; border-radius: 18px; font-size: 11.4px; line-height: 1.38;`, latar solid `#182540` dark / `#ffffff` light), tombol `×` absolut (`top: 6px; right: 6px; width: 16px; height: 16px;`), jarak rapat ke maskot (`chipGap = 6`), dan panah `::before` `10×10px` miring `45°` mengarah langsung ke tubuh maskot.
- **Timeline Berpikir Gemini Presisi:** Menjadikan `.nawak-tl-rail` garis vertikal tunggal `1px` tanpa border ganda, teks analisis biasa tanpa ikon, hanya aksi nyata (`data`, `shield`, `route`, `format`) dan langkah akhir `Selesai` yang memakai badge ikon outline `11–12px` (`left: -22.5px`) berlatar `--ng-bg` agar garis terputus rapi, bobot `font-weight: 500` seragam, serta setiap jalur balasan (lokal, lampiran, dan Jalur Pintar) selalu ditutup dengan **`Selesai`**.
- **Perluasan Regex `smart_image`:** Menambahkan pola `buatin gambar`, `bikinin gambar`, `buatin poster`, `bikinin poster`, dan `buat poster` pada `classifyNawakRoute()` agar permintaan pembuatan gambar/poster berbahasa santai langsung diarahkan ke intent `smart_image`.
- **Kompatibilitas & Versi UI Bersih:** Mempertahankan `WKNative`, `NAWAK_AUDIO`, aset WebP/mata putih NawakAi, `wk_last_tenant_meta`, `MainActivity.kt` updater, dan vendor offline Android; UI hanya menampilkan `v2.0.10` tanpa `VC 60`.

## [2.0.9] - 2026-12-23 (`applicationId = com.wargakita.fsw`, `versionCode = 59`, Owner: [`itsmefsw`](https://itsmefsw-portfolio.ai.studio/))
- **Detail Aplikasi:** Application ID `com.wargakita.fsw` • `v2.0.9` (`versionCode = 59`) • Owner [`itsmefsw`](https://itsmefsw-portfolio.ai.studio/)

### Overlay Transparan NawakAI, Timeline Realtime, Auto-Dock `4.5s` & Dynamic Splash (`versionCode = 59`)
- **Floating Transparent Header & Composer + Soft Edge Fade:** Menghapus pita scrim gelap keras dan `border-top` pada modal NawakAI; header (`.nawak-hdr`) dan composer (`#nawakComposerArea`) kini floating transparan penuh dengan fade halus senada variabel `--ng-bg` (`--ng-bg-rgb`) — hanya 3 kontrol header (`Sync`, pill `NawakAI • RT xx`, `Close`), tombol bulat `+`, dan kapsul input yang solid (`#16223a` dark / surface tema light).
- **Auto-Fit Full-Bleed Chat & Tombol Scroll Cerdas:** Ruang scroll penuh di belakang overlay (`padding-top: 62px; padding-bottom: 84px;`), tinggi modal responsif `clamp(560px, calc(100dvh - 150px), 740px)`, bubble user `border-radius: 22px` (`max-width: 82%`), seluruh aksi bot aktif (Like, Dislike, Share, Copy, More `⋯`, TTS), serta tombol `↓` (`bottom: 72px; z-index: 35`) hanya muncul di **On-Chat** saat scroll naik `> 60px`.
- **Gemini-Style Realtime Thinking Timeline:** Mengganti tampilan proses berpikir dengan loader mata putih mini (`13.5px`, kedip halus saat `thinking`), chevron SVG `12×12px`, rail vertikal tipis `1px`, langkah redup `10.2px`, ikon outline kecil hanya pada langkah aksi nyata (`data`, `shield`, `route`, `format`), dan langkah akhir **`Selesai`** dengan ikon centang bulat.
- **Beranda NawakAI M3 Expressive & Carousel Khusus Home:** Memperkaya kartu `2×2` dengan ikon + judul + subjudul 1 baris (`Ringkasan Kas`, `Cek Tunggakan`, `Data Janda`, `Office & Export`), memindahkan carousel pill saran ke **khusus Beranda NawakAI** (dihapus dari On-Chat) lengkap dengan tombol **`‹` / `›`** dan fade tepi membulat.
- **Floating Dock Auto-Peek `4.5s` & Chip `Konsep C+`:** Menjamin `#openNawakAIBtn` kembali ke mode `peek` `4.5 detik` setelah sapaan/ketuk/drag/tutup modal selesai melalui `scheduleNawakDock(4500)`, serta menyederhanakan `#nawakWelcomeBubble` menjadi chip sapaan ringkas (`border-radius: 18px`) tanpa header besar.
- **Dynamic Multi-Tenant Splash Screen (`wk_last_tenant_meta`):** Menyimpan `{ id, number, subtitle }` saat login sukses / sesi valid / ganti RT (tidak dihapus saat logout). Sebelum login pertama, `#wkSplashBadge` dan `#wkSplashSub` disembunyikan sehingga hanya tampil **`WargaKITA`**; setelah login, splash otomatis menyesuaikan lingkungan login terakhir tanpa mengubah animasi WebP/CSS bawaan.
- **Kompatibilitas & Versi UI Bersih:** Mempertahankan `WKNative`, `NAWAK_AUDIO`, aset WebP/mata putih NawakAi, `MainActivity.kt` updater, serta vendor offline Android; UI hanya menampilkan `v2.0.9` tanpa `VC 59`.

## [2.0.8] - 2026-12-23 (`applicationId = com.wargakita.fsw`, `versionCode = 58`, Owner: [`itsmefsw`](https://itsmefsw-portfolio.ai.studio/))
- **Detail Aplikasi:** Application ID `com.wargakita.fsw` • `v2.0.8` (`versionCode = 58`) • Owner [`itsmefsw`](https://itsmefsw-portfolio.ai.studio/)

### NawakAI Hybrid Engine, Skill Role-Gated, Polish UI `NgobrolView` & Auto-Updater (`versionCode = 58`)
- **Hybrid Engine & Privasi Multi-Tenant:** Menambahkan intent router `classifyNawakRoute()` (`fast_local`, `smart_draft`, `smart_open`, `smart_image`, `smart_search`, `smart_pdf`, `smart_excel`, `smart_word`), `NAWAK_RT_PROMPT_TEMPLATES`, serta `sanitizeContextForExternalBff()` yang menyensor angka 12–16 digit (NIK/KK) dan nomor HP sebelum dikirim ke BFF eksternal.
- **Jalur Pintar Streaming SSE & Auto-Fallback:** Integrasi streaming SSE (`/api/gemini/stream`) via `wk_nawakai_bff_url` (konfigurasi khusus `developer_admin`, default kosong) dengan timeout `4500ms` dan auto-fallback mulus ke Supabase Edge Function (`getNawakAIEndpoint()`) tanpa menyimpan API key server di client/APK.
- **Skill Lanjutan Role-Gated & Kuota Harian:** Membatasi skill gambar, pencarian ringan, dan office (PDF/Excel/Word) untuk `developer_admin` / pengurus (flag `wk_nawakai_public_skills = "0"` default) lengkap dengan kuota harian lokal (`wk_nawakai_skill_quota_YYYYMMDD`) dan pesan fallback ramah Bahasa Indonesia.
- **Perbaikan Bug & UI Resmi `NgobrolView.tsx`:** Memindahkan popover lampiran tombol `+` ke atas composer dock (`z-index: 60`), menyelaraskan scrim kaca gelap tipis header atas & composer bawah secara simetris (isi header pill `[maskot] NawakAI • RT 17`, refresh, dan tutup tetap identik `v2.0.6`), menampilkan jawaban bot *unboxed* tanpa header ganda, blok kode `markdown` + `Salin`, baris aksi Like/Dislike/Share/Copy/Lainnya/TTS, tombol scroll-to-bottom (`↓`), serta blok `Proses berpikir` bergaya resmi (`16×16px` mata putih, chevron SVG `14×14px`, `border-l-2`, tanpa bullet `•` besar atau baris `Selesai`).
- **Pengaturan Switcher RT & Auto-Updater APK:** Mengubah pill `RT 17` pojok kanan atas Pengaturan menjadi tombol rounded `h-10` sekaligus switcher `RT 17 ↔ RT 15` (khusus `developer_admin`, read-only untuk role lain), menghapus tombol terpisah `Ganti Lingkungan`, mengaktifkan auto-download APK update dengan notifikasi Android progress bar `0–100%` (`NotificationCompat.setProgress`, cek `POST_NOTIFICATIONS` Android 13+, `FileProvider` install intent, guard `isDownloadingApk`), serta menggabungkan tombol update menjadi 1 tombol dinamis auto-hide.
- **Kompatibilitas & Versi UI Bersih:** Mempertahankan `WKNative`, `NAWAK_AUDIO`, aset WebP/mata putih NawakAi, dan vendor offline; UI hanya menampilkan `v2.0.8` tanpa `VC 58`.

## [2.0.7] - 2026-12-23 (`applicationId = com.wargakita.fsw`, `versionCode = 57`, Owner: [`itsmefsw`](https://itsmefsw-portfolio.ai.studio/))
- **Detail Aplikasi:** Application ID `com.wargakita.fsw` • `v2.0.7` (`versionCode = 57`) • Owner [`itsmefsw`](https://itsmefsw-portfolio.ai.studio/)

### Mata Putih NawakAi, Chatbox Detached `+` & Floating Dock Ngintip (`versionCode = 57`)
- **Aset Mata Putih Resmi (`NawakAi_Eyes_White_Pack.zip`):** Menyalin 8 file `*_eyes.webp` lossless transparan `128×128` (~8,5 KB) ke `assets/nawakai/eyes/` (Web / GitHub Pages) dan `android/app/src/main/assets/nawakai/eyes/` (Android WebView offline, 100% lokal tanpa CDN).
- **Ikon `Proses NawakAI` & Beranda `"Ada yang bisa dibantu?"`:** Mengganti `nawakFaceOnlySvg` dan SVG smiley biru berpipi pink dengan mata putih murni, lengkap dengan animasi kedip halus CSS (`nawakAliveEyes`), pergantian frame asli setiap `~5,2` detik (dibersihkan otomatis saat modal ditutup), serta tap-to-cycle seluruh 8 ekspresi mata putih. Header pill `[maskot] NawakAI • RT 17`, tombol refresh, dan tombol tutup tetap dipertahankan persis seperti `v2.0.6`.
- **Chatbox Gaya Resmi `itsmeferry/NawakAi`:** Memisahkan tombol **`+` bulat `56×56px`** di kiri kapsul input (`border-radius: 30px`, ikon `+` berputar `45°` saat menu lampiran terbuka) dengan dukungan mode **Transparan + Blur** (scrim gradasi gelap saat pesan melintas di bawah chatbox) dan **Solid (OLED)**.
- **Floating Launcher Mode Dock Ngintip (`#openNawakAIBtn`):** Menjadikan `#openNawakAIBtn` dock *peek* dinamis (`position: fixed`, `overflow-x: clip`, miring `-26°` kanan / `+26°` kiri dengan napas tipis), keluar tegak saat greeting/aktif lalu kembali *peek*, serta auto-snap kiri/kanan dengan batas vertikal aman (`wk_nawak_pos` `{ side, y }` kompatibel format lama `{ x, y }`).
- **Kompatibilitas & Versi UI Bersih:** Mempertahankan `WKNative`, `NAWAK_AUDIO`, dan vendor offline Android; UI hanya menampilkan `v2.0.7` (tanpa `VC 57`).

## [2.0.6] - 2026-12-23 (`applicationId = com.wargakita.fsw`, `versionCode = 56`, Owner: [`itsmefsw`](https://itsmefsw-portfolio.ai.studio/))
- **Detail Aplikasi:** Application ID `com.wargakita.fsw` • `v2.0.6` (`versionCode = 56`) • Owner [`itsmefsw`](https://itsmefsw-portfolio.ai.studio/)

### Penggantian Maskot Resmi NawakAi (WebP Pack, Zero Inline SVG) (`versionCode = 56`)
- **Aset Resmi NawakAi Offline (`256×256` WebP Transparan):** Menyalin seluruh 27 file WebP dan `mascot-animator.css` dari `NawakAi_Mascot_Complete_Pack.zip` (`app-ready-webp/`) ke `assets/nawakai/` (Web / GitHub Pages) dan `android/app/src/main/assets/nawakai/` (Android WebView offline, 100% lokal tanpa CDN).
- **Pemetaan 8 Mood Unik Tanpa Ekspresi Ganda:** Mengganti vektor inline `getNawakSvg()` & `getNawakMiniFaceSvg()` di `index.html` dan `android/app/src/main/assets/wargakita.html` dengan `<img>` WebP resmi tanpa mulut: `idle` (`13_surprised_wide.webp`), `welcome` (`10_joyful_hop.webp`), `thinking` (`19_deep_thinking.webp`), `proud` (`23_cool_smug.webp`), `shocked` (`21_goofy_mismatched.webp`), `party` (`16_laughing_out_loud.webp`), `update` (`20_speedy_determined.webp`), dan `mini_face` (`11_playful_wink_tilt.webp`).
- **5 Reaksi Ketuk (`NAWAK_TAP_REACTIONS`):** Menambahkan 5 ekspresi reaksi ketuk berbeda (`05_goofy_cross_eyes`, `09_cozy_half_lidded`, `17_shy_bashful`, `25_sneaky_side_peek`, `26_laser_focused`) dengan animasi `.anim-pop` saat maskot launcher diketuk.
- **Kompatibilitas Penuh & Versi UI Bersih:** Mempertahankan seluruh `WKNative`, `NAWAK_AUDIO`, drag position, `localStorage` (`wk_nawak_*`), vendor offline, serta tetap menyembunyikan `Version Code` (`VC 56`) di seluruh antarmuka (hanya menampilkan `v2.0.6`).

## [2.0.5] — 2026-12-22 (`applicationId = com.wargakita.fsw`, `versionCode = 55`, Owner: [`itsmefsw`](https://itsmefsw-portfolio.ai.studio/))
- **Detail Aplikasi:** Application ID `com.wargakita.fsw` • `v2.0.5` (`versionCode = 55`) • Owner [`itsmefsw`](https://itsmefsw-portfolio.ai.studio/)

### Polish Tema, Gaya Kartu, Pill Lokasi & Bulan, Ikon Dompet, Warna Navbar & Audit Bahasa ID (`versionCode = 55`)
- **Ikon & Spacing `Material You Dynamic Color`:** Mengganti ikon bintang dengan ikon *wand-sparkles* *thin-stroke* (`20×20` di dalam wadah `40×40`), menambahkan `gap: 14px`, `padding-top: 16px`, serta `flex: 1; min-width: 0` agar teks dan deskripsi lega dan tidak bertabrakan dengan ikon maupun garis pemisah.
- **Pindah `Gaya Kartu` (`Kaca` | `Solid`) ke `Tema & Mode Tampilan`:** Menghapus baris `Gaya Kartu` dari kartu **Tampilan & Bahasa** di halaman utama **Pengaturan** dan memindahkannya ke dalam kartu **Mode Tampilan & Material You** di sub-halaman **Tema & Mode Tampilan** (subjudul ringkas `<Palet> • <Mode> • <Kaca/Solid>`).
- **Subtitle `Lainnya` & Pill Lokasi Tenant:** Menghapus `RT 17 / RW 03` dari subjudul header **Lainnya** sehingga menjadi **`Pusat menu & laporan`**, serta menampilkan 2 pill berdampingan di bawah nama profil: **`● RT 17 / RW 03`** (emerald) dan nama lokasi tenant (**`Kebonagung`**, amber tonal).
- **Penyeragaman Pill Bulan & Subtitle `Kas RT`:** Menyeragamkan ukuran pemilih bulan `< Desember 2026 >` di **Kas RT** dan **Data KK & Iuran** dengan class bersama `.wk-month-pill` (`height: 36px; min-width: 176px`), panah `24×24`, dan ikon kalender `15×15`, serta menghapus nomor RT dari subjudul **Kas RT** menjadi **`Arus kas & iuran warga`**.
- **Ikon `Iuran` Dompet & Custom Warna Bottom Navbar:** Mengganti ikon tab **Iuran** menjadi **Dompet (*Wallet*)** outline ↔ filled, serta menambahkan opsi **Warna Bottom Navbar** (**`Monokrom`** default `#040404` / `#1e1e20` atau **`Ikuti Tema`** ultra-flat mengikuti palet aktif) yang tersimpan di `wk_navbar_color_mode`.
- **Audit i18n Menyeluruh (10 Bahasa):** Memastikan mode **ID** konsisten berbahasa Indonesia (`Kas RT`, `Menunggu Persetujuan`, `Disetujui`, `Ditolak`, `Templat & Ekspor`, `Atur Ulang`, dll. — tanpa sisa `Cash RT` pada label UI) serta seluruh tab, navbar, header, modal, dan Pengaturan ikut berubah *live* saat mengganti ke 10 bahasa.
- **Tampilan Versi UI Bersih:** Tetap menyembunyikan `Version Code` (`VC 55`) dari seluruh UI aplikasi (hanya menampilkan `v2.0.5`).

## [2.0.4] — 2026-12-22 (`applicationId = com.wargakita.fsw`, `versionCode = 54`, Owner: [`itsmefsw`](https://itsmefsw-portfolio.ai.studio/))
- **Detail Aplikasi:** Application ID `com.wargakita.fsw` • `v2.0.4` (`versionCode = 54`) • Owner [`itsmefsw`](https://itsmefsw-portfolio.ai.studio/)

### Polish Header, Profile Pill, Action Pill, Login CTA, Menu `Bahasa` (10 Bahasa) & Menu `Tema & Mode Tampilan` (`versionCode = 54`)
- **Header `Data KK & Iuran` 2 Baris Bersih:** Memisahkan baris judul penuh **`Data KK & Iuran`** (`white-space: nowrap`, anti-terpotong) + pill jumlah KK di baris pertama, dengan subjudul progres dan pemilih bulan `< Desember 2026 >` yang seimbang tanpa overflow pada layar 360px–412px.
- **Card Profil Tab `Lainnya`:** Menghapus teks non-pill `Superuser • Level Tertinggi` di bawah nama pengguna, memindahkan identitas lingkungan **`● RT 17 / RW 03`** ke baris kedua tepat di bawah nama sebagai pill tonal hijau/emerald yang berbeda kontras dari pill peran (`SUPERUSER`).
- **Pill Aksi Kanan Atas Dashboard:** Menambahkan tombol toggle cepat **Light / Dark Mode** (ikon Matahari / Bulan *thin-stroke*, tersimpan ke `wk_theme`), menghapus seluruh garis pemisah vertikal (`|`), dan meratakan jarak 3 tombol (**Siaran**, **Light/Dark**, **Notif**).
- **Tombol Login Umum:** Mengubah teks tombol submit Login dari `Masuk ke <RT> →` menjadi **`Login`** tanpa unsur nomor RT.
- **Sub-halaman `Bahasa` (10 Bahasa, Live i18n):** Menambahkan menu khusus **`Bahasa`** di `Pengaturan` dengan 2 grup (**Indonesia & Internasional**: `ID`, `EN`, `MS`; **Bahasa Daerah Nusantara**: `JV`, `SU`, `MA`, `MI`, `BJ`, `BA`, `BT`), checkmark aktif, dukungan tombol *back* header & Android hardware back, serta translasi real-time lintas UI dengan fallback otomatis ke Bahasa Indonesia (`id`).
- **Sub-halaman `Tema & Mode Tampilan` (9 Palet Material You + Dynamic Color):** Menambahkan menu khusus bertata letak 3 kartu preview wireframe (**Sistem**, **Terang**, **Gelap**), switch **Material You Dynamic Color** (`wk_dynamic_color`), dan grid 2 kolom **9 palet warna** (*Samudra Blue, WargaKITA Green, Mint & Lavender, Lavender Violet, Lime Citrus, Krem Hangat, Koral Senja, Teal Nusantara, Slate Minimal*).
- **Kunci Bottom Navbar Monokrom & Versi UI Bersih:** Mempertahankan bottom navbar Monokrom Elegan flat (`#040404` / pill aktif `#1e1e20`, `box-shadow: none`, tanpa Dynamic Color) dari `v2.0.3` serta tetap menyembunyikan `Version Code` dari seluruh UI aplikasi.

## [2.0.3] — 2026-12-22 (`applicationId = com.wargakita.fsw`, `versionCode = 53`, Owner: [`itsmefsw`](https://itsmefsw-portfolio.ai.studio/))
- **Detail Aplikasi:** Application ID `com.wargakita.fsw` • `v2.0.3` (`versionCode = 53`) • Owner [`itsmefsw`](https://itsmefsw-portfolio.ai.studio/)

### Bottom Navbar Monokrom Elegan & Exact 5 SVG Icon Pairs (`versionCode = 53`)
- **Monokrom Elegan Flat (`#040404` / `#1e1e20`):** Memperbarui **bottom navbar** (`.wk-bottom-nav`) menjadi kapsul hitam flat (`background: #040404; border: 1px solid rgba(255, 255, 255, 0.06); border-radius: 9999px; height: 62px; padding: 6px 10px; box-shadow: none;`) tanpa bayangan 3D/bevel/emboss.
- **Matikan Dynamic Color Khusus Bottom Navbar:** Menghapus override `--wk-nav-*` dari `applyMaterialPaletteCSS()` serta mengunci fallback `reduced-glass` dan `prefers-reduced-transparency` agar bottom navbar selalu konsisten hitam-putih elegan di semua tema (**Dinamis**, **Samudra**, **Zamrud**, **Violet**, **Koral**) pada mode **Terang** maupun **Gelap**.
- **State Aktif & Nonaktif Presisi:** Item tidak aktif tampil transparan tanpa label dengan ikon *outline* (`rgba(255, 255, 255, 0.88)`, `stroke-width: 1.8`), sedangkan item aktif tampil dalam kapsul `#1e1e20` (`height: 46px; padding: 0 16px 0 13px; border-radius: 9999px; gap: 8px;`) berisi ikon *filled* putih solid + label satu baris dengan transisi halus `cubic-bezier(.22,.8,.28,1)`.
- **5 Pasangan Ikon SVG Exact (`24×24`, Outline ↔ Filled):** Memasang ikon *Rounded Home* (**Beranda**), *Rounded Profile* (**Warga**), *Rounded Bag* (**Iuran**), *Stacked Double Bookmark* (**Catat Kas**), dan *2×2 Rounded Category Grid* (**Lainnya**).

## [2.0.2] — 2026-12-22 (`applicationId = com.wargakita.fsw`, `versionCode = 52`, Owner: [`itsmefsw`](https://itsmefsw-portfolio.ai.studio/))
- **Detail Aplikasi:** Application ID `com.wargakita.fsw` • `v2.0.2` (`versionCode = 52`) • Owner [`itsmefsw`](https://itsmefsw-portfolio.ai.studio/)

### Flat Dynamic Navbar, Dev Panel Polish, Version-Only UI & Spacing Fixes (`versionCode = 52`)
- **Tampilan Versi Bersih di Seluruh UI:** Menyembunyikan teks `Version Code` / `(VC xx)` di seluruh antarmuka aplikasi (badge versi, kartu **Lingkungan & Aplikasi**, modal **Pembaruan Aplikasi Tersedia**, catatan rilis dalam modal dengan pembersihan otomatis tag `(VC xx)`/`(Version Code: xx)`, notifikasi update, toast, dan footer Login) sehingga pengguna hanya melihat nomor versi (`v2.0.2`). Nilai `versionCode = 52` tetap dipertahankan secara internal di `build.gradle.kts`, mekanisme pengecekan update, `CHANGELOG.md`, `README.md`, dan nama berkas APK.
- **Changelog Langsung di Kartu `Lingkungan & Aplikasi`:** Menambahkan kotak gulir ringkas `.wk-changelog-box` di menu **Pengaturan** yang menampilkan daftar `APP_RELEASE_NOTES` rilis aktif tanpa menampilkan teks `Version Code`.
- **Pembatasan `Ganti Lingkungan` Khusus Developer:** Tombol **Ganti Lingkungan** di menu **Pengaturan** hanya tampil untuk peran `developer_admin`, dilengkapi guard runtime pada `switchTenant()` dan `showSwitchTenantModal()` saat sesi sudah login (pemilihan lingkungan pra-login melalui *Hero Location Chip* tetap aktif).
- **Redesign Floating Pill Bottom Navbar — Flat & Dinamis:** Menghilangkan efek bevel, *inner highlight*, dan *drop-shadow* berat (`box-shadow: none`). Container pill luar (`height: 60px; padding: 6px; border-radius: 9999px`) tetap mengikuti **Dynamic Color** untuk kelima palet (**Dinamis**, **Samudra**, **Zamrud**, **Violet**, **Koral**) pada mode **Terang** & **Gelap**. Tab aktif menampilkan *inner pill* tonal datar berisi ikon *filled* + label (`12px`, `font-weight: 700`), sementara tab nonaktif hanya menampilkan ikon *outline*.
- **Penyeragaman Jarak Bawah & Perampingan Floating Action Pill:** Menambahkan token global `--wk-nav-clearance` pada `.scroll-area` di semua tab serta menghapus padding bawah duplikat (`pb-4`/`pb-5`/`pb-6`) yang tidak seragam. Tombol mengambang **Tambah Warga**, **Catat Bayar**, dan **Catat Kas** dirampingkan menjadi pill *full-rounded* (`height: 42px; border-radius: 9999px;`) dengan penyelarasan posisi **NawakAI** di atasnya.
- **Polish `Panel Khusus Developer`:** Mengganti blok header biru penuh dengan header datar yang menyatu dengan *surface* *bottom sheet*, ikon `40×40` tonal di kiri, tombol tutup bundar netral di kanan, tombol pill *full-rounded* sejajar untuk **Kelola User** & **Ubah Password User**, serta tombol *danger-tonal* untuk **Reset Data Bulan Ini ke 0**.
- **Perapian Layar Login & Header Dashboard:** Menghapus tombol **Ajukan RT Baru** dari layar Login dan *sheet* pemilih lingkungan, mengganti `com.wargakita.fsw` di footer Login dengan pill versi **`v2.0.2`**, menyembunyikan badge `#wkRealtimeBadge` dari header Dashboard, serta mengubah identitas RT/RW menjadi pill tonal `.wk-rt-header-pill`.

## [2.0.1] — 2026-12-22 (`applicationId = com.wargakita.fsw`, `versionCode = 51`, Owner: [`itsmefsw`](https://itsmefsw-portfolio.ai.studio/))

- **Detail Aplikasi:** Application ID `com.wargakita.fsw` • `v2.0.1` (`versionCode = 51`) • Owner [`itsmefsw`](https://itsmefsw-portfolio.ai.studio/)

### Login Konsep B, Dynamic Navbar, Bento Grid `Lainnya`, & Halaman `Pengaturan` (`versionCode = 51`)

- **Redesign Layar Login — Konsep B:** Mengganti layout dua kartu menjadi satu *Hero Location Chip* (`#openTenantPickerBtn`) bergaya pill di bawah judul aplikasi, satu kartu form kredensial ringkas dengan ikon & tombol **`Masuk ke <RT> →`**, serta tombol pill **`Ajukan RT Baru`** (`#openRequestRtBtn`) yang terhubung ke persetujuan Developer via WhatsApp (`DEVELOPER_WA_NUMBER`).
- **Bottom Sheet Pemilih Lingkungan RT & Pengajuan RT Baru:** Menambahkan sheet **`Pilih Lingkungan RT`** dengan pencarian real-time (RT, RW, atau kelurahan), indikator centang lingkungan aktif, perpindahan tenant instan tanpa reload, serta form **`Ajukan RT Baru`** yang menyusun pesan WhatsApp siap kirim ke Developer.
- **Dynamic Color untuk Floating Pill Bottom Navbar:** Menyelaraskan warna container `.wk-bottom-nav`, tab aktif (`primaryContainer` / `onPrimaryContainer`), tab nonaktif, dan gradasi `.wk-bottom-scrim` agar otomatis mengikuti palet aktif (**Dinamis**, **Samudra**, **Zamrud**, **Violet**, **Koral**) di mode **Terang** & **Gelap** termasuk mode *Solid / reduced-glass*.
- **Perbaikan Divider `"Lingkungan Aktif"` & Posisi Default `NawakAI`:** Merapikan garis pemisah baris **`Lingkungan Aktif`** di menu Lainnya agar membentang penuh mengikuti warna `outline-variant`, serta menurunkan posisi awal tombol mengambang **`NawakAI`** (`bottom: calc(70px + var(--wk-inset-bottom)); right: 12px;`) agar tidak menutupi angka tanggal pada kalender warga.
- **Redesign Menu `Lainnya` — Konsep B (Bento Grid Hub):** Merampingkan 8 kartu bertumpuk menjadi *Mini Profile Card* (1 baris + tombol **`Edit`**), banner **`Siaran Info Warga`**, **Bento Grid 2×2** (*Laporan Bulanan*, *Rekap Tahunan*, *Database Warga*, serta *Panel Developer* khusus `developer_admin` dengan fallback *full-width* simetris untuk non-developer), dan pratinjau **`Riwayat Aktivitas (3 Terbaru)`**.
- **Halaman `Pengaturan` Terpisah:** Memindahkan kontrol **Akun & Keamanan** (*Foto & Edit Profil*, *Ganti Foto*, *Ubah Password*, *Keluar Akun* dengan konfirmasi aman), **Tampilan & Bahasa** (5 palet *Dynamic Color*, mode *Terang/Gelap/Otomatis*, gaya *Kaca/Solid*, bahasa *ID/EN/JV*), serta **Lingkungan & Aplikasi** (*Lingkungan Aktif*, *Application ID*, *Owner*, *Versi Aplikasi*, *Ganti Lingkungan*, *Unduh APK*, *Cek Update*) ke sub-halaman **`Pengaturan`** yang dibuka lewat ikon gear (`⚙️`) dan mendukung tombol *back* Android/`popstate`.
- **Bottom Sheet Fitur Berat & Perbaikan Bug `v2.0.0`:** Memindahkan **`Laporan Keuangan 1 Bulan`**, **`Rekap Kas Tahunan`**, **`Import & Export Database`**, **`Panel Developer`**, dan **`Riwayat Aktivitas`** lengkap ke *Bottom Sheet* yang dapat digulir, menambahkan deduplikasi defensif kategori pemasukan/pengeluaran/KK belum lunas agar tidak terjadi render ganda, serta memperbaiki pemotongan angka KPI dengan grid 2×2, `tabular-nums`, dan `line-height` lega.
- **Sinkronisasi `assets/wargakita.html` & Bump Versi `v2.0.1` (`VC 51`):** Seluruh pembaruan disinkronkan ke WebView Android sambil mempertahankan jembatan keamanan `WKNative` dan aset vendor lokal *offline*, diikuti pembaruan `build.gradle.kts`, `README.md`, dan `CHANGELOG.md`.

## [2.0.0] — 2026-12-22 (`applicationId = com.wargakita.fsw`, `versionCode = 50`, Owner: [`itsmefsw`](https://itsmefsw-portfolio.ai.studio/))

- **Detail Aplikasi:** Application ID `com.wargakita.fsw` • `v2.0.0` (`versionCode = 50`) • Owner [`itsmefsw`](https://itsmefsw-portfolio.ai.studio/)

### Rebrand Global, Multi-Tenant `TENANT_REGISTRY`, & Migrasi `com.wargakita.fsw` (`versionCode = 50`)
- **Penyatuan Multi-Tenant (`TENANT_REGISTRY`):** Menggabungkan operasional **RT 17** dan **RT 15** (serta siap dikembangkan untuk RT/komunitas lain) ke dalam satu aplikasi terpadu dengan pemilih lingkungan di layar Login & menu Lainnya, migrasi otomatis cache lokal 1× khusus `rt17`, serta isolasi penuh sesi auth Supabase, `localStorage`, IndexedDB, state in-memory, Realtime channel, dan WebSocket per tenant.
- **Migrasi `applicationId` / `namespace` & Package Kotlin:** Berpindah dari `id.kebonagung.rt17.wargakita` ke **`com.wargakita.fsw`**, memindahkan seluruh 10 file Kotlin (`main`, `debug`, `test`, `androidTest`) via `git mv`, memperbarui broadcast action `ACTION_DISMISS_LIVE_NOTIF`, serta mengganti label launcher Android menjadi **`WargaKITA`**.
- **Sinkronisasi `assets/wargakita.html` dengan `index.html`:** Menyelaraskan seluruh pembaruan Phase 2 & Phase 3 ke aset WebView Android sambil mempertahankan jembatan keamanan `WKNative` dan bundel aset vendor lokal *offline* (`WebViewAssetLoader`).
- **Persiapan Repositori Publik Global (`itsmeferry/WargaKITA`):** Memperbarui URL updater GitHub, kebijakan `WebViewSecurityPolicy`, dokumentasi `README.md`, workflow rilis APK (`WargaKITA-v2.0.0-VersionCode-50.apk`), dan contoh CSV impor warga agar netral lintas lingkungan.
- **Catatan Rollout Android (Pengguna Lama):** Karena `applicationId` berubah dari `id.kebonagung.rt17.wargakita` ke `com.wargakita.fsw`, Android memperlakukannya sebagai aplikasi baru. Pengguna lama RT 17 perlu menginstall APK `WargaKITA` v2.0.0 secara manual 1×, login ulang, lalu menghapus (uninstall) aplikasi lama.

## [1.17.11] — 2026-12-17 (`applicationId = id.kebonagung.rt17.wargakita`, `versionCode = 41`, Owner: [`itsmefsw`](https://itsmefsw-portfolio.ai.studio/))

- **Detail Aplikasi:** Application ID `id.kebonagung.rt17.wargakita` • `v1.17.11` (`versionCode = 41`) • Owner [`itsmefsw`](https://itsmefsw-portfolio.ai.studio/)

### Penyempurnaan Proporsi Floating Bottom Navbar, Pill Header Dashboard, & Vendor CSS (`versionCode = 41`)
- **Penyempurnaan Floating Pill Bottom Navbar:** Menyesuaikan tinggi pil bawah menjadi lebih ramping (`52px`, *inner pill* `42px`), menghilangkan ruang kosong berlebih pada tab aktif (*hug icon + label* `11.5px` rata tengah optik), menyeimbangkan distribusi 4 ikon nonaktif di ruang tersisa, serta menambahkan animasi transisi masuk halus saat berganti tab (`.scroll-area.fade-in ~ .wk-bottom-nav`).
- **Penyederhanaan & Proporsi Pill Pojok Kanan Atas Dashboard:** Menghapus tombol sync/refresh di bagian tengah pil atas sesuai masukan pengguna (menyisakan tombol Siaran Info + pemisah tipis + Notifikasi `#openNotifBtn`), serta mengunci ukuran ikon (`17px` / `18px`) dan badge notifikasi (`.wk-bell-badge`) via CSS eksplisit agar presisi di WebView *offline*.
- **Perbaikan Kompatibilitas Tailwind Vendor & Tipografi Header:** Mengganti kelas utilitas arbitrer yang tidak terkompilasi di `vendor/tailwind/3.4.17/tailwind.min.css` (`w-[18px]`, `h-[18px]`, `h-[30px]`, `text-[17px]`, `text-[19px]`, `min-w-[18px]`), merapikan tanda baca sapaan Dashboard (`Selamat Sore • RT 17 / RW 03`), serta menyelaraskan *clearance* `.fab-btn`, NawakAI, `.wk-bottom-scrim` (`82px`), dan `#scrollArea`.
- **Sinkronisasi Versi `v1.17.11` (`versionCode = 41`):** Memperbarui `APP_VERSION` / `APP_VERSION_CODE` di HTML web & Android, `android/app/build.gradle.kts`, `README.md`, `CHANGELOG.md`, dan workflow rilis APK.

## [1.17.10] — 2026-12-17 (`applicationId = id.kebonagung.rt17.wargakita`, `versionCode = 40`, Owner: [`itsmefsw`](https://itsmefsw-portfolio.ai.studio/))

- **Detail Aplikasi:** Application ID `id.kebonagung.rt17.wargakita` • `v1.17.10` (`versionCode = 40`) • Owner [`itsmefsw`](https://itsmefsw-portfolio.ai.studio/)

### Sticky Header Terpadu, Floating Pill Navbar + Blur Scrim, & Perbaikan Responsivitas (`versionCode = 40`)
- **Sticky Header Terpadu di Semua Menu (`.wk-sticky-header`):**
  - Memindahkan header seluruh layar (*Dashboard, Data Warga, Data KK & Iuran, Detail KK, Cash RT, Lainnya & Laporan*) ke luar area gulir (`#scrollArea`) dengan `padding-top: calc(10px + var(--wk-inset-top))` serta gradient scrim halus (`::after`) tanpa garis batas keras.
  - Menambahkan listener scroll bertrotle `requestAnimationFrame` (`{ passive: true }`) untuk mengaktifkan efek *frosted glass* (`.is-scrolled`) saat konten digulir (`scrollTop > 8`), serta sinkronisasi otomatis saat pemulihan posisi scroll.
  - **Dashboard:** Menggabungkan `#openBroadcastBtn`, `#dashManualRefreshBtn`, dan `#openNotifBtn` + `#wkBellBadge` ke dalam satu *rounded pill* terpadu (`.wk-header-pill`) dengan pemisah vertikal tipis (`.wk-header-pill-divider`) dan animasi putar halus (`.wk-spin-once`) saat refresh diklik.
  - **Data Warga, Data KK & Iuran, Detail KK, Cash RT, & Lainnya:** Mempertahankan judul, subjudul, tombol Reset, *highlight pill* jumlah data (`.wk-count-pill`) yang kontras di *Light & Dark Mode*, badge Pending, serta pemilih bulan (`#prevMonthBtn` / `#nextMonthBtn`) tetap diam di bagian atas layar.
- **Dynamic Floating Pill Bottom Navbar & Dark Blur Scrim:**
  - Mengubah `.wk-bottom-nav` menjadi navbar pil mengambang gelap (`rgba(10, 14, 24, 0.92)` / mode gelap `rgba(4, 7, 13, 0.92)`) dengan transisi pegas halus (`cubic-bezier(0.22, 1, 0.36, 1)`): tab aktif melebar dinamis menampilkan ikon *filled* + label utuh anti-terpotong (termasuk layar sempit `< 360px` pada bahasa `ID / EN / JV`), sedangkan tab nonaktif menampilkan ikon *outline*.
  - Menambahkan `.wk-bottom-scrim` (`backdrop-filter: blur(12px)` + *mask-image* gradasi pudar ke atas) di belakang navbar mengambang serta menyembunyikannya pada mode *Desktop Navigation Rail* dan `@media print`.
- **Perbaikan Bug, Clearance & Peningkatan Performa:**
  - Membatasi aturan tema `glassBarBg !important` dan warna aktif tab khusus ke `.wk-nav-rail` saja agar tidak merusak tampilan floating navbar gelap saat pergantian palet Material You atau mode gelap.
  - Menghilangkan duplikasi `id="openNotifBtn"` pada badge Pending di *Cash RT* (beralih ke `data-open-notif="1"` + event binding terpadu `#openNotifBtn, [data-open-notif]`).
  - Menaikkan *clearance* `.fab-btn`, posisi default `.nawak-float-btn` (termasuk kelas `.nawak-above-fab`), batas drag bawah `maxY` & `bubY` NawakAI di atas `.wk-bottom-nav`, serta `padding-bottom: calc(134px + var(--wk-inset-bottom))` pada `#scrollArea`.
  - Menambahkan *debounce* `90ms` pada `#wargaSearchInput` dan `#kkSearchInput` (selaras dengan `#cashSearchInput`), serta tombol Reset filter instan saat mengetik.
- **Sinkronisasi Versi `v1.17.10` (`versionCode = 40`):** Memperbarui `APP_VERSION` / `APP_VERSION_CODE` pada `index.html` dan `wargakita.html`, `android/app/build.gradle.kts`, `README.md`, `CHANGELOG.md`, serta catatan rilis otomatis APK pada `.github/workflows/build-apk.yml`.

## [1.17.9] — 2026-12-06 (`applicationId = id.kebonagung.rt17.wargakita`, `versionCode = 39`, Owner: [`itsmefsw`](https://itsmefsw-portfolio.ai.studio/))

- **Detail Aplikasi:** Application ID `id.kebonagung.rt17.wargakita` • `v1.17.9` (`versionCode = 39`) • Owner [`itsmefsw`](https://itsmefsw-portfolio.ai.studio/)

### Hardening Keamanan WebView & Backend, Migrasi SQL `015`, Pembaruan `README.md`, & Sinkronisasi Versi (`versionCode = 39`)
- **Sinkronisasi Versi `v1.17.9` (`versionCode = 39`):** Memperbarui `versionCode` dan `versionName`/`APP_VERSION` secara serentak di `build.gradle.kts`, `wargakita.html`, `index.html`, serta mengganti asersi statis pada `MainActivity.kt` dan `WebMessageListenerOriginIntegrationTest.kt` agar membaca `BuildConfig.VERSION_CODE` secara dinamis.
- **Keamanan Android WebView & Origin Bridge:** Migrasi penuh aset aplikasi ke origin tepercaya `https://appassets.androidplatform.net` (`WebViewAssetLoader`), protokol pesan terketik `WKNative` (`WebMessageCompat`) dengan validasi *main-frame* & origin ketat, penolakan skema `intent://` tidak tepercaya, serta audit ketat bundel aset vendor lokal (`android/webview-vendor`).
- **Keamanan Backend Express & WebSocket (`server.ts`):** Penambahan *HTTP security headers*, pemindahan autentikasi WebSocket dari query parameter `?token=` ke frame JSON pasca-koneksi, pembatasan ukuran payload (`64 KiB`), timeout autentikasi (`10 detik`), serta *rate limiting* per soket.
- **Hardening Database & Integritas Finansial (`supabase/015_security_and_financial_hardening.sql`):** Perbaikan `DROP FUNCTION IF EXISTS` untuk menghindari error `42P13`, kunci baris `FOR UPDATE`, validasi kumulatif duplikasi `due_id` pada pembayaran batch, penguncian `search_path`, pemeriksaan peran NULL-safe (`IS DISTINCT FROM`), dan pembatasan hak `EXECUTE` RPC operasional/developer.
- **Pembaruan Tata Letak `README.md` & CI Emulator Android:** Desain ulang bagian pembuka `README.md` dengan logo resmi terpusat, lencana *for-the-badge* bergaya Material You, serta verifikasi CI otomatis unit test & uji instrumentasi WebView pada emulator KVM Android API 33.
- **Rilis APK Resmi `v1.17.9` (`versionCode = 39`) & Signing Gate:** Memperbarui workflow `.github/workflows/build-apk.yml` untuk mewajibkan keystore rilis resmi (*fail-closed* tanpa fallback Debug APK), menjalankan `:app:testDebugUnitTest` sebelum build rilis, serta mempublikasikan aset `WargaKITA-RT17-v1.17.9-VersionCode-39.apk` ke GitHub Releases (`make_latest: true`) agar pengguna versi sebelumnya (`v1.15.x`, `v1.16.x`, maupun `v1.17.0` VC 30–38) dapat langsung memperbarui aplikasi dari dalam APK.

## [1.17.8] — 2026-12-03 (`applicationId = id.kebonagung.rt17.wargakita`, `versionCode = 38`, Owner: `itsmefsw`)

- **Detail Aplikasi:** Application ID `id.kebonagung.rt17.wargakita` • Owner `itsmefsw` (hyperlink ke portofolio `https://itsmefsw-portfolio.ai.studio/`)

### Pusat Notifikasi Android 17 (Swipe Hapus & Bersihkan) & Carry-Over Saldo Kas RT Otomatis
- **Pusat Notifikasi Full Android 17 Material 3 Expressive (`showNotificationsModal`):**
  - Menghapus label *"Siaran Real-Time Lingkungan"* dan tombol *"+ Siarkan Info Baru"* dari dalam Pusat Notifikasi agar tampilan fokus dan bersih.
  - Memperbaiki badge jumlah notifikasi (`.wk-notif-badge`) menjadi pill bulat proporsional tanpa melar vertikal.
  - Menambahkan gestur **swipe horizontal (kiri/kanan)** untuk menghapus notifikasi satu per satu (lengkap dengan latar aksi hapus dan tombol `✕` aksesibilitas) serta tombol **"Bersihkan"** untuk menghapus seluruh daftar notifikasi secara permanen di perangkat.
- **Logika Saldo Awal Carry-Over Otomatis (`resolvePeriodOpeningBalance`):** Saldo Awal bulan aktif kini otomatis melanjutkan saldo akhir bulan sebelumnya (berbasis *anchor* `cash_opening_balances` terakhir ditambah akumulasi pemasukan dikurangi pengeluaran *approved* hingga awal bulan berjalan), serta menyelaraskan grafik donat **Pemasukan per Kategori** (`getGlobalSummary`) agar akurat menghitung pemasukan bulan terpilih.

## [1.17.7] — 2026-12-03 (`applicationId = id.kebonagung.rt17.wargakita`, `versionCode = 37`, Owner: `itsmefsw`)

- **Detail Aplikasi:** Application ID `id.kebonagung.rt17.wargakita` • Owner `itsmefsw` (hyperlink ke portofolio `https://itsmefsw-portfolio.ai.studio/`)

### Perbaikan Input Pembayaran Iuran (`request_fingerprint` & Kolom NOT NULL Ekstra)
- **Migrasi `supabase/013_fix_payments_request_fingerprint_and_notnulls.sql`:** Mengatasi error `null value in column "request_fingerprint" of relation "payments" violates not-null constraint` dengan melepaskan konstrain `NOT NULL` serta memberikan nilai bawaan unik (`gen_random_uuid()::TEXT`) pada kolom `request_fingerprint` dan kolom tambahan serupa di `payments`, `payment_allocations`, `cash_transactions`, serta `audit_logs`, sekaligus memastikan `payment_method` pada `cash_transactions` mengizinkan `QRIS` dan me-reload skema PostgREST.
- **Pesan Error Informatif di Aplikasi:** Memperbarui `formatDbActionError` di `index.html` & `wargakita.html` agar menampilkan panduan menjalankan `013_fix_payments_request_fingerprint_and_notnulls.sql` apabila skema database lama terdeteksi.

## [1.17.6] — 2026-12-03 (`applicationId = id.kebonagung.rt17.wargakita`, `versionCode = 36`, Owner: `itsmefsw`)

- **Detail Aplikasi:** Application ID `id.kebonagung.rt17.wargakita` • Owner `itsmefsw` (hyperlink ke portofolio `https://itsmefsw-portfolio.ai.studio/`)

### Perbaikan Touch Dropdown, UI Android 17 Expressive, & Stabilitas Database Kas/Iuran
- **Menu Dropdown Mengambang Responsif Sentuhan (`openBlurSelectPicker`):** Menghapus `backdrop-filter` bersarang di `.wk-select-menu`, menambahkan penstabil `.is-settled` setelah animasi agar *hit-testing* sentuhan Android WebView akurat, serta memakai delegasi `touchstart`/`touchend` + *click* untuk respons instan di ponsel.
- **Perbaikan NawakAI Bottom Sheet:** Memindahkan ikon NawakAI ke dalam *pill header* agar tidak menabrak pegangan sheet (`.wk-sheet-handle`), mengatur tombol `Enter` keyboard HP menjadi baris baru (*newline*, kirim tetap via tombol kirim atau `Ctrl/Cmd+Enter`), serta merapikan *chip* rekomendasi cepat dengan *fade mask* horizontal.
- **Kartu Pemilih Tema Compact (Material 3 Expressive):** Meredesain pemilih tema pada tab **Lainnya** menjadi tata letak ringkas satu kartu berisi pilihan bahasa `ID | EN | JV`, tombol putar cepat mode tampilan, deret warna swatch dalam *pill* rounded, serta tombol pilih Mode Tampilan & Gaya Permukaan (*Kaca* / *Solid*).
- **Pusat Notifikasi RT 17 (Bottom Sheet M3 Expressive):** Mengubah dialog notifikasi menjadi *bottom sheet* ergonomis dengan header lengket, badge penghitung kontras tinggi, tombol siaran *rounded-full*, dan *safe-area padding* bawah yang lega.
- **Migrasi Database & Resiliensi Kas/Pembayaran (`supabase/012_fix_status_check_and_uuid_casts.sql`):** Menormalkan tipe kolom `idempotency_key` ke `TEXT`, menyamakan constraint & kebijakan RLS `status` (`posted`/`valid`/`approved`/`pending`/`voided`) pada `cash_transactions` & `payments`, memperbarui RPC `record_payment_atomic` & `record_payments_batch_atomic`, serta menambahkan `generateUuidV4()`, `insertCashTransactionSafe`, dan pesan panduan perbaikan di sisi frontend.

## [1.17.5] — 2026-12-02 (`applicationId = id.kebonagung.rt17.wargakita`, `versionCode = 35`, Owner: `itsmefsw`)

- **Detail Aplikasi:** Application ID `id.kebonagung.rt17.wargakita` • Owner `itsmefsw` (hyperlink ke portofolio `https://itsmefsw-portfolio.ai.studio/`)

### Adopsi Penuh Android 17 (API Level 37), Material 3 Expressive, & Perbaikan Kalender Ganda
- **Perbaikan Kalender Samsung/Android Ganda (`cleanupExpiredEventsAndSyncCalendar`):** Menyesuaikan durasi sinkronisasi kalender HP untuk acara Ronda Malam menjadi `22:30 – 23:59 WIB` pada hari yang sama (`5.340.000 ms`) sehingga Samsung Calendar hanya menampilkan satu batang agenda per tanggal tanpa menyeberangi tengah malam (logika kedaluwarsa & status aktif Ronda hingga `04:00 WIB` tetap dipertahankan).
- **Sistem Tema & Warna Android 17:** Menambahkan token CSS `--md-sys-color-*`, palet `"dinamis"` yang menyelaraskan warna Material You perangkat via `AndroidBridge.getDevicePaletteJson()`, **Extended Dark Mode** 5 tingkat elevasi (`surface-container-lowest` hingga `surface-container-highest`), serta Edge-to-Edge transparan penuh (`WindowCompat.setDecorFitsSystemWindows(false)` + `--wk-inset-*`).
- **Material 3 Expressive & Frosted Glass UX:** Memperbarui kartu kas, navigasi mengambang (`.wk-glass-bar`), animasi spring, target sentuh minimal `44px`, opsi tampilan **Efek Kaca / Hemat Baterai** beserta dukungan aksesibilitas `prefers-reduced-transparency` / `prefers-reduced-motion`, `androidx.core:core-splashscreen:1.2.0`, dan dukungan adaptif tablet/layar lipat tanpa kunci orientasi.
- **Fitur Native Android 17 (`MainActivity.kt` & `RondaReminderReceiver.kt`):**
  - **Live Updates (`ProgressStyle`):** Notifikasi pengingat & kemajuan progres (Ronda & ekspor dokumen) dengan `POST_PROMOTED_NOTIFICATIONS` dan tombol aksi **Tutup**.
  - **Private Contacts Picker:** Pemilih kontak aman menggunakan `android.provider.action.PICK_CONTACTS` (Android 17) dengan fallback `Intent.ACTION_PICK` tanpa izin `READ_CONTACTS` pada form tambah/edit warga & profil.
  - **Predictive Back & Expressive Bottom Sheets:** Dukungan `enableOnBackInvokedCallback="true"` yang tersinkronisasi dinamis dengan navigasi modal/tab (`wkSyncBackState`), serta lembaran bawah M3 Expressive untuk NawakAI dan progres ekspor OOXML.
- **Konfigurasi Build Android 17 (API 37):** Upgrade `compileSdk = 37`, `targetSdk = 37`, `versionCode = 35`, Android Gradle Plugin `9.5.3` (*built-in Kotlin*), Gradle `9.6.1`, Java `21`, dan pembaruan library AndroidX terkini.

## [1.17.4] — 2026-12-01 (`applicationId = id.kebonagung.rt17.wargakita`, `versionCode = 34`, Owner: `itsmefsw`)

- **Detail Aplikasi:** Application ID `id.kebonagung.rt17.wargakita` • Owner `itsmefsw` (hyperlink ke portofolio `https://itsmefsw-portfolio.ai.studio/`)

### Pembaruan Jadwal Ronda Desember 2026 (8 Regu) & Sinkronisasi Ulang Kalender HP
- **Pembaruan Jadwal Ronda 1–31 Desember 2026 (`RONDA_DES_2026`):** Memperbarui susunan menjadi **8 Regu Warga** (6 warga per regu + 2 personel tambahan Warga Kost per malam) sesuai dokumen resmi *Jadwal & Absensi Ronda Malam RT 17 / RW 03 Kebonagung Periode 1–31 Desember 2026*, termasuk sinkronisasi zona waktu WIB di NawakAI dan template siaran lengkap 8 personel.
- **Penggantian & Pembersihan Otomatis Kalender HP (`MainActivity.kt` & `RondaReminderReceiver.kt`):** Memperkuat `syncWargaKITAEvents` dan `addCalendarEvent` untuk mengabaikan baris terhapus sementara (`DELETED = 1`), membersihkan entri lama tanpa tag maupun jadwal Ronda lama lintas kalender perangkat, serta mengganti dan menjadwalkan ulang pengingat jam 19:00 WIB dengan kunci unik per tanggal agar tidak pernah terjadi entri ganda atau jadwal lama yang tertinggal.

## [1.17.3] — 2026-12-01 (`applicationId = id.kebonagung.rt17.wargakita`, `versionCode = 33`, Owner: `itsmefsw`)

- **Detail Aplikasi:** Application ID `id.kebonagung.rt17.wargakita` • Owner `itsmefsw` (hyperlink ke portofolio `https://itsmefsw-portfolio.ai.studio/`)

### Perbaikan Kontras Mode Gelap, Kalender Hari Ini, & NawakAI Android 17
- **Kontras Mode Gelap Rincian Tunggakan & Piutang (`index.html` & `wargakita.html`):** Menambahkan dukungan CSS gelap `.wk-arrears-box`, `.wk-arrears-year-card`, serta aturan `.bg-white/90` & `.bg-rose-50/90` agar kotak **Rincian Piutang Lintas Tahun** dan detail iuran tetap kontras dan terbaca jelas pada tema Gelap di seluruh palet warna.
- **Kalender Default Tanggal Hari Ini:** Saat aplikasi pertama kali dibuka, kalender dashboard otomatis memilih tanggal WIB hari ini (`selectedCalDate`) sehingga langsung menampilkan agenda dan ulang tahun hari berjalan (dengan tombol *Lihat Semua* untuk membuka agenda satu bulan penuh).
- **NawakAI Bubble Expressive, Animasi Muncul & Pelacakan Posisi (`syncNawakLayout`):** Memperbarui bubble sapaan dan balon chat NawakAI menggunakan gaya **Material 3 Expressive / Android 17** yang selaras dengan 4 palet warna Material You, menambahkan animasi muncul langsung dari ikon NawakAI, serta menyatukan sistem koordinat tombol + bubble (`offsetParent`) agar bubble selalu mengikuti pergeseran secara akurat dan posisi terakhir (`wk_nawak_pos`) dipulihkan tepat saat aplikasi dibuka kembali.
- **Ringkasan Teks Tombol Unduh APK:** Menyederhanakan label tombol `#directDownloadApkBtn` menjadi `"Unduh APK Terbaru"` tanpa tambahan teks versi dan *version code*.

## [1.17.2] — 2026-12-01 (`applicationId = id.kebonagung.rt17.wargakita`, `versionCode = 32`, Owner: `itsmefsw`)

- **Detail Aplikasi:** Application ID `id.kebonagung.rt17.wargakita` • Owner `itsmefsw` (hyperlink ke portofolio `https://itsmefsw-portfolio.ai.studio/`)

### Perbaikan Paket Tunggal, Ikon Asli & Anti Duplikat Kalender
- **Mengembalikan Application ID Resmi (`id.kebonagung.rt17.wargakita`) & Ikon Asli WargaKITA 17 (`versionCode = 32`):** Memperbaiki bug di VC 31 di mana penggantian `applicationId` ke `com.wargakita17.fsw` dan ikon adaptif membuat Android memasang 2 aplikasi WargaKITA 17 terpisah. Dengan `id.kebonagung.rt17.wargakita` dan PNG ikon asli semua densitas (`mdpi`–`xxxhdpi`), pembaruan menimpa aplikasi lama secara langsung dalam satu aplikasi.
- **Pembersihan Duplikat Kalender Lintas-Kalender (`MainActivity.kt` & `index.html`):**
  - `syncWargaKITAEvents` kini memindai **seluruh** kalender pada perangkat (`CalendarContract.Events`)—bukan hanya satu `CALENDAR_ID`—serta memilih kalender utama yang dapat ditulis (`CAL_ACCESS_CONTRIBUTOR+`).
  - Menghapus otomatis entri ganda di kalender sekunder, entri lama tanpa tag dengan judul ternormalisasi (menyamakan tanda pisah `—`/`–`/`-`) dalam rentang ±15 menit atau tanggal Ronda WIB yang sama, entri dengan tanda tangan ganda berbeda `key`, maupun pengingat ganda pada satu acara.
  - Memperketat deduplikasi `syncList` & daftar ulang tahun di `index.html`, serta merapikan tampilan *inline code* (`` ` ``) dan *italic* (`*`) pada modal pembaruan **"Apa yang Baru"**.

## [1.17.1] — 2026-12-01 (`versionCode = 31`, Owner: `itsmefsw`)

### Pembaruan Antarmuka & Build CI
- **Menu Dropdown Mengambang Adaptif Tema & Responsif Sentuhan (`openBlurSelectPicker`):** Memadukan latar pop-up sedikit transparan (*frosted blur*) dan panel mengambang yang warnanya mengikuti palet Material You aktif (*Samudra, Zamrud Asri, Violet Senja, Koral Hangat*) di mode Terang maupun Gelap, dengan animasi halus, umpan balik sentuhan instan, dan penutupan otomatis saat klik di luar, gulir, Escape, atau Back Android.
- **Build Gradle Lengkap & Hyperlink Owner (`versionCode = 31`):** Menambahkan `android/build.gradle.kts`, `android/settings.gradle.kts`, dan `android/gradle.properties` agar GitHub Actions membangun APK langsung dari folder `android/`, serta menjadikan teks `itsmefsw` sebagai hyperlink ke portofolio `https://itsmefsw-portfolio.ai.studio/` tanpa baris terpisah.

### Pembaruan Integrasi Kalender & Sinkronisasi Android
Integrasi kalender sudah ditinjau dan diperbaiki agar setiap jadwal kegiatan hanya muncul satu kali secara kronologis, baik di daftar Kalender Kegiatan Warga maupun di form/NawakAI dengan pencegahan input ganda dan zona waktu WIB. Pada sisi Android, sinkronisasi ke kalender HP kini berjalan terurut dengan penguncian agar entri duplikat di kalender sistem terhapus otomatis dan pengingat 60 menit sebelum acara tidak terpicu dua kali antara kalender sistem dan notifikasi aplikasi

### Perbaikan Audit Menyeluruh (Kritis, Sedang & Rendah)
- **Keamanan Backend & Real-Time (`server.ts`, `.env.example`, `vite.config.ts`):** Menambahkan verifikasi token Bearer/JWT Supabase aktif (`verifySupabaseUser`) dan otorisasi peran (RBAC) pada endpoint `/api/notifications/recent`, `/api/notifications/broadcast`, dan seluruh event WebSocket `/ws`, menimpa `sender`/`role` di sisi server, serta mengganti `__dirname` dengan `import.meta.dirname`.
- **Android APK (`android/`):** Menyesuaikan otoritas `FileProvider` ke `${BuildConfig.APPLICATION_ID}.fileprovider`, memperketat allowlist host HTTPS + batas redirect unduhan APK/Drive, membersihkan `intent:` URI & izin WebView berbasis origin, menambahkan timeout jaringan pada `UpdateCheckReceiver`, serta mengamankan pemetaan request code & jadwal `EventReminderReceiver` / `RondaReminderReceiver` dengan penguncian terurut.
- **Migrasi Database & RPC (`supabase/005_developer_user_management.sql` & `011_audit_fixes_and_missing_rpcs.sql`):** Menambahkan verifikasi akun aktif & allowlist role pada manajemen user, tabel `community_events`, kolom opsional yang sebelumnya hilang (`residents.notes`, `cash_transactions.{payment_method, approval_status, approved_by, approved_at, idempotency_key}`, `audit_logs.{timestamp, created_at}`), `households.household_number` nullable dengan validasi 16 digit opsional, RPC `complete_first_password_change`, `developer_reset_user_password`, `developer_reset_monthly_data`, `record_payments_batch_atomic` (1 kuitansi per transaksi batch termasuk metode `QRIS`, dengan penentuan `approval_status` otomatis di server), serta kebijakan RLS lengkap.
- **Frontend & Sinkronisasi Asset (`index.html` & `android/app/src/main/assets/wargakita.html`):** Menyeragamkan seluruh tanggal/periode ke WIB (`UTC+7`), menerapkan paginasi `fetchAllRows` tanpa batas keras 150/1000 baris, memuat transaksi `pending` lintas bulan secara konsisten, menerapkan pelolosan HTML (`escHtml`) & validasi URL media aman (`isSafeMediaUrl`, dukungan PDF nota) di seluruh modal dan daftar, memperbarui NawakAI dengan izin granular & RPC batch, menghilangkan kedipan saat pencarian Cash RT, serta menyinkronkan penuh `wargakita.html` dengan `index.html`.

## [1.17.0] — 2026-11-27 (`versionCode = 30`)

### Desain Android 17 (Material 3 Expressive), Dark Mode & Navigasi Responsif
- **Redesign Konsisten 5 Tab (*Dashboard, Data Warga, Data KK & Iuran, Cash RT, Lainnya*):** Mengusung bahasa visual **Material 3 Expressive** dengan sudut membulat modern (`rounded-2xl`/`rounded-3xl`), kartu tonal (`.m3-tonal-surface`, `.m3-hero-tonal`), tombol pill responsif di layar mobile (`<= 390px`), **Bottom Navigation Bar** mobile, dan **Desktop Navigation Rail** (`renderDesktopNavRail`) otomatis di layar lebar.
- **Dark Mode Dinamis & 4 Palet Material You (`MATERIAL_PALETTES`):** Mode tampilan kini mendukung **Terang**, **Gelap**, dan **Otomatis Sistem** dipadukan dengan 4 pilihan palet warna dinamis (*Samudra RT 17*, *Zamrud Asri*, *Violet Senja*, dan *Koral Hangat*) yang langsung menyelaraskan variabel CSS, komponen antarmuka, dan warna grafik.
- **Pembaruan Grafik Dashboard & Donat Cash RT:** Grafik batang pemasukan 6 bulan terakhir di **Dashboard** dan grafik donat distribusi kas masuk di **Cash RT** kini selaras otomatis dengan token warna (`chartColors`, `barMuted`, `barActive`) dari palet Material You yang sedang aktif.
- **Perapihan Tab Data Warga, Data KK & Iuran, serta Lainnya:**
  - **Data Warga:** Tombol sortir ringkas (*Urut KK & Tgl Lahir* vs *Urut Abjad A–Z*) dan filter status/agama yang bersih (*Permanen, Kontrak, Kost, Tidak Aktif di RT 17, Pindah Domisili, Meninggal Dunia*).
  - **Data KK & Iuran:** Pembaruan header ringkas, bar progres kepatuhan, dan 4 kartu filter cepat (*Wajib Penuh, Janda Rukem, Kost Bebas, Menunggak*).
  - **Lainnya & Laporan:** Tata letak pemilih mode Terang/Gelap/Otomatis, kartu pilih palet Material You 2 kolom, bahasa `ID / EN / JV`, dan kartu versi aplikasi yang bersih.

### Aturan Iuran Tahunan, Cicilan Lintas Bulan & Tunggakan Manual Beda Tahun (`010_annual_dues_and_manual_arrears.sql`)
- **Tagihan Tahunan Otomatis (`1×/Tahun per Kategori`):** Kewajiban 4 kategori iuran (*17 Agustus, Keuangan Social, Pembangunan + Fogging, Rukem + Juru Kunci*) dikonsolidasikan menjadi **1 tagihan resmi per tahun per kategori (`period_month = 1`)** via `ensure_period_dues()` & `getAnnualDuesForHouseholdYear()`.
- **Cicilan Lintas Bulan & Rollover Lintas Tahun (`2026 → 2027`):** Warga dapat mencicil tagihan tahunan di bulan mana pun (misal bayar sebagian di November lalu melunasi sisanya di Desember, sisa tagihan dan nominal terbayar otomatis tersambung). Perpindahan bulan `‹` / `›` dari Desember ke Januari otomatis menaikkan/menurunkan `periodYear`, status kartu menampilkan `LUNAS <Tahun>` agar tidak rancu dengan piutang tahun lalu, dan pelunasan otomatis memotong tahun terlama lebih dulu (*FIFO*).
- **Input Tunggakan Manual Beda Tahun (`showManualArrearsModal` & `upsert_manual_household_due`):** Petugas berwenang (Developer, Pak RT, Wakil RT, Bendahara RT) dapat mencatat, mengedit, atau menyesuaikan nominal tunggakan historis tahun-tahun sebelumnya (`>= 2020`) per kategori iuran langsung dari Detail KK.
- **Rincian Piutang Terakumulasi & Pengingat WA:** Total tunggakan per KK kini menjabarkan rincian per tahun dan per kategori secara jelas (termasuk selisih kurang bayar cicilan) beserta tombol pengingat WhatsApp langsung.

### Hierarki Urutan Anggota KK Baku & Keamanan View Database (`009_complaints_realtime_and_kk_ordering.sql`)
- **Urutan Baku Anggota KK (`sortKKMembers`):** Seluruh tampilan anggota keluarga di Detail KK, Data Warga, NawakAI, dan seluruh format Export (**PDF, Excel, Word `.docx`, PNG**) diseragamkan mengikuti hierarki: `Kepala Keluarga → Istri/Suami → Anak → Menantu → Cucu → Orang Tua Laki-laki/Perempuan → Mertua → Famili Lain → Lainnya`, diurutkan dari tanggal lahir tertua ke termuda (dilengkapi fallback urutan NIK).
- **Perapihan Database & Keamanan View (`security_invoker = true`):** Normalisasi variasi penulisan hubungan keluarga di `public.residents`, penambahan `public.v_residents_kk_ordered` dengan `security_invoker = true` agar mematuhi RLS (bebas temuan *Security Definer View* di Supabase Security Advisor), serta aktivasi Supabase Realtime untuk tabel inti.

### Notifikasi Lingkungan Real-Time WebSocket & Kontrol Siaran Info Warga (`server.ts`)
- **Server Real-Time WebSocket (`/ws` & `/api/notifications/*`):** Menambahkan server Node.js/Express + `ws` di `server.ts` yang menyiarkan pengumuman **Info Ronda, Kerja Bakti, Agenda Warga, Pembayaran Iuran, dan Pengumuman RT** secara langsung ke semua perangkat yang terhubung disertai indikator jumlah perangkat aktif (`Live WS • N aktif`).
- **Pemisahan Notifikasi Info Warga vs Approval Kas:** Pusat Notifikasi memisahkan tab **Info Warga** (hanya info lingkungan yang relevan, tidak lagi tercampur spam *pending approval*) dengan tab **Approval Kas**.
- **Pusat Siaran Info Terbaru (`showBroadcastCenterModal`) & Kartu Ulang Tahun Khusus:** Tombol **Siarkan Info Baru** beserta 4 kategori *template otomatis* yang dapat diedit sebelum dikirim, serta hak edit **Kartu Ucapan Ulang Tahun**, kini dibatasi khusus untuk **Developer, Pak RT, dan Wakil RT**.

### Laporan Kas Bulanan & Per Petugas PDF Detail (`buildMonthlyCashOfficerReport`)
- **Otomatis Sesuai Akun Bendahara Login:** Saat membuka **Laporan Kas Bulanan & Per Petugas**, cakupan petugas otomatis terpilih dan diarahkan sesuai akun yang sedang login (termasuk 4 Bendahara: *Novan Hermawan, Ahmad Abin, A. Teguh Purwanto, Jodik Purwanto*, serta Pak RT, Wakil RT, Sekretaris, dan Developer), serta menghapus teks label `"1x klik"` yang tidak perlu.
- **Perbandingan Month-over-Month (MoM) & Rincian Warga Terbayar:** Menampilkan perbandingan pemasukan, pengeluaran, dan surplus bersih **Bulan Ini vs Bulan Sebelumnya**, lengkap dengan rekap per kategori dan daftar warga yang telah membayar per petugas dalam modal dan ekspor **PDF siap cetak**.

### Panel Developer: 14 Hak Akses Granular & Sinkronisasi RLS
- **Ekspansi Izin Granular (`PERM_DEFS` & `010`):** Menambah 4 izin baru di menu **Kelola User Login** sehingga menjadi **14 centang hak akses granular** (`canViewWarga`, `canAddWarga`, `canEditWarga`, `canDeleteWarga`, `canPay`, `canCash`, `canApprove`, `canEditOpening`, `canEditCalendar`, `canBroadcastInfo`, `canEditBirthdayCard`, `canManageManualArrears`, `canExportReports`, `canUnmaskNik`), tersinkronisasi penuh dengan fungsi `public.user_has_permission()` dan RLS PostgreSQL.

### Pembaruan Sistem Update Sub-APK (`Version Code`), Popup Dashboard & Perbaikan UI (`versionCode = 30`)
- **Identifikasi & Rilis Sub-APK Berbasis `Version Code` (`v1.17.0 (Version Code: 30)`):**
  - Menampilkan badge lengkap **`v1.17.0 (Version Code: 30)`** di tab **Lainnya** dan dialog pembaruan aplikasi via `AndroidBridge.getVersionCode()` & `APP_VERSION_CODE`.
  - GitHub Release `v1.17.0` kini mendukung multi aset sub-APK bernomor (`WargaKITA-RT17-v1.17.0-VersionCode-30.apk`, `VersionCode-31.apk`, dst.). `checkAppUpdate()` & `UpdateCheckReceiver.kt` memindai seluruh aset `.apk` dan otomatis memilih **Version Code tertinggi**, serta mengarahkan **semua versi lama** (`v1.15.x`, `v1.16.x`, maupun `v1.17.0` build awal) ke rilis terbaru.
- **Popup Update Otomatis di Dashboard & Notifikasi Latar Belakang:**
  - Saat petugas membuka aplikasi dan belum memakai build terbaru, popup **Pembaruan Aplikasi Tersedia** langsung tampil otomatis di **Dashboard** beserta daftar lengkap **"Apa yang Baru"**, progress bar unduhan native in-app, dan tombol **Unduh & Pasang Sekarang**.
  - `UpdateCheckReceiver.kt` berjalan periodik tiap **30 menit** (termasuk pasca reboot & `MY_PACKAGE_REPLACED`) sehingga pengguna yang belum membuka aplikasi tetap menerima notifikasi Android saat ada pembaruan.
- **Perbaikan 3 Bug Antarmuka Penting:**
  - **Anti Auto-Scroll ke Atas Saat Gulir ke Bawah:** Mempertahankan `scrollTop` `#scrollArea` dan fokus ketik saat `render()` dipicu sinkronisasi latar belakang/Realtime, menunda *silent render* saat jari menyentuh layar, menambahkan `overscroll-behavior-y: contain`, serta membatasi auto-`scrollIntoView`.
  - **Tombol Back Menutup Dropdown Terbuka Lebih Dulu:** Memperbarui `window.wkHandleBack()` agar tombol Back Android menutup `#wkBlurSelectOverlay`, `#wkConfirmOverlay`, `#qrisFullscreenOverlay`, popover lampiran NawakAI, dan modal aktif terlebih dahulu sebelum kembali ke menu/tab sebelumnya.
  - **Warna Ikon Reload / Pull-to-Refresh Menyesuaikan Tema:** Menyelaraskan `.ptr-bar` dengan `var(--color-accent)` & `var(--md-on-primary)` di `applyMaterialPaletteCSS` untuk seluruh 4 palet Material You maupun Dark Mode.
- **Build Android (`v1.17.0` / `versionCode = 30`):** Mempertahankan `versionName = "1.17.0"`, menaikkan `versionCode = 30` di `android/app/build.gradle.kts`, dan memperbarui `.github/workflows/build-apk.yml` untuk menghasilkan aset `WargaKITA-RT17-v1.17.0-VersionCode-30.apk`.

## [1.16.1] — 2026-11-24 (`versionCode = 28`)

### Splash Screen Pembuka Final — Fondasi Kebersamaan (Isometric Lift & Grow Bloom)
- **Konsep & Tema Fresh Light (`#F8FBFF`):** Dibangun langsung di atas checkpoint stabil `v1.16.0` (`versionCode = 26`) tanpa mengubah atau mengurangi fitur yang sudah ada.
- **Ikon Utama Hidup (4 Lapisan WebP Transparan Offline-Ready):** Tangan penyangga (`hand`) terangkat dari sudut 3D isometrik sebagai fondasi kokoh, diikuti 3 sosok warga (`center`, `left`, `right`) tumbuh berurutan ke atas tanpa border dan tanpa latar kotak.
- **6 Chip Fitur Utama Heksagonal 3D (Tanpa Ronda):** *Kas RT* (`#0A58ED`), *Iuran* (`#10B981`), *NawakAI* (`#6366F1`), *Laporan* (`#F59E0B`), *Info RT* (`#14B8A6`), dan *Data Warga* (`#0EA5E9`), mekar serentak dari tengah ikon bersama 2 gelombang *pulse* flat (`#E2F1FD` & `#D8F5EA`).
- **Wordmark, Loader & Pembersihan Memori:** Menampilkan `WargaKITA 17`, subjudul `RT 17 / RW 03 · Kebonagung`, serta progress bar `#0A58ED` dengan label *"Guyup rukun melayani warga..."*. Tampil tepat **3,4 detik (`3400ms`)**, diikuti *fade-out* halus (`0.48s`), pengembalian `overflow` dokumen, dan penghapusan elemen `#wk-splash-screen` dari DOM (`window.wkHideSplash()`).
- **Isolasi Penuh & Aksesibilitas:** 100% pure CSS 3D + vanilla JS dengan prefix `.wk-sp-*`, pengaman spesifisitas terhadap tema Material You (`html.wk-dyn`) & mode gelap (`html.wk-dark`), serta dukungan `prefers-reduced-motion`.

## [1.16.0] — 2026-11-24

### NawakAI Agent AI Penuh (P1, P2 & P3 Seutuhnya)
- **P1 — Otak Konteks & Memori Multi-Turn:** Resolusi kata ganti otomatis (*"alamatnya"*, *"no hpnya"*, *"tagihannya"*), pengiriman 12 riwayat pesan + `agentContext` ke Gemini Edge Function, serta *slot-filling* revisi draft otomatis tanpa perlu mengulang perintah.
- **P2 — Eksekusi Interaktif & Batch Action:** *Tool chaining* multi-aksi (*cek tunggakan + langsung buat draft WA*), catat pemasukan/pengeluaran kas & pembayaran iuran via suara/chat dengan *slot-filling* nominal/metode, *Batch Approval* semua transaksi pending 1 ketuk (`approve_all_pending`), serta *Smart Filtered Export* otomatis per status warga (*"Export warga janda ke PDF"*).
- **P3 — Proaktif, Audit & OCR:** **Briefing Harian Cerdas RT 17** (*saldo, pending approval, jadwal ronda, ulang tahun, kebersihan NIK*), Audit Lengkap Kesehatan Data & Keuangan, serta OCR foto nota/struk belanja untuk langsung dicatat ke Kas RT.

### Paket B: Optimasi Kesehatan Aplikasi + Feedback Suara & Aksi Cepat NawakAI
- **Optimasi Kesehatan Aplikasi:**
  - *In-Flight Lock* (`__wkLoadInFlight`) pada `loadAllData()` untuk mencegah permintaan ganda ke Supabase saat refresh cepat.
  - Banner deteksi *Offline* & *Auto-Reconnect* otomatis menyinkronkan data begitu koneksi kembali aktif.
  - Kartu **Kesehatan Sistem WargaKITA** di tab **Lainnya** (khusus Developer / Pak RT / Wakil RT) menampilkan status koneksi, jumlah KK/Warga/Agenda termuat, status Voice TTS, serta tombol **Bersihkan Cache Lokal & Segarkan**.
- **Feedback Suara (TTS) & Aksi Cepat NawakAI:**
  - Tombol toggle **Speaker (🔊 / 🔇)** di header popup NawakAI untuk membacakan jawaban otomatis dalam bahasa Indonesia (`AndroidBridge.speakJavanese` / Web Speech API), berhenti instan saat tombol Henti (`□`) atau tutup ditekan.
  - **Aksi Cepat (*Quick Action Navigation*)**: Perintah suara/teks (*"Buka Cash RT"*, *"Buka Data KK"*, *"Buka Kalender"*) langsung menampilkan tombol navigasi 1 ketuk ke halaman terkait.
- **NLU 5 Lapis Anti-Typo & Slang Jawa-Malangan (`NawakAI`):**
  - Menambahkan kamus normalisasi 150+ singkatan WA, slang Indonesia, dan dialek Jawa-Malangan (`brp`, `jnd`, `rondo`, `drg`, `byr`, `rnda`, `bsk`, `sopo`, `bkn`, dll).
  - Algoritma **Damerau-Levenshtein (≤ 2)** otomatis mengoreksi typo kata perintah & nama warga RT 17 (*"kasiyati"* → *KASIJATI*) beserta catatan pemahaman otomatis.
  - Pemahaman perintah singkat 1–2 kata (*"saldo?"*, *"kas saiki"*, *"ronda besok"*) dan **Disambiguasi Nama Ganda** (tombol pilih 1 ketuk bila ada beberapa warga bernama mirip seperti *"Agus"*).
- **Perbaikan Bug & Optimasi Performa Menyeluruh:**
  - **Lazy-Load Sejati jsPDF & XLSX:** Menghapus muatan paksa `jspdf` dan `xlsx` (~650 KB) dari `<head>` sehingga waktu buka awal aplikasi jauh lebih cepat; modul hanya dimuat saat tombol Export ditekan.
  - **Migrasi Cache Media ke IndexedDB (`WargaKITA_MediaDB`):** Memindahkan penyimpanan lokal bukti transaksi (`wk_receipts_v1`) dan avatar (`wk_avatars_v1`) dari `localStorage` ke `IndexedDB` agar terbebas dari error kuota 5 MB (`QuotaExceededError`).
  - **Perbaikan Kebocoran Event Listener (`__wkNawakDragCleanup`):** Membersihkan listener `mousemove`/`mouseup` pada `window` setiap `render()` agar animasi dan guliran tetap mulus dalam sesi panjang.
  - **Debounced Search Cash RT (Anti Loncat Scroll):** Pencarian transaksi di tab Cash RT kini mempertahankan posisi guliran dan fokus ketik tanpa berkedip.
- **Build Android (`v1.16.0`):** Menaikkan `versionCode = 26`, `versionName = "1.16.0"` di `android/app/build.gradle.kts`, `APP_VERSION` di HTML, dan `.github/workflows/build-apk.yml`.

## [1.15.3] — 2026-11-24

### Tema Perangkat Menyeluruh (Full Material You Dynamic Palette)
- **Palet Warna Perangkat Menyeluruh (`MainActivity.kt` & `index.html`):** Mengambil token warna dinamis Material You Android 12+ secara lengkap (`bgApp`, `bgCard`, `bgSurface`, `border`, `accent`, `accentText`, `accentSoft`, `accentSoftText`, `muted`) dan menerapkannya ke seluruh elemen aplikasi (latar belakang, kartu, `.flat-card-sm`, navigasi bawah, kolom input, *filter pills*, badge, NawakAI popup, tombol FAB, hingga seluruh ikon SVG) dengan spesifisitas CSS penuh (`html.wk-dyn` & `html.wk-dark.wk-dyn`).

### Perbaikan Export, Agenda Ronda & Workflow Rilis
- **Perbaikan Export Word (`.docx` OOXML Asli):** Mengganti format `.doc` HTML dengan generator `.docx` murni (`buildValidDocxBytes`) agar bebas error *file rusak* di Word/Docs Android.
- **Filter Status Warga & Pemisahan Warga Kontrak:** Menambahkan centang filter status warga (*Permanen, Kontrak, Kost, Janda, Pindah Domisili, Meninggal Dunia*) di menu Export NawakAI, memisahkan **Warga Kontrak** ke bagian paling bawah tabel di semua format export, serta menyelaraskan footer **PDF** dengan tata letak 7 kartu KPI milik **PNG**.
- **Perbaikan Bug Versi Kembali ke `v1.15.1`:** Memperbaiki seleksi ZIP pada `.github/workflows/build-apk.yml` dari `ls -t` (yang terpengaruh waktu checkout git) ke pencocokan versi eksplisit + `sort -V | tail -n1`, dan menaikkan versi ke **`v1.15.3` (`versionCode = 25`)**.

## [1.15.2] — 2026-11-23

### Perbaikan Login, Crash Startup & Peningkatan Export
- **Perbaikan Login (`ev is not defined`):** Memperbaiki kondisi render tombol `+ Kegiatan` pada header Kalender Kegiatan yang sebelumnya ikut memakai variabel loop `ev._isRonda`, sehingga login dan render Dashboard berjalan lancar tanpa error.
- **Perbaikan Crash Startup (`MainActivity.kt`):** Memindahkan pemanggilan `requestInitialPermissions()` ke setelah inisialisasi `webView` serta menambahkan pengaman `evalJsSafe()` (`::webView.isInitialized`) pada seluruh *callback* izin kalender dan `SpeechRecognizer` agar aplikasi tidak pernah mengalami `UninitializedPropertyAccessException` saat baru diinstal ulang.
- **Export Word `.docx` Asli:** Mengganti format `.doc` HTML dengan generator `.docx` OOXML asli (`buildValidDocxBytes`) agar terbuka mulus di Word, Google Docs, dan WPS Office Android.
- **Filter Status Warga & Pemisahan Warga Kontrak:** Menambahkan filter status (*Permanen, Kontrak, Kost, Janda, Pindah Domisili, Meninggal Dunia*) pada menu export NawakAI serta memisahkan **Warga Kontrak** ke bagian paling bawah tabel di semua format (**PNG, Excel, `.docx`, PDF**).
- **Footer PDF Serasi PNG:** Menyamakan footer laporan **PDF** dengan desain **7 kartu KPI berwarna + kotak kesimpulan** milik **PNG**.
- **Kerapian Agenda Resmi RT:** Menambahkan `whitespace-pre-line` pada daftar nama ronda dan menyembunyikan tombol `Edit`/`Hapus` untuk jadwal ronda bawaan Desember 2026.
- **Build Android (`v1.15.2`):** Menaikkan `versionCode = 24`, `versionName = "1.15.2"` di `android/app/build.gradle.kts`, `APP_VERSION` di HTML, dan `.github/workflows/build-apk.yml`.

## [1.15.1] — 2026-11-23

### NawakAI Voice Inline ala Gemini & Tombol Henti Paksa (`□`)
- **Inline `SpeechRecognizer` + Live Waveform 14 Bar (`MainActivity.kt` & `index.html`):** Mengganti popup sistem Google dengan pengenalan suara *in-app* senyap yang mengalirkan level audio (*RMS*) secara langsung ke 14 bar *waveform* ala Gemini di dalam kapsul *chatbox*, lengkap dengan transkrip *real-time* dan eksekusi perintah otomatis.
- **Tombol Henti Paksa (`□`):** Menambahkan tombol kotak `□` dengan `AbortController` dan pembatalan run aktif (`activeNawakRunId`) di seluruh perintah NawakAI agar pengguna dapat menghentikan paksa proses yang sedang berjalan kapan saja.

### Jadwal Ronda Desember 2026 & Sinkronisasi Kalender HP Otomatis
- **Jadwal Ronda 1–31 Desember 2026 (`RONDA_DES_2026`):** Memasukkan rolling 7 Regu + 2 personel Kost per malam lengkap dengan daftar nama warga ke Kalender Dashboard & NawakAI.
- **Notifikasi Harian Jam 19:00 WIB (`RondaReminderReceiver.kt`):** Mengirim pengingat otomatis ke HP Pak RT / Wakil RT / Developer setiap pukul 19:00 WIB selama Desember 2026 dan memasang alarm kalender HP 210 menit sebelum ronda dimulai.
- **Sinkronisasi Otomatis & Auto-Hapus Selesai Event (`04:00 WIB`):** Menghapus tombol manual `Simpan ke HP`, menyinkronkan kalender HP otomatis saat install, update APK, dan refresh data, serta menghapus otomatis jadwal yang sudah selesai (`DTEND <= nowMs`).
- **Build Android (`v1.15.1`):** Menaikkan `versionCode = 23`, `versionName = "1.15.1"` di `android/app/build.gradle.kts`, `APP_VERSION` di HTML, dan `.github/workflows/build-apk.yml`.

## [1.15.0] — 2026-11-23

### NawakAI Agent AI (UI Baru, Voice Command & 24 Skill)
- **Antarmuka Popup Messenger + Chatbox Gemini (Flat UI):**
  - Popup mengambang dengan animasi *spring* GPU 60fps bebas kedip, ikon wajik NawakAI 6 ekspresi dinamis di puncak kartu, layar Beranda grid 2×2 (*Ringkasan Kas*, *Cek Tunggakan*, *Data Janda*, *Export Warga*), dan grid kolom export 2 kolom yang rapi.
- **Voice Command Native Android & Web (`id-ID`):**
  - Menambahkan `RecognizerIntent` (`startVoiceInput()`) serta `onPermissionRequest` di `MainActivity.kt` dan izin `RECORD_AUDIO` di `AndroidManifest.xml`, dilengkapi animasi *equalizer* datar saat mendengarkan perintah suara.
- **24 Skill Agentic di 6 Domain Operasional:**
  - *Multi-turn working memory* (revisi draft otomatis), audit klasifikasi KK & kebersihan data NIK/HP, catat pembayaran via suara/chat, simulasi proyeksi saldo kas (*what-if*), audit transaksi *pending*, generator draft pengumuman WA detail (Laporan Kas lengkap Pemasukan & Pengeluaran, Acara, Tahlil Rutinan, Berita Duka/Lelayu, Kerja Bakti), pembuat draf Surat Pengantar RT 17 otomatis, pengingat WA personal santun, jadwal ronda, tambah agenda kalender, log aduan warga, dan paket laporan rapat RT.

### Perbaikan Klasifikasi Janda, Iuran Tahunan & Tunggakan
- **Kepala Keluarga Efektif (`getEffectiveHeadMember`):** Otomatis memprioritaskan nama **Istri aktif** di Data KK, Detail KK, Cash RT, NawakAI, dan Export Warga apabila Kepala Keluarga sebelumnya berstatus *Meninggal Dunia*.
- **Deduplikasi Tagihan Tahunan:** Memastikan 1 tahun kalender hanya menghitung maksimal 1 tagihan per kategori dan badge **Tunggakan** hanya tampil untuk piutang lintas tahun (`>= 2` tahun berbeda seperti `2025 & 2026`).
- **Build Android (`v1.15.0`):** Menaikkan `versionCode = 22`, `versionName = "1.15.0"` di `android/app/build.gradle.kts`, `APP_VERSION` di HTML, dan `.github/workflows/build-apk.yml`.

## [1.14.4] — 2026-11-22

### ✨ Ditambahkan (New Features)
- **Checkbox Kolom & Export PNG Multi-Halaman (NawakAI):** Pengguna dapat mencentang kolom tertentu (`No / Anggota`, `Alamat`, `Nomor KK`, `NIK`, `Hubungan`, `No. HP`, `Status`) sebelum export ke PNG, Excel, Word, atau PDF. Format PNG otomatis dipecah menjadi beberapa gambar (maks. 28 baris/halaman) agar tetap tajam dan mudah dibaca.
- **Auto-Simpan ke Storage HP & Share Instan (`MainActivity.kt`):** File hasil export otomatis tersimpan ke folder `Download/WargaKITA` (Excel, Word, PDF) atau `Pictures/WargaKITA` (PNG) lalu langsung membuka dialog Bagikan (Share) perangkat Android.
- **QRIS Khusus per Akun Petugas:** Tampilan QRIS dan penyimpanan gambar QRIS (`wk_custom_qris_img_<user_id>`) dipisahkan per akun login sehingga tiap petugas Bendahara hanya menampilkan QRIS atas namanya sendiri.
- **Auto-Remove Agenda (+2 Menit) & Sinkron Kalender HP:** Agenda manual yang melewati waktu jadwalnya + 2 menit otomatis terhapus dari aplikasi, database `community_events`, dan Kalender HP (`CalendarContract`), serta otomatis menyinkronkan agenda dan ulang tahun warga ke Kalender HP.
- **Validasi Wajib Bukti Pembayaran:** Tombol **Simpan Pembayaran** kini mewajibkan lampiran foto bukti pembayaran warga (Galeri / Foto Langsung) dengan penyorotan kotak merah dan pesan peringatan jika belum dilampirkan.
- **Dukungan Android Lawas (`minSdk = 23`):** Menurunkan batas minimum Android dari API 26 (8.0) ke **API 23 (Android 6.0 Marshmallow)** disertai akselerasi hardware WebView (`LAYER_TYPE_HARDWARE`).
- **Migrasi RLS Wakil RT (`supabase/006_wakil_rt_approval_rls.sql`):** Memberikan izin RLS penuh bagi role `wakil_rt` untuk menyetujui/menolak transaksi kas dan melihat pembayaran serta log audit seperti `pak_rt`.

### 🔄 Diperbarui (Improvements & UI/UX)
- **Animasi Loader Wajah NawakAI:** Menghapus border melingkar dan menghadirkan animasi putaran `360°`, pantulan, mata melirik/berkedip, dan gerak mulut ekspresif saat NawakAI berpikir.
- **NawakAI Lebih Cepat & Cerdas:** Cache sinkronisasi database 60 detik, penangan lokal instan untuk query data RT (kas, tunggakan, pending, warga meninggal, tanpa tagihan, gender, tanpa NIK/HP, dan pencarian nama/NIK), serta timeout API 10 detik.
- **Desain Flat UI Modal Persetujuan & Pending Pill:** Pembaruan kartu `.wk-approval-card` dan lencana `.wk-pending-pill` dengan kontras tinggi di Dark Mode dan Light Mode.
- **Label Pembayaran & Persetujuan:** Memperbarui teks opsi menjadi `QRIS - DANA, Shopee, Gopay`, `Transfer ke Rekening Bank`, dan `Tunai / Cash`, serta menghapus kata *Developer* pada pesan persetujuan menjadi `Menunggu persetujuan Pak RT & Wakil RT`.
- **Frekuensi Reminder Ulang Tahun Warga:** Dibatasi tepat 2x saja (H-1 sebelum hari H dan 1 jam sebelum hari H pukul 07:00 WIB).
- **Tata Letak Export Data Warga:** Kolom `Alamat` diperlebar dengan *word-wrap* 2 baris agar tidak menabrak `Nomor KK`, serta `Nomor KK` hanya ditampilkan pada baris Kepala Keluarga.

### 🐛 Diperbaiki (Bug Fixes)
- **Perbaikan Layar Berkedip Saat Pencarian:** Kolom pencarian di **Data Warga** dan **Data KK** kini hanya memperbarui daftar kartu secara parsial tanpa me-render ulang seluruh halaman.
- **Sinkronisasi Status Pindah Domisili Keluarga:** Status *Pindah Domisili* pada Kepala Keluarga otomatis menurun ke seluruh anggota keluarga non-meninggal baik di laporan/export maupun saat disimpan ke database.
- **Akurasi Pencocokan Intent NawakAI:** Menggunakan pencocokan batas kata (*word-boundary*) agar pertanyaan tidak lagi salah rute akibat kemiripan substring.

# Changelog — WargaKITA (RT 17 / RW 03 Kebonagung)

Seluruh riwayat penambahan fitur, pembaruan antarmuka, dan perbaikan *bug* pada aplikasi **WargaKITA** diklasifikasikan secara terperinci pada dokumen ini.

---

## [v1.14.3] - 2026-11-21 (Latest)

### ✨ Ditambahkan (New Features)
- **QRIS Layar Penuh Ala Perbankan & Kecerahan Layar Otomatis (`MainActivity.kt`):**
  - Menambahkan modal layar penuh `showQrisFullscreenModal()` untuk pembayaran **QRIS DANA (`085607686867` a.n. `FIBRIONO`)** dengan kartu putih kontras tinggi, tampilan nominal otomatis, tombol salin nomor DANA, serta opsi **Ganti QRIS Asli** untuk menyimpan tangkapan layar QRIS resmi.
  - Menambahkan `AndroidBridge.setMaxScreenBrightness(enable: Boolean)` di `MainActivity.kt` agar kecerahan layar HP Android otomatis naik ke 100% saat QRIS dibuka dan kembali normal saat ditutup.
- **Manajemen User Login & 10 Centang Hak Akses Granular (`showManageUsersModal`):**
  - Menambahkan fitur **Kelola User Login** di **Panel Khusus Developer** untuk melihat seluruh daftar akun (`developer_list_users()`), membuat akun login baru (`developer_create_user()`), mengedit nama/email/role/sandi (`developer_update_user()`), dan menghapus akun (`developer_delete_user()`).
  - Menambahkan **10 centang hak akses granular** (`custom_permissions`) yang selaras dengan kolom `ROLE_META` (*Lihat Warga & KK, Tambah Warga, Edit Warga, Hapus Warga, Catat Bayar Iuran, Catat Kas RT, Approval Kas, Edit Saldo Awal, Kelola Agenda RT, Lihat NIK Penuh*) dan otomatis digabung pada `getPerms()`.
- **Status Kependudukan `Meninggal Dunia`:**
  - Menambahkan opsi **`Meninggal Dunia`** pada modal **Tinjau / Edit Data Warga**, filter dan kartu **Data Warga**, **Detail KK** (header & lencana anggota keluarga), serta daftar **Data KK & Iuran** (`MENINGGAL DUNIA`, otomatis masuk kategori *Tanpa Tagihan* agar tidak ditagih iuran bulanan).
- **Pop-up Pilihan & Konfirmasi *Frosted-Blur* Flat UI Universal:**
  - Menambahkan `openBlurSelectPicker()` yang menggantikan seluruh dialog `<select>` bawaan Android dengan pop-up *frosted-blur* (`backdrop-filter: blur(12px)`) selaras tema Terang/Gelap.
  - Menambahkan `showConfirmModal()` untuk konfirmasi tindakan penting database (*Hapus Akun User Login*, *Hapus Agenda Resmi RT*, *Setujui/ACC & Tolak/Reject Transaksi Kas*).
- **Template Ucapan Ulang Tahun Sesuai Usia & Ekspansi Kategori Pemasukan:**
  - Menambahkan dropdown **6 template ucapan ulang tahun** (*Resmi & Hangat*, *Hormat & Doa Sesepuh ≥55 Th*, *Santai Usia Muda*, *Lucu Malangan*, *Lucu Awet Muda*, *Islami*) yang otomatis menyesuaikan usia warga terpilih.
  - Memperluas pilihan kategori pemasukan di **Catat Transaksi Kas RT** dari 4 menjadi **10 kategori** yang umum digunakan di lingkungan RT.
- **Dukungan Lampiran Semua Jenis File di NawakAI:**
  - Membuka tombol `+` NawakAI untuk semua pengguna dan mendukung pembacaan **PNG, JPG, WEBP, PDF (hingga 10 halaman + OCR), Excel/CSV/ODS (seluruh sheet), Word (`.docx` via Mammoth.js & `.doc`), serta TXT/MD/JSON/XML/LOG**, lengkap dengan penyajian data, rangkuman detail, dan deteksi otomatis tombol import database.
- **Berbagi Laporan Multi-Halaman PNG (`saveAndShareMultipleBase64`):**
  - Menambahkan `AndroidBridge.saveAndShareMultipleBase64()` menggunakan `Intent.ACTION_SEND_MULTIPLE` di `MainActivity.kt` agar seluruh halaman PNG laporan keuangan dapat dibagikan sekaligus dalam 1× ketuk.

### 🔄 Diperbarui (Improvements & UI/UX)
- **Tampilan Chat NawakAI Bergaya Gemini:**
  - Mengubah tata letak chat NawakAI dengan palet adaptif Tema Terang & OLED Gelap (`#000000`, *bubble* user `#28292c`, kapsul input `#1e1f20`), ikon resmi **Wajik NawakAI + `NawakAI RT 17`** di tengah header yang menyesuaikan tema, loader wajah (mata + senyum putih saja), garis vertikal `1px` hingga ikon centang **`Selesai`**, *minimize/expand* pesan panjang (`▾/▴`), kotak ketik `<textarea>` multi-baris (`Takok opo wae nang NawakAI...`), dan pratinjau lampiran di dalam bagian atas kapsul input.
- **Redesign Panel Khusus Developer (Flat UI) & Dropdown Bahasa Atas (`ID / EN / JV`):**
  - Memperbarui **Panel Khusus Developer** dengan header biru solid Flat UI berikon gembok + lencana `SUPERUSER` dan teks tombol **`Ubah Password User`**.
  - Memindahkan pemilih bahasa menjadi dropdown ringkas di sudut kanan atas **Lainnya & Laporan** serta melengkapi terjemahan `ID`, `EN`, dan `JV`.
- **Grafik Donat Seluruh Kategori Pemasukan & Rekap Kas Fokus Bulan Aktif:**
  - Memperbarui `getGlobalSummary()` (`allIncomeByCat`), `renderCashRT()`, dan `cashDonutChart` agar seluruh kategori pemasukan tambahan (seperti *Sumbangan / Donasi Warga*) tampil dengan warna dan persentase masing-masing.
  - Menyorot **Bulan Aktif** pada kartu **Rekap Kas Tahunan** di bagian teratas dengan tombol lipat **`Lihat Semua 12 Bulan ▾`**.
- **Sinkronisasi Sapaan NawakAI WIB Malang & Aturan Jeda Tips Tab:**
  - Mengunci jam sapaan awal ke zona waktu **WIB (`Asia/Jakarta`)** agar teks *bubble* dan 3 audio ElevenLabs (`welcome_pagi`, `welcome_siang`, `welcome_malam`) cocok persis, sementara pengingat Agenda RT & Ulang Tahun dijalankan berkala (1×/hari).
  - Mengatur suara tips tab **Data Warga** menjadi **1×24 jam**, membisukan tab **Data KK** dan **Cash RT** (popup teks saja), dengan jeda global 2 jam & per-tab 6 jam.
- **Versi Build Android (`v1.14.3`):**
  - Menaikkan `versionCode = 20` (`versionName = "1.14.3"`) di `android/app/build.gradle.kts`, `APP_VERSION` di HTML, dan `.github/workflows/build-apk.yml`.

### 🐛 Diperbaiki (Bug Fixes)
- **Tombol Hapus User Tidak Merespons & Error `column "created_by" does not exist`:**
  - Mengganti `window.confirm()` (yang diblokir diam-diam oleh WebView Android) dengan `showConfirmModal()`, serta memperbarui `developer_delete_user()` menggunakan introspeksi dinamis `pg_constraint` untuk membersihkan seluruh *foreign key* secara aman sebelum menghapus dari `profiles` dan `auth.users`.
- **Daftar Akun Kosong `(0)` di Menu Kelola User:**
  - Menambahkan RPC `developer_list_users()` (`SECURITY DEFINER`) yang melakukan *join* antara `public.profiles` dan `auth.users` agar seluruh akun selalu terbaca tanpa terhalang RLS maupun error kolom `email` yang tidak ada di `profiles`.
- **Grafik Donat Cash RT Hilang & Tooltip Menutupi Total Tengah:**
  - Menambahkan deklarasi `const s = getGlobalSummary()` di dalam blok `donutCanvas` pada `initCharts()` sehingga grafik donat tidak lagi gagal dirender, dan menempatkan *tooltip* di tepi luar irisan (`wkOuter`) agar tidak menimpa angka total di tengah.
- **Duplikasi Baris Pemasukan & Ketidaklengkapan Laporan Share PNG/PDF:**
  - Menghapus baris duplikat `s.otherIncome` pada **Laporan Keuangan 1 Bulan** & PDF, serta menyertakan seluruh kategori pemasukan (`allIncomeByCat`) dan **Daftar KK Belum Lunas** secara penuh ke ekspor multi-PNG dan PDF.
- **Kontras Mode Gelap (Latar `Data Kartu Keluarga Baru`, Textarea NawakAI, & Lencana `Meninggal Dunia`):**
  - Memperbaiki aturan CSS `html.wk-dark [class*="bg-blue-50"]`, menimpa `background: transparent !important` pada `#nawakInput`, menyamakan lebar kolom titik dan centang `Selesai` (`w-4 h-4`), serta menambahkan kelas `.wk-badge-deceased` agar lencana *Meninggal Dunia* kontras di mode Terang maupun Gelap.

### 🗄️ Skema Database
- Menambahkan `supabase/005_developer_user_management.sql` (`custom_permissions` pada `public.profiles` + 4 RPC khusus Developer: `developer_list_users`, `developer_create_user`, `developer_update_user`, `developer_delete_user`).

---

## [v1.14.2] - 2026-11-20

### ✨ Ditambahkan & Diperbarui
- **Integrasi Awal Tampilan Chat NawakAI Bergaya Gemini:** Struktur modal chat gelap OLED/terang adaptif, *bubble* user, loader wajah mata+senyum, dan input multi-baris.
- **Build Android (`v1.14.2`):** `versionCode = 19`, `versionName = "1.14.2"`.

---

## [v1.14.1] - 2026-11-20

### ✨ Ditambahkan & Diperbarui
- **7 Audio Suara ElevenLabs MP3 Tertanam (*Offline*)** & sakelar **Speaker On/Mute (`🔊/🔇`)**.
- **6 Ekspresi Dinamis Maskot NawakAI (`getNawakSvg`)** & efek suara *Web Audio Synth*.
- **Grafik Donat *Soft-Track* + Badge `%` Mengambang**, pemilih **3 Bahasa (`id`/`en`/`jv`)**, palet dinamis **Material You** Android, dan **Paginasi 10 Item** pada riwayat transaksi & aktivitas.
- **Pembacaan Dokumen Lokal Tanpa Kuota (`Tesseract.js` + `PDF.js`)**, *fuzzy compare* anti-duplikat KK, memori percakapan per akun, dan mode **Wajib Update** + pengecekan latar belakang 2 jam (`UpdateCheckReceiver.kt`).

### 🐛 Diperbaiki
- **Responsif Keyboard Android:** `adjustResize`, `WindowInsets.Type.ime()`, `--vvh`, `scrollIntoView`, dan penghapusan pesan error teknis kuota API.

---

## [v1.14.0] - 2026-11-20

### ✨ Ditambahkan & Diperbaiki
- **Asisten Pintar NawakAI** via Supabase Edge Function `nawak-ai` + *draggable floating button* + *export* data warga 4 format (**PNG, Excel, Word, PDF**).
- **Notifikasi HP Berkala** (Pending Approval 1 jam sekali, Agenda H-3..H-0, Ulang Tahun), **Kartu Edit Profil**, akses terkunci **4 Bendahara Khusus**, desain **Kartu Ucapan Ulang Tahun 3 Tema**, serta sinkronisasi edit alamat ke `households`.

---

## [v1.13.0 – v1.13.3] - 2026-11-18 s.d. 2026-11-19
- Fondasi **WargaKITA Flat UI + Supabase**, ikon vektor penuh, *full-bleed launcher icon*, kalender ulang tahun warga permanen, tombol telepon & WhatsApp di Detail KK, perbaikan *status bar padding*, dan perbaikan tampilan pop-up Detail Transaksi.
