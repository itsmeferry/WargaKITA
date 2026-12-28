// Test logika murni adapter. Jalankan: bun run index.test.ts
// (Di Deno: deno run --allow-env index.test.ts)
import assert from "node:assert";
import { buildHubBody, canUseResearch, handle, parseAdapterSurface, researchQueryFromPayload, sanitizeContext, sanitizeMessages, signHubRequest } from "./index.ts";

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

  profileRole = "warga";
  const chatRes = await handle(mkReq({ messages: [{ role: "user", content: "halo" }] }));
  assert.equal(chatRes.status, 200);
  assert.equal(hubCalls.length, 2);
  assert.equal(hubCalls[1].url, "https://master.contoh/hub/v1/chat/stream");
} finally {
  globalThis.fetch = realFetch;
}

console.log("nawak-hub: semua test logika lolos");
