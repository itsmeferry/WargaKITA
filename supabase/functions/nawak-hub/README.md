# Edge Function `nawak-hub` — adapter WargaKITA ke NawakAi Hub

Fase 1 chat + fase 1b research + fase 2a laporan naratif agregat +
fase 2b record tunggakan per KK pseudonim + fase 3a usulan agenda
`create_event` berapproval + fase 3b ekstraksi foto nota menjadi
usulan kas `record_cash_tx` berapproval + fase 4 sapaan suara
greetings dinamis Nadia/Arga/Sena. Fungsi ini menjembatani
WargaKITA (per tenant) ke NawakAi master `/hub/v1` untuk chat/stream,
riset web bersitasi, baca nota, dan sapaan suara. Ia **tidak** menggantikan Edge
Function lama `nawak-ai` untuk lampiran umum; foto nota fase 3b
lewat jalur hub ini untuk role yang boleh mencatat kas.

## Cara kerja

1. Klien mengirim `POST` dengan `Authorization: Bearer <JWT Supabase user>`
   dan body chat `{ messages, session_id?, skill?, context?, idempotency_key? }`,
   body riset `{ surface: "research", query, session_id?, idempotency_key? }`,
   body nota `{ surface: "documents", document: { kind: "receipt",
   mime_type, data_base64, file_name }, session_id?, idempotency_key? }`,
   atau body sapaan `{ surface: "tts", voice: "nadia|arga|sena",
   greeting: { period?, display_name?, tenant_label?, context? },
   idempotency_key? }`.
2. Adapter memverifikasi user ke Supabase Auth tenant ini, lalu membaca
   `profiles(id, role, is_active, display_name)`. Anon, sesi tidak valid,
   profil tidak ada/tidak aktif, atau role tidak dikenal ditolak.
3. Konteks disanitasi: chat biasa hanya agregat skalar. Laporan naratif
   fase 2a mengirim `context_level: "rich"` dengan agregat bersarang
   terbatas (kas/iuran/warga/agenda, array maks 12, string maks 80,
   konteks maks 8 KB) lewat allowlist kunci; khusus pengurus + developer,
   role `warga` ditolak `403 CONTEXT_FORBIDDEN` sebelum hub dipanggil.
   Field nama, NIK, tanggal lahir, alamat, nomor HP, dan daftar warga
   selalu dibuang; ragu = konteks `none`. Draf/analisis tunggakan per KK
   fase 2b mengirim `context_level: "records"` dengan
   `context: { kind: "selected_records", data: [...] }` maks 20 record
   pseudonim (`kk_ref`, nominal, bulan menunggak, kategori, klasifikasi,
   bulan bayar terakhir; string maks 80, konteks maks 8 KB) lewat
   allowlist field; khusus pengurus + developer, `warga` ditolak
   `403 CONTEXT_FORBIDDEN` sebelum hub, record kosong ditolak 422.
   Nama asli tidak pernah dikirim: draf memakai placeholder `{nama}`
   yang diisi klien secara lokal. Master charge 3 per permintaan.
   Niat simpan agenda eksplisit fase 3a mengirim
   `allowed_actions: ["create_event"]`, khusus `developer_admin`,
   `pak_rt`, dan `wakil_rt`; role lain ditolak `403 ACTION_FORBIDDEN`
   sebelum hub. Adapter menyaring event SSE `proposed_actions`:
   hanya maks 1 usulan `create_event` versi 1, risiko rendah, wajib
   approval, tanggal/jam valid, dan expiry maks 20 menit yang boleh
   sampai klien. Tipe lain (approve massal, hapus warga, catat kas)
   dibuang. Master tidak mengeksekusi apa pun: klien menampilkan
   preview yang bisa diedit, lalu Setujui/Tolak menjalankan RPC
   WargaKITA `execute_hub_create_event` / `reject_hub_create_event`
   (migration `017_hub_action_receipts.sql`) dengan JWT user, receipt
   `action_id` unik, dan audit dalam satu transaksi. Charge chat 1.
4. Adapter menyusun body hub, menandatanganinya HMAC-SHA256
   (`timestamp.nonce.sha256(body)`), dan meneruskan stream SSE master
   apa adanya. Error hub, termasuk kuota habis (429), diteruskan jujur.
5. Skill chat yang diizinkan: `chat-umum` (default), `draf-surat-dokumen`,
   `ringkasan`, `analisis-tabel`.
6. Research (`surface: "research"`) diteruskan ke `POST /hub/v1/research`
   dengan skill `riset-web`, **tanpa konteks aplikasi dan tanpa riwayat**
   (hanya query, karena query dikirim master ke penyedia pencarian; jangan
   masukkan NIK/nomor HP/data pribadi warga). Charge-nya 5 dari kolam
   kuota gabungan, jadi gerbang role ditegakkan di adapter ini: hanya
   `developer_admin`, `pak_rt`, `wakil_rt`, `bendahara_rt`,
   `sekretaris_rt`. Role `warga` ditolak `403 RESEARCH_FORBIDDEN` sebelum
   hub dipanggil; chat pintar warga tidak berubah. Scope `research` di
   `HUB_CREDENTIALS_JSON` Render master sudah ditambah Ferry untuk kedua
   tenant, tidak ada secret baru.
7. Foto nota (`surface: "documents"`) diteruskan ke
   `POST /hub/v1/documents/extract` dengan skill `dokumen-nota`,
   locale `id-ID`, dan dokumen `{ kind: "receipt", mime_type,
   data_base64, file_name }` — tanpa messages, konteks aplikasi,
   tools, atau `allowed_actions` chat (`allowed_actions` tetap hanya
   `create_event` untuk chat agenda). Khusus `developer_admin`,
   `pak_rt`, dan `bendahara_rt`; role lain ditolak
   `403 DOCUMENT_FORBIDDEN` sebelum hub. Adapter memvalidasi JPEG/
   PNG/WebP dari magic bytes (bukan ekstensi/klaim klien), base64
   kanonis maks 4 MB setelah decode, dimensi 32–12000 piksel per
   sisi dan maks 50 MP, WebP animasi ditolak, serta nama file
   disanitasi dan ekstensinya diselaraskan dengan mime type.
   Adapter tidak menyimpan foto/base64 dan tidak mengeksekusi kas.
   Master charge 3 untuk ekstraksi berhasil; nota tidak terbaca
   (`422`) dan kegagalan provider (`502`) tidak di-charge master,
   dan adapter meneruskan status/code/message aman error tersebut.
   Respons sukses disanitasi allowlist: `extraction` harus
   `readable`, `usage.charged` harus 3, dan hanya maks 1 usulan
   `record_cash_tx` versi 1, risiko `medium`, wajib approval,
   expiry maks 20 menit (kontrak master 15 menit), nominal integer
   positif, tanggal valid tidak di masa depan, kategori maks 80,
   deskripsi maks 300, dan confidence 0,35–1 yang boleh sampai
   klien. Tipe aksi lain dan field ekstra (termasuk teks mentah
   OCR/debug) dibuang; sukses master yang tidak memenuhi kontrak
   dijawab `502 DOCUMENT_INVALID_RESPONSE`, bukan diteruskan.
   Klien menampilkan preview yang bisa diedit; Setujui/Tolak
   menjalankan RPC WargaKITA `execute_hub_record_cash_tx` /
   `reject_hub_record_cash_tx` (migration
   `018_hub_record_cash_tx.sql`) dengan JWT user. RPC menegakkan
   ulang role + `canCash`, menulis kas + receipt `action_id` unik +
   audit dalam satu transaksi, memakai idempotency key kas
   `hub:<action_id>`, dan approval mengikuti `canApprove`:
   bendahara tanpa `canApprove` menjadi `pending`, pak RT/developer
   (atau custom `canApprove`) langsung `approved`. URL bukti nota
   yang sudah diunggah klien diteruskan sebagai `evidence_url`
   https ke RPC dan disimpan di kas + receipt.

8. Sapaan suara (`surface: "tts"`) diteruskan ke `POST /hub/v1/tts`
   untuk semua akun aktif tenant, termasuk warga. Ini greeting
   terstruktur saja, bukan TTS teks bebas: field `text` di body atau
   `greeting` ditolak 422 sebelum hub. Voice wajib
   `nadia|arga|sena`, periode `pagi|siang|sore|malam`, konteks
   `umum|agenda|kas|warga`, nama maks 40 dan label tenant maks 30
   karakter huruf/angka pendek/spasi/titik/apostrof/hubung; URL dan
   nomor panjang ditolak. Body hub persis kontrak master tanpa
   session/skill/messages/context. Respons sukses wajib
   `audio/mpeg` MP3 maks 2 MB dengan header voice/style/period/
   cache/charged/text-hash/greeting-text yang valid; header asing
   dibuang, header sapaan diekspos CORS untuk subtitle klien, dan
   sukses rusak dijawab `502 TTS_INVALID_RESPONSE`. Error master
   diteruskan status/code/message amannya. Master charge 0 untuk
   cache hit dan 1 untuk generate baru. Klien merotasi
   Nadia → Arga → Sena per tenant+user/perangkat, meng-cache
   teks+audio lokal, dan memakai sapaan statis base64 existing bila
   hub lambat/gagal/muted/offline; base64 belum dicabut sebelum
   terbukti di HP.

Secret hub hanya hidup di secret Edge Function ini dan env Render master.
Secret tidak pernah dikirim ke klien, repo, atau chat.

## Deploy per tenant (RT 17 dulu, lalu RT 15)

Deploy ulang fungsi ini di **kedua** tenant setelah PR research/fase
2a/2b/3a/3b/4 merge: tempel `index.ts` terbaru ke fungsi `nawak-hub`
yang sudah ada lalu deploy. Secret tidak berubah dan tidak perlu
diisi ulang. Untuk fase 3a, Ferry juga menjalankan
`supabase/017_hub_action_receipts.sql` di RT 17 lalu RT 15 dan
memastikan scope `actions` ada di kedua kredensial tenant pada
`HUB_CREDENTIALS_JSON` Render master. Untuk fase 3b, urutannya:
(1) jalankan `supabase/018_hub_record_cash_tx.sql` setelah 017 di
RT 17 lalu RT 15 (idempotent; menggeneralisasi receipt
`create_event` + `record_cash_tx`, menambah `evidence_url`, helper
`hub_can_record_cash`, dan RPC execute/reject kas); (2) pastikan
scope `documents` ada di kedua kredensial tenant pada
`HUB_CREDENTIALS_JSON` Render master; (3) deploy ulang adapter ini
di kedua tenant. Untuk fase 4: (1) pastikan scope `tts` ada di
kedua kredensial tenant pada `HUB_CREDENTIALS_JSON` Render master;
(2) deploy ulang adapter ini di kedua tenant; (3) sync + republish
web. Tidak ada migration dan tidak ada secret baru. Secret tidak
berubah, jangan kirim isi JSON atau secret ke chat.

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
validasi messages, vektor signature HMAC kontrak fase 0, gerbang role
research/rich/records (warga 403 tanpa memanggil hub), sanitasi record
per KK (allowlist, maks 20, nama tidak sampai payload hub), gerbang
role aksi agenda, injeksi tipe aksi lain dibuang dari SSE, expiry/
tanggal usulan tidak valid dibuang, body research tanpa konteks, dan
chat warga yang tetap diteruskan ke `/chat/stream`. Fase 3b ditambah:
gerbang role dokumen (warga/wakil/sekretaris 403 tanpa hub), body
`documents/extract` persis kontrak, base64 kanonis + batas 4 MB,
magic/dimensi JPEG/PNG/WebP (termasuk WebP animasi ditolak), sanitasi
nama file, injeksi tipe aksi/field ekstra dibuang dari respons nota,
error master 422/502 diteruskan aman, dan sukses master rusak menjadi
`502 DOCUMENT_INVALID_RESPONSE`. Fase 4 ditambah: warga aktif boleh
sapaan, body `tts` persis kontrak, teks bebas/voice asing/nama nomor
panjang ditolak sebelum hub, audio + header greeting diteruskan dan
header asing dibuang, error kuota diteruskan aman, sukses rusak
menjadi `502 TTS_INVALID_RESPONSE`. Migration 018 belum dieksekusi ke
Supabase dari test lokal ini; verifikasi SQL-nya statis dan query
verifikasi ada di komentar akhir file migration.
