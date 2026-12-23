# WargaKITA — Aturan Versioning (`VERSIONING.md`)

> **Status Rilis Aktif:**
> - Repository: `https://github.com/itsmeferry/WargaKITA` (`main`)
> - Application ID: `com.wargakita.fsw`
> - Versi Aktif: **`v2.1.1`** (`versionCode = 62`, *VC disembunyikan dari UI aplikasi*)

---

## 1. Aturan Resmi Rollover `0–10`

Format versi aplikasi adalah **`vMAJOR.MINOR.PATCH`** dengan batas maksimal **`10`** pada segmen `MINOR` dan `PATCH`:

- Jika **`patch < 10`** → naikkan `patch + 1`.
  - Contoh: `v2.0.9` → `v2.0.10`
- Jika **`patch === 10`** dan **`minor < 10`** → reset `patch = 0`, naikkan `minor + 1`.
  - Contoh: `v2.0.10` → `v2.1.0`, `v2.1.10` → `v2.2.0`
- Jika **`patch === 10`** dan **`minor === 10`** → reset `patch = 0`, reset `minor = 0`, naikkan `major + 1`.
  - Contoh: `v2.10.10` → `v3.0.0`

### Contoh Rollover

| Versi Saat Ini | Versi Berikutnya | Keterangan |
| :--- | :--- | :--- |
| `v2.0.9` | `v2.0.10` | `patch < 10` → `patch + 1` |
| `v2.0.10` | `v2.1.0` | `patch === 10 && minor < 10` → reset `patch`, `minor + 1` |
| `v2.1.10` | `v2.2.0` | `patch === 10 && minor < 10` → reset `patch`, `minor + 1` |
| `v2.9.10` | `v2.10.0` | `patch === 10 && minor < 10` → reset `patch`, `minor + 1` |
| `v2.10.10` | `v3.0.0` | `patch === 10 && minor === 10` → reset `minor` & `patch`, `major + 1` |

### Fungsi Referensi `nextVersion(current)`

```js
function nextVersion(current) {
  const m = String(current || "").trim().match(/^v?(\d+)\.(\d+)\.(\d+)$/);
  if (!m) throw new Error(`Format versi tidak valid: ${current}`);
  let [major, minor, patch] = m.slice(1).map(Number);

  if (patch < 10) {
    patch += 1;
  } else if (minor < 10) {
    patch = 0;
    minor += 1;
  } else {
    patch = 0;
    minor = 0;
    major += 1;
  }
  return `v${major}.${minor}.${patch}`;
}
```

---

## 2. Aturan `versionCode`

- **`versionCode` selalu naik linear `+1`** di setiap build APK rilis baru tanpa pernah di-reset atau diturunkan.
- Contoh: `v2.0.9` (`VC 59`) → `v2.0.10` (`VC 60`) → **`v2.1.0` (`VC 61`)**.
- **`versionCode` tetap disembunyikan dari UI aplikasi** — hanya dicantumkan di `android/app/build.gradle.kts`, dokumentasi (`README.md`, `CHANGELOG.md`, `VERSIONING.md`), dan **GitHub Releases**.

---

## 3. File yang Wajib Sinkron Saat Bump Versi

1. **`CHANGELOG.md`** — catat ringkasan rilis terbaru di paling atas.
2. **`README.md`** — perbarui badge, sorotan rilis, ringkasan daftar isi, dan baris arsitektur.
3. **`VERSIONING.md`** — perbarui status versi aktif saat diperlukan.
4. **`index.html`** — `APP_VERSION` dan `APP_VERSION_CODE`.
5. **`android/app/src/main/assets/wargakita.html`** — hasil sinkronisasi dari `index.html` (pertahankan `WKNative` & aset offline).
6. **`android/app/build.gradle.kts`** — `versionName` dan `versionCode`.

---

## 4. Gate Sebelum Commit & Release

- Format pesan commit: `<type>(<scope>): <ringkasan> (vX.Y.Z / VC N)`.
- Seluruh inline `<script>` pada `index.html` dan `android/app/src/main/assets/wargakita.html` wajib lolos validasi sintaks JS.
- Tidak ada kebocoran API key/token/`service_role` atau tampilan `VC N` di UI aplikasi.
- Aset offline WebView Android (`WKNative`, `NAWAK_AUDIO`, WebP NawakAi) tetap utuh.
