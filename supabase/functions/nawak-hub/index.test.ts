// Test logika murni adapter. Jalankan: bun run index.test.ts
// (Di Deno: deno run --allow-env index.test.ts)
import assert from "node:assert";
import { buildHubBody, canUseResearch, canUseRichContext, handle, parseAdapterSurface, parseContextLevel, researchQueryFromPayload, sanitizeContext, sanitizeMessages, signHubRequest } from "./index.ts";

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

// Research fase 1b: gerbang role pengurus + developer saja.
for (const role of ["developer_admin", "pak_rt", "wakil_rt", "bendahara_rt", "sekretaris_rt"]) {
  assert.equal(canUseResearch(role), true, role);
}
assert.equal(canUseResearch("warga"), false);
assert.equal(canUseResearch(""), false);
assert.equal(parseAdapterSurface(undefined), "chat");
assert.equal(parseAdapterSurface("research"), "research");
assert.equal(parseAdapterSurface("image"), null);
assert.equal(
  researchQueryFromPayload({ messages: [{ role: "user", content: "halo" }, { role: "assistant", content: "hai" }, { role: "user", content: "syarat KTP baru?" }] }),
  "syarat KTP baru?",
);
assert.equal(researchQueryFromPayload({ query: "  libur nasional  " }), "libur nasional");
assert.equal(researchQueryFromPayload({}), null);

// Body research persis kontrak: tanpa konteks, tanpa riwayat, skill riset-web.
const profile = { id: "u1", role: "bendahara_rt", is_active: true, display_name: "Sam" };
const researchBody = buildHubBody({
  appId: "wargakita", tenantId: "rt17", profile, sessionId: "s1",
  surface: "research", skill: "chat-umum", messages: [], query: "syarat KTP baru?",
  context: { kind: "aggregate", data: { total_kk: 120 } },
});
assert.equal(researchBody.surface, "research");
assert.equal(researchBody.skill, "riset-web");
assert.equal(researchBody.query, "syarat KTP baru?");
assert.equal("context" in researchBody, false);
assert.equal("messages" in researchBody, false);
const chatBody = buildHubBody({
  appId: "wargakita", tenantId: "rt17", profile, sessionId: "s1",
  surface: "chat", skill: "chat-umum",
  messages: [{ role: "user", content: "halo" }], query: null,
  context: { kind: "aggregate", data: { total_kk: 120 } },
});
assert.equal(chatBody.surface, "chat");
assert.deepEqual(chatBody.context, { kind: "aggregate", data: { total_kk: 120 } });

// Integrasi handle() dengan fetch tiruan: warga research ditolak 403 dan
// hub TIDAK dipanggil; pengurus diteruskan ke /research tanpa konteks;
// chat warga tetap jalan ke /chat/stream.
process.env.SUPABASE_URL = "https://tenant.contoh";
process.env.SUPABASE_ANON_KEY = "anon-uji";
process.env.NAWAK_HUB_URL = "https://master.contoh/hub/v1";
process.env.NAWAK_HUB_TENANT_ID = "rt17";
process.env.NAWAK_HUB_KEY_ID = "wk-rt17-2026a";
process.env.NAWAK_HUB_SECRET = "secret-uji";
let profileRole = "warga";
const hubCalls: { url: string; body: string }[] = [];
const realFetch = globalThis.fetch;
globalThis.fetch = (async (url: string, init?: { body?: string }) => {
  const u = String(url);
  if (u.endsWith("/auth/v1/user")) return Response.json({ id: "u1" });
  if (u.includes("/rest/v1/profiles")) {
    return Response.json([{ id: "u1", role: profileRole, is_active: true, display_name: "Sam" }]);
  }
  hubCalls.push({ url: u, body: String(init?.body ?? "") });
  return new Response("event: done\ndata: {}\n\n", {
    status: 200, headers: { "Content-Type": "text/event-stream" },
  });
}) as typeof fetch;
try {
  const mkReq = (body: unknown) => new Request("https://tenant.contoh/functions/v1/nawak-hub", {
    method: "POST",
    headers: { Authorization: "Bearer token-uji", "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  profileRole = "warga";
  const wargaRes = await handle(mkReq({ surface: "research", query: "syarat KTP baru?" }));
  assert.equal(wargaRes.status, 403);
  const wargaBody = await wargaRes.json();
  assert.equal(wargaBody.error.code, "RESEARCH_FORBIDDEN");
  assert.equal(hubCalls.length, 0);

  profileRole = "bendahara_rt";
  const pengurusRes = await handle(mkReq({
    surface: "research", query: "syarat KTP baru?",
    context: { kind: "aggregate", data: { total_kk: 120 } },
  }));
  assert.equal(pengurusRes.status, 200);
  assert.equal(hubCalls.length, 1);
  assert.equal(hubCalls[0].url, "https://master.contoh/hub/v1/research");
  const sent = JSON.parse(hubCalls[0].body);
  assert.equal(sent.skill, "riset-web");
  assert.equal(sent.query, "syarat KTP baru?");
  assert.equal("context" in sent, false);

  // Fase 2a: warga konteks kaya ditolak 403 tanpa hub; pengurus lolos
  // dan field sensitif tidak sampai payload hub.
  profileRole = "warga";
  const richWarga = await handle(mkReq({
    messages: [{ role: "user", content: "buatkan laporan keuangan naratif" }],
    context_level: "rich",
    context: { kind: "aggregate", data: { kas: { saldo: 1000 } } },
  }));
  assert.equal(richWarga.status, 403);
  assert.equal((await richWarga.json()).error.code, "CONTEXT_FORBIDDEN");
  assert.equal(hubCalls.length, 1);

  profileRole = "bendahara_rt";
  const richPengurus = await handle(mkReq({
    messages: [{ role: "user", content: "buatkan laporan keuangan naratif" }],
    context_level: "rich",
    skill: "analisis-tabel",
    context: { kind: "aggregate", data: {
      kas: { saldo: 1000, tren12Bulan: [{ bulan: "2026-12", masuk: 5, keluar: 2, nama: "Budi" }] },
      nama_warga: "Budi", alamat: "Jl. Mawar", daftar: [{ nama: "Budi" }],
    } },
  }));
  assert.equal(richPengurus.status, 200);
  assert.equal(hubCalls.length, 2);
  const richSent = JSON.parse(hubCalls[1].body);
  assert.equal(richSent.context.data.kas.saldo, 1000);
  assert.equal(JSON.stringify(richSent.context).includes("Budi"), false);
  assert.equal(JSON.stringify(richSent.context).includes("Mawar"), false);

  profileRole = "warga";
  const chatRes = await handle(mkReq({ messages: [{ role: "user", content: "halo" }] }));
  assert.equal(chatRes.status, 200);
  assert.equal(hubCalls.length, 3);
  assert.equal(hubCalls[2].url, "https://master.contoh/hub/v1/chat/stream");
} finally {
  globalThis.fetch = realFetch;
}

// Fase 2a sanitasi kaya: allowlist bersarang, batas array/string/ukuran.
assert.equal(canUseRichContext("pak_rt"), true);
assert.equal(canUseRichContext("warga"), false);
assert.equal(parseContextLevel("rich"), "rich");
assert.equal(parseContextLevel("report"), "rich");
assert.equal(parseContextLevel(undefined), "basic");
const richCtx = sanitizeContext({ kind: "aggregate", data: {
  kas: { saldo: 10, tren12Bulan: Array.from({ length: 20 }, (_, i) => ({ bulan: "2026-" + i, masuk: i, keluar: 0 })) },
  agenda: { agendaTerdekat: [{ judul: "x".repeat(200), tanggal: "2027-01-01", jam: "07:00", lokasi: "Balai", nama: "Budi" }] },
  rahasia: { saldo: 1 },
} }, "rich");
assert.equal(richCtx.data.kas.tren12Bulan.length, 12);
assert.equal(richCtx.data.agenda.agendaTerdekat[0].judul.length, 80);
assert.equal("nama" in richCtx.data.agenda.agendaTerdekat[0], false);
assert.equal("rahasia" in richCtx.data, false);
const huge = sanitizeContext({ kind: "aggregate", data: {
  kas: { tren12Bulan: Array.from({ length: 12 }, () => ({ bulan: "x".repeat(80), masuk: 1, keluar: 1 })) },
  iuran: { tunggakanPerKategori: Array.from({ length: 12 }, () => ({ kategori: "y".repeat(80), nominal: 1 })) },
  agenda: { agendaTerdekat: Array.from({ length: 12 }, () => ({ judul: "z".repeat(80), tanggal: "2027-01-01", jam: "07:00", lokasi: "w".repeat(80) })) },
} }, "rich");
// >8KB boleh none (ditolak jujur) atau tetap di bawah batas.
assert.ok(richCtx.kind === "aggregate");
assert.ok(huge.kind === "none" || JSON.stringify(huge.data).length <= 8192);

console.log("nawak-hub: semua test logika lolos");
