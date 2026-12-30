<p align="center">
  <img src="docs/assets/docs/ver-header.svg" width="100%" alt="Versioning — WargaKITA (Rollover 0–10)" />
</p>

> Tautan terkait: [README.md](README.md) • [CHANGELOG.md](CHANGELOG.md) • [SECURITY.md](SECURITY.md) • [CONTRIBUTING.md](CONTRIBUTING.md)

## 1. Aturan Resmi Rollover `0–10`

Format versi aplikasi adalah **`vMAJOR.MINOR.PATCH`** dengan batas maksimal **`10`** pada segmen `MINOR` dan `PATCH`:

- Jika **`patch < 10`** → naikkan `patch + 1` (contoh: `v2.0.9` → `v2.0.10`).
- Jika **`patch === 10`** dan **`minor < 10`** → reset `patch = 0`, naikkan `minor + 1` (contoh: `v2.0.10` → `v2.1.0`, `v2.1.10` → `v2.2.0`).
- Jika **`patch === 10`** dan **`minor === 10`** → reset `patch = 0`, reset `minor = 0`, naikkan `major + 1` (contoh: `v2.10.10` → `v3.0.0`).

<p align="center">
  <img src="docs/assets/docs/ver-rollover-table.svg" width="100%" alt="Tabel Contoh Rollover Versi 0–10" />
</p>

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

## 2. Aturan `versionCode`

- **`versionCode` selalu naik linear `+1`** di setiap build APK rilis baru tanpa pernah di-reset atau diturunkan.
- Contoh: `v2.0.9` (`VC 59`) → `v2.0.10` (`VC 60`) → `v2.1.0` (`VC 61`) → `v2.1.1` (`VC 62`) → `v2.1.2` (`VC 63`) → `v2.1.3` (`VC 64`) → `v2.1.4` (`VC 65`) → `v2.1.5` (`VC 66`) → `v2.1.6` (`VC 67`) → `v2.1.7` (`VC 68`) → `v2.1.8` (`VC 69`) → `v2.1.9` (`VC 70`) → `v2.2.0` (`VC 71`) → `v2.2.1` (`VC 72`) → `v2.2.2` (`VC 73`) → `v2.2.3` (`VC 74`) → `v2.2.4` (`VC 75`) → **`v2.2.5` (`VC 76`)**.
- **`versionCode` tetap disembunyikan dari UI aplikasi** — hanya dicantumkan di `android/app/build.gradle.kts`, dokumentasi (`README.md`, `CHANGELOG.md`, `VERSIONING.md`), dan **GitHub Releases**.

## 3. File yang Wajib Sinkron Saat Bump Versi

<p align="center">
  <img src="docs/assets/docs/ver-sync-checklist.svg" width="100%" alt="6 File Wajib Sinkron Saat Bump Versi" />
</p>

## 4. Gate Sebelum Commit & Release

- Format pesan commit: `<type>(<scope>): <ringkasan> (vX.Y.Z / VC N)`.
- Seluruh inline `<script>` pada `index.html` dan `android/app/src/main/assets/wargakita.html` wajib lolos validasi sintaks JS.
- Tidak ada kebocoran API key/token/`service_role` atau tampilan `VC N` di UI aplikasi.
- Aset offline WebView Android (`WKNative`, `NAWAK_AUDIO`, WebP NawakAi) tetap utuh.
