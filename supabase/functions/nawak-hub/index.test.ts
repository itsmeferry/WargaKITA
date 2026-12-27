// Test logika murni adapter. Jalankan: bun run index.test.ts
// (Di Deno: deno run --allow-env index.test.ts)
import assert from "node:assert";
import { sanitizeContext, sanitizeMessages, signHubRequest } from "./index.ts";

// Konteks: field sensitif dan daftar warga dibuang, agregat skalar lolos.
const ctx = sanitizeContext({
  kind: "aggregate",
  data: {
    total_kk: 120,
    tenant: "RT 17",
    nama_warga: "Budi",
    nik: "3201234567890001",
    tanggal_lahir: "1990-01-01",
    alamat: "Jl. Mawar 1",
    no_hp: "081234567890",
    daftar_warga: [{ nama: "Budi" }],
    rincian: { kas: 1000 },
  },
});
assert.equal(ctx.kind, "aggregate");
assert.deepEqual(ctx.data, { total_kk: 120, tenant: "RT 17" });

// Konteks bukan agregat / kosong -> none.
assert.deepEqual(sanitizeContext(null), { kind: "none", data: {} });
assert.deepEqual(sanitizeContext({ kind: "selected_records", data: [{ nik: "1" }] }), {
  kind: "none",
  data: {},
});
assert.deepEqual(sanitizeContext({ nama: "Budi" }), { kind: "none", data: {} });

// Messages: role asing / kosong ditolak, teks dipotong wajar.
assert.equal(sanitizeMessages([]), null);
assert.equal(sanitizeMessages([{ role: "system", content: "x" }]), null);
assert.deepEqual(sanitizeMessages([{ role: "user", content: "halo" }]), [
  { role: "user", content: "halo" },
]);

// Signature HMAC kontrak fase 0, vektor tetap.
const sig = await signHubRequest("secret-uji", "1700000000", "nonce-uji", '{"a":1}');
assert.equal(sig, "097e48d9946416462fd4ee6c3b83c24f943773a5e5608854a898899de18f8693");
const sig2 = await signHubRequest("secret-uji", "1700000000", "nonce-uji", '{"a":1}');
assert.equal(sig, sig2);
const sig3 = await signHubRequest("secret-uji", "1700000000", "nonce-lain", '{"a":1}');
assert.notEqual(sig, sig3);

console.log("nawak-hub: semua test logika lolos");
