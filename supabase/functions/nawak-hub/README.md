# Edge Function `nawak-hub` — adapter WargaKITA ke NawakAi Hub

Fase 1 langkah 1. Fungsi ini menjembatani WargaKITA (per tenant) ke
NawakAi master `/hub/v1` untuk chat + stream. Ia **tidak** menggantikan
Edge Function lama `nawak-ai`: lampiran/nota tetap lewat jalur lama sampai
fase berikutnya. Klien (`index.html` / `wargakita.html`) belum diubah pada
langkah ini; penyambungan UI adalah langkah berikutnya.

## Cara kerja

1. Klien mengirim `POST` dengan `Authorization: Bearer <JWT Supabase user>`
   dan body `{ messages, session_id?, skill?, context?, idempotency_key? }`.
2. Adapter memverifikasi user ke Supabase Auth tenant ini, lalu membaca
   `profiles(id, role, is_active, display_name)`. Anon, sesi tidak valid,
   profil tidak ada/tidak aktif, atau role tidak dikenal ditolak.
3. Konteks disanitasi: hanya agregat skalar (angka/boolean/label pendek).
   Field nama, NIK, tanggal lahir, alamat, nomor HP, dan daftar/objek
   warga dibuang; ragu = konteks `none`.
4. Adapter menyusun body hub, menandatanganinya HMAC-SHA256
   (`timestamp.nonce.sha256(body)`), dan meneruskan stream SSE master
   apa adanya. Error hub, termasuk kuota habis (429), diteruskan jujur.
5. Skill yang diizinkan: `chat-umum` (default), `draf-surat-dokumen`,
   `ringkasan`, `analisis-tabel`.

Secret hub hanya hidup di secret Edge Function ini dan env Render master.
Secret tidak pernah dikirim ke klien, repo, atau chat.

## Deploy per tenant (RT 17 dulu, lalu RT 15)

Di project Supabase tenant yang bersangkutan:

1. Edge Functions → buat fungsi baru bernama `nawak-hub`, tempel isi
   `index.ts` dari repo ini, deploy.
   (Atau via CLI: `supabase functions deploy nawak-hub`.)
2. Pengaturan fungsi: **Verify JWT** boleh tetap ON (klien memang selalu
   mengirim JWT user); adapter tetap memverifikasi user + profil sendiri.
3. Isi secret fungsi (Edge Functions → Secrets), nilai diisi Ferry sendiri:
   - `NAWAK_HUB_URL` = `https://nawakai.onrender.com/hub/v1`
   - `NAWAK_HUB_APP_ID` = `wargakita`
   - `NAWAK_HUB_TENANT_ID` = `rt17` (di project RT 15: `rt15`)
   - `NAWAK_HUB_KEY_ID` = `wk-rt17-2026a` (RT 15: `wk-rt15-2026a`)
   - `NAWAK_HUB_SECRET` = secret tenant itu, sama persis dengan yang ada
     di `HUB_CREDENTIALS_JSON` Render master untuk tenant tersebut
   `SUPABASE_URL` dan `SUPABASE_ANON_KEY` disediakan otomatis, jangan diisi
   manual.
4. Tes tanpa secret di chat: login WargaKITA sebagai pengurus, ambil access
   token sesi dari aplikasi, lalu:

   ```bash
   curl -N -X POST "https://<project-ref>.supabase.co/functions/v1/nawak-hub" \
     -H "Authorization: Bearer <access-token-user>" \
     -H "Content-Type: application/json" \
     -d '{"messages":[{"role":"user","content":"Buatkan pengumuman kerja bakti Minggu 07.00 WIB."}],"skill":"draf-surat-dokumen"}'
   ```

   Hasil yang benar: stream SSE `meta` → `token` → `citations` →
   `proposed_actions` → `done`, kuota tenant berkurang 1. Tanpa token
   harus 401; akun tidak aktif harus 403.
5. Ulangi persis sama di project RT 15 dengan tenant/key/secret RT 15.

## Test lokal

```bash
bun run supabase/functions/nawak-hub/index.test.ts
# atau: deno run --allow-env supabase/functions/nawak-hub/index.test.ts
```

Test mencakup sanitasi konteks (field sensitif + daftar warga dibuang),
validasi messages, dan vektor signature HMAC kontrak fase 0.
