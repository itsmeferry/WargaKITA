<p align="center">
  <img src="docs/assets/docs/sec-header.svg" width="100%" alt="Security — WargaKITA" />
</p>

> Tautan terkait: [README.md](README.md) • [CHANGELOG.md](CHANGELOG.md) • [VERSIONING.md](VERSIONING.md) • [LICENSE](LICENSE)

## 1. Versi yang Didukung

| Versi | Status Dukungan Keamanan |
| :--- | :--- |
| **`v2.1.x`** (`VC 61+`) | Didukung penuh (rilis aktif **`v2.1.2`**) |
| `v2.0.x` | Diarahkan untuk memperbarui ke `v2.1.x` |
| `v1.17.x` dan lebih lama | Arsip — tidak lagi menerima patch keamanan |

## 2. Lapisan Keamanan Utama

<p align="center">
  <img src="docs/assets/docs/sec-layers-table.svg" width="100%" alt="Lapisan Keamanan Utama WargaKITA" />
</p>

- **Perlindungan Data Warga:** Data pribadi penduduk (NIK, No. KK, nomor HP, alamat) tidak termasuk dalam cakupan lisensi redistribusi (`LICENSE`). Akun tanpa izin `canUnmaskNik` hanya melihat NIK tersensor otomatis (`••••0004`).
- **Sanitasi NawakAI:** Prompt dan riwayat percakapan disaring untuk menyamarkan pola NIK/KK 12–16 digit dan nomor telepon sebelum dikirim ke layanan AI eksternal.
- **Hardening WebView Android:** Komunikasi JS ↔ Native dibatasi oleh allowlist command `WKNative` dan validasi origin. Audit lengkap tersimpan di folder `docs/security/`.
- **Zero Secret Leak:** Kunci privat, token `service_role`, maupun kredensial penandatanganan keystore APK dilarang keras di-commit ke repository.

## 3. Melaporkan Kerentanan

Jika menemukan celah keamanan, **jangan** membukanya sebagai *public GitHub Issue*. Silakan hubungi pemilik repository secara privat melalui:

- **GitHub Security Advisories:** tab *Security → Advisories → Report a vulnerability* di [`itsmeferry/WargaKITA`](https://github.com/itsmeferry/WargaKITA).
- **Profil Pemilik:** [`https://github.com/itsmeferry`](https://github.com/itsmeferry).

Sertakan langkah reproduksi singkat, versi aplikasi (`vX.Y.Z`), dan dampak yang ditemukan. Laporan akan ditinjau secepat mungkin tanpa mempublikasikan data warga mana pun.
