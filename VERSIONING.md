# WargaKITA — Aturan Baku Versioning (`VERSIONING.md`)

> **Status Repo Saat Ini (Verified):**
> - Repository: `https://github.com/itsmeferry/WargaKITA` (`main`)
> - Latest Commit: `e3dd97c` (`feat(ui): polish login/navbar, redesign Lainnya with Bento Grid, and add Pengaturan page (v2.0.1 / VC 51)`)
> - Application ID: `com.wargakita.fsw`
> - Versi Aktif: **`v2.0.1`** (`versionCode = 51`)

---

## 1. Skema `versionName`

| Tahap Rilis | Format | Aturan Kenaikan | Contoh |
| :--- | :--- | :--- | :--- |
| **Alpha** | `0.0.x-alpha` | `+0.0.1` per build internal (maks. 9–10x) | `0.0.1-alpha` → `0.0.9-alpha` |
| **Beta** | `0.x.0-beta` | `+0.1.0` per wave testing (`0.x.1-beta` untuk hotfix tengah wave) | `0.1.0-beta` → `0.2.0-beta` |
| **RC** *(Release Candidate)* | `1.0.x-rc` | `+0.0.1` per kandidat rilis final (maks. 9x) | `1.0.1-rc` → `1.0.9-rc` |
| **Stable** | `MAJOR.MINOR.PATCH` | Mulai di `1.1.0`; `+0.0.1` patch/bugfix, `+0.1.0` fitur baru, `2.0.1-rc` → `2.1.0` untuk v2 | `2.0.1` → `2.0.2` / `2.1.0` |

### Kapan Menaikkan Angka di Track Stable WargaKITA (`v2.x.x`)?
- **PATCH (`+0.0.1`, contoh `2.0.1 → 2.0.2`):** bugfix, perbaikan tampilan/CSS kecil, typo, optimasi minor tanpa modul baru.
- **MINOR (`+0.1.0`, contoh `2.0.1 → 2.1.0`):** fitur/halaman/modul baru yang masih kompatibel (mis. modul kas baru, dashboard baru, integrasi baru).
- **MAJOR (`+1.0.0`, contoh `2.x.x → 3.0.0`):** perubahan arsitektur besar atau perubahan breaking yang membutuhkan migrasi skema/identitas.
- **Perubahan dokumentasi saja (`README.md`, `VERSIONING.md`, komentar):** **tidak perlu** bump `versionName` maupun `versionCode`.

---

## 2. Aturan `versionCode` (Wajib Ketat)
- Dimulai dari `1` dan **selalu naik `+1`** pada **setiap build APK release baru**, tidak peduli seberapa besar lompatan `versionName`.
- Jangan pernah menurunkan atau mengulang `versionCode` yang sudah pernah dirilis.
- Contoh berurutan dari posisi sekarang:
  - `v2.0.0` → `versionCode = 50`
  - `v2.0.1` → `versionCode = 51` *(aktif sekarang)*
  - Rilis APK berikutnya (mis. `v2.0.2` atau `v2.1.0`) → **`versionCode = 52`**

---

## 3. File yang Wajib Sinkron Saat Bump Versi
Setiap kali merilis versi APK baru, pastikan **seluruh** file berikut sinkron:
1. **`CHANGELOG.md`** — update **terlebih dahulu** sebelum bump angka versi.
2. **`README.md`** — perbarui badge versi & keterangan versi terbaru.
3. **`index.html`** — `APP_VERSION` dan `APP_VERSION_CODE`.
4. **`android/app/assets` (`android/app/src/main/assets/wargakita.html`)** — hasil sinkronisasi dari `index.html` (pastikan `WKNative` & aset offline vendor tetap utuh).
5. **`android/app/build.gradle.kts`** — `versionName` dan `versionCode`.

---

## 4. Aturan Commit & Gate Sebelum Rilis
- Format pesan commit: `<type>(<scope>): <ringkasan> (vX.Y.Z / VC N)`
  - Contoh: `fix(kas): repair monthly report export alignment (v2.0.2 / VC 52)`
- Cek wajib sebelum commit/build:
  - `node --check` lulus pada script inline `index.html` & `android/app/src/main/assets/wargakita.html`.
  - Tidak ada secret/`service_role`/private key yang ikut ter-commit.
  - Tidak ada regresi ke CDN JS/CSS eksternal di aset Android offline.
  - Tidak ada duplikasi DOM `id`.
