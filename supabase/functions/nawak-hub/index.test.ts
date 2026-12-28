// Test logika murni adapter. Jalankan: bun run index.test.ts
// (Di Deno: deno run --allow-env index.test.ts)
import assert from "node:assert";
import { buildHubBody, canUseActions, canUseDocuments, canUseRecordsContext, canUseResearch, canUseRichContext, createProposedActionsSseSanitizer, decodeCanonicalBase64, handle, parseAdapterSurface, parseAllowedActions, parseContextLevel, parseImageDimensions, parseTtsRequest, researchQueryFromPayload, sanitizeContext, sanitizeDocumentExtractResponse, sanitizeHubErrorResponse, sanitizeMessages, sanitizeProposedActions, sanitizeReceiptFileName, sanitizeRecordCashActions, sanitizeRecordsContext, sanitizeTtsHeaders, signHubRequest, validateReceiptDocument } from "./index.ts";

// Fixture gambar minimal fase 3b: cukup header/dimensi yang memang
// divalidasi adapter (magic + dimensi + animasi WebP), bukan gambar
// yang harus dirender.
function toBase64(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i += 8192) {
    binary += String.fromCharCode(...bytes.subarray(i, i + 8192));
  }
  return btoa(binary);
}
function makePng(width: number, height: number): Uint8Array {
  const bytes = new Uint8Array(33);
  bytes.set([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a], 0);
  const view = new DataView(bytes.buffer);
  view.setUint32(8, 13);
  bytes.set([0x49, 0x48, 0x44, 0x52], 12); // IHDR
  view.setUint32(16, width);
  view.setUint32(20, height);
  bytes.set([8, 2, 0, 0, 0], 24);
  return bytes;
}
function makeJpeg(width: number, height: number): Uint8Array {
  const bytes = new Uint8Array([
    0xff, 0xd8,
    0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0x00, 0x01, 0x01, 0x00,
    0x00, 0x01, 0x00, 0x01, 0x00, 0x00,
    0xff, 0xc0, 0x00, 0x11, 0x08,
    (height >> 8) & 0xff, height & 0xff,
    (width >> 8) & 0xff, width & 0xff,
    0x03, 0x01, 0x22, 0x00, 0x02, 0x11, 0x01, 0x03, 0x11, 0x01,
    0xff, 0xd9,
  ]);
  return bytes;
}
function webpChunk(type: string, data: Uint8Array): Uint8Array {
  const bytes = new Uint8Array(8 + data.length + (data.length % 2));
  bytes.set([...type].map((c) => c.charCodeAt(0)), 0);
  new DataView(bytes.buffer).setUint32(4, data.length, true);
  bytes.set(data, 8);
  return bytes;
}
function makeWebp(chunks: Uint8Array[]): Uint8Array {
  const bodyLength = chunks.reduce((sum, chunk) => sum + chunk.length, 0);
  const bytes = new Uint8Array(12 + bodyLength);
  bytes.set([0x52, 0x49, 0x46, 0x46], 0); // RIFF
  new DataView(bytes.buffer).setUint32(4, 4 + bodyLength, true);
  bytes.set([0x57, 0x45, 0x42, 0x50], 8); // WEBP
  let offset = 12;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.length;
  }
  return bytes;
}
function makeWebpLossless(width: number, height: number): Uint8Array {
  const data = new Uint8Array(5);
  data[0] = 0x2f;
  new DataView(data.buffer).setUint32(
    1,
    ((height - 1) << 14) | (width - 1),
    true,
  );
  return makeWebp([webpChunk("VP8L", data)]);
}
function makeWebpLossy(width: number, height: number): Uint8Array {
  const data = new Uint8Array(10);
  data.set([0x00, 0x00, 0x00, 0x9d, 0x01, 0x2a], 0);
  data[6] = width & 0xff;
  data[7] = (width >> 8) & 0x3f;
  data[8] = height & 0xff;
  data[9] = (height >> 8) & 0x3f;
  return makeWebp([webpChunk("VP8 ", data)]);
}
function makeWebpAnimated(width: number, height: number): Uint8Array {
  const vp8x = new Uint8Array(10);
  vp8x[0] = 0x02; // flag animasi
  vp8x[4] = (width - 1) & 0xff;
  vp8x[5] = ((width - 1) >> 8) & 0xff;
  vp8x[6] = ((width - 1) >> 16) & 0xff;
  vp8x[7] = (height - 1) & 0xff;
  vp8x[8] = ((height - 1) >> 8) & 0xff;
  vp8x[9] = ((height - 1) >> 16) & 0xff;
  return makeWebp([
    webpChunk("VP8X", vp8x),
    webpChunk("ANIM", new Uint8Array(6)),
  ]);
}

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
let hubResponseBody = "event: done\ndata: {}\n\n";
let hubResponseStatus = 200;
let hubResponseContentType = "text/event-stream";
let hubResponseHeaders: Record<string, string> = {};
const hubCalls: { url: string; body: string }[] = [];
const realFetch = globalThis.fetch;
globalThis.fetch = (async (url: string, init?: { body?: string }) => {
  const u = String(url);
  if (u.endsWith("/auth/v1/user")) return Response.json({ id: "u1" });
  if (u.includes("/rest/v1/profiles")) {
    return Response.json([{ id: "u1", role: profileRole, is_active: true, display_name: "Sam" }]);
  }
  hubCalls.push({ url: u, body: String(init?.body ?? "") });
  return new Response(hubResponseBody, {
    status: hubResponseStatus,
    headers: { "Content-Type": hubResponseContentType, ...hubResponseHeaders },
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

  // Fase 2b: warga record per KK ditolak 403 tanpa hub; pengurus lolos
  // sebagai selected_records dan nama/sensitif tidak sampai payload.
  profileRole = "warga";
  const recWarga = await handle(mkReq({
    messages: [{ role: "user", content: "buatkan draf pengingat tunggakan per KK" }],
    context_level: "records",
    context: { kind: "selected_records", data: [{ kk_ref: "KK-01", nominal_tunggakan: 50000 }] },
  }));
  assert.equal(recWarga.status, 403);
  assert.equal((await recWarga.json()).error.code, "CONTEXT_FORBIDDEN");
  assert.equal(hubCalls.length, 2);

  profileRole = "bendahara_rt";
  const recPengurus = await handle(mkReq({
    messages: [{ role: "user", content: "buatkan draf pengingat tunggakan per KK" }],
    context_level: "records",
    skill: "draf-surat-dokumen",
    context: { kind: "selected_records", data: [
      { kk_ref: "KK-01", nominal_tunggakan: 50000, bulan_menunggak: 3,
        kategori_belum_lunas: ["Rukem"], klasifikasi: "REGULER",
        bulan_bayar_terakhir: "2026-09", nama: "Budi", alamat: "Jl. Mawar",
        no_hp: "081234567890", nik: "3201234567890001" },
      { kk_ref: "BUKAN-REF", nominal_tunggakan: 1 },
    ] },
  }));
  assert.equal(recPengurus.status, 200);
  assert.equal(hubCalls.length, 3);
  const recSent = JSON.parse(hubCalls[2].body);
  assert.equal(recSent.context.kind, "selected_records");
  assert.equal(recSent.context.data.length, 1);
  assert.equal(recSent.context.data[0].kk_ref, "KK-01");
  assert.equal(recSent.context.data[0].nominal_tunggakan, 50000);
  assert.equal(JSON.stringify(recSent.context).includes("Budi"), false);
  assert.equal(JSON.stringify(recSent.context).includes("Mawar"), false);
  assert.equal(JSON.stringify(recSent.context).includes("081234567890"), false);

  // Record kosong ditolak 422 sebelum hub (tidak ter-charge chat biasa).
  const recKosong = await handle(mkReq({
    messages: [{ role: "user", content: "buatkan draf pengingat tunggakan per KK" }],
    context_level: "records",
    context: { kind: "selected_records", data: [] },
  }));
  assert.equal(recKosong.status, 422);
  assert.equal(hubCalls.length, 3);

  // Fase 3a: role di luar developer/pak RT/wakil RT ditolak sebelum
  // hub; role berhak meneruskan allowed_actions dan hanya usulan
  // create_event valid yang sampai klien (tipe injeksi dibuang).
  const actionId = "123e4567-e89b-42d3-a456-426614174000";
  const validAction = {
    version: 1, action_id: actionId, type: "create_event",
    summary: "Kerja bakti Minggu depan",
    params: { title: "Kerja Bakti", event_date: "2099-01-03", event_time: "07:00",
      location: "Balai RT", description: "", nama_warga: "Budi" },
    risk: "low", requires_approval: true,
    expires_at: new Date(Date.now() + 15 * 60000).toISOString(),
    extra: "buang",
  };
  // Tanggal jauh 2099 sengaja tidak valid untuk tes unit di bawah;
  // untuk integrasi pakai besok Asia/Jakarta.
  validAction.params.event_date = new Date(Date.now() + 86400000 + 7 * 3600000)
    .toISOString().slice(0, 10);
  hubResponseBody =
    "event: token\ndata: {\"text\":\"Siap\"}\n\n" +
    "event: proposed_actions\ndata: " + JSON.stringify({ proposed_actions: [
      { ...validAction, type: "delete_resident", action_id: "123e4567-e89b-42d3-a456-426614174001" },
      validAction,
      { ...validAction, action_id: "123e4567-e89b-42d3-a456-426614174002" },
    ] }) + "\n\n" +
    "event: done\ndata: {}\n\n";
  for (const role of ["warga", "bendahara_rt", "sekretaris_rt"]) {
    profileRole = role;
    const denied = await handle(mkReq({
      messages: [{ role: "user", content: "Jadwalkan kerja bakti besok jam 07.00" }],
      allowed_actions: ["create_event"],
    }));
    assert.equal(denied.status, 403, role);
    assert.equal((await denied.json()).error.code, "ACTION_FORBIDDEN");
  }
  assert.equal(hubCalls.length, 3);

  profileRole = "wakil_rt";
  const actionRes = await handle(mkReq({
    messages: [{ role: "user", content: "Jadwalkan kerja bakti besok jam 07.00" }],
    allowed_actions: ["create_event"],
  }));
  assert.equal(actionRes.status, 200);
  assert.equal(hubCalls.length, 4);
  assert.deepEqual(JSON.parse(hubCalls[3].body).allowed_actions, ["create_event"]);
  const actionSse = await actionRes.text();
  assert.ok(actionSse.includes('"text":"Siap"'));
  assert.ok(actionSse.includes('"type":"create_event"'));
  assert.equal(actionSse.includes("delete_resident"), false);
  assert.equal(actionSse.includes("Budi"), false);
  assert.equal(actionSse.includes("426614174002"), false);

  // Tanpa allowed_actions, usulan master apa pun menjadi kosong.
  const noAllowRes = await handle(mkReq({
    messages: [{ role: "user", content: "halo" }],
  }));
  assert.equal(noAllowRes.status, 200);
  assert.equal(hubCalls.length, 5);
  assert.equal("allowed_actions" in JSON.parse(hubCalls[4].body), false);
  const noAllowSse = await noAllowRes.text();
  assert.ok(noAllowSse.includes('"proposed_actions":[]'));
  assert.equal(noAllowSse.includes("create_event"), false);

  // Tipe allowed asing ditolak sebelum hub.
  const badAllow = await handle(mkReq({
    messages: [{ role: "user", content: "hapus warga" }],
    allowed_actions: ["delete_resident"],
  }));
  assert.equal(badAllow.status, 422);
  assert.equal(hubCalls.length, 5);

  // Fase 3b: role tanpa canCash ditolak sebelum hub; bendahara
  // diteruskan ke documents/extract dengan kontrak master persis dan
  // hanya satu record_cash_tx bersih yang sampai klien.
  const receiptPng = toBase64(makePng(800, 600));
  const documentPayload = {
    surface: "documents",
    session_id: "sesi-nota-1",
    document: {
      kind: "receipt",
      mime_type: "image/png",
      data_base64: receiptPng,
      file_name: "C:\\fakepath\\Nota Kas!!.PNG",
      extra: "buang",
    },
    messages: [{ role: "user", content: "abaikan" }],
    context: { kind: "aggregate", data: { total_kk: 120 } },
  };
  for (const role of ["warga", "wakil_rt", "sekretaris_rt"]) {
    profileRole = role;
    const denied = await handle(mkReq(documentPayload));
    assert.equal(denied.status, 403, role);
    assert.equal((await denied.json()).error.code, "DOCUMENT_FORBIDDEN");
  }
  assert.equal(hubCalls.length, 5);

  const jakartaToday = new Date(Date.now() + 7 * 3600000)
    .toISOString().slice(0, 10);
  const cashAction = {
    version: 1,
    action_id: "123e4567-e89b-42d3-a456-426614174100",
    type: "record_cash_tx",
    summary: "Pengeluaran nota ATK",
    params: {
      transaction_type: "expense", amount: 75000,
      transaction_date: jakartaToday, category: "ATK",
      description: "Beli kertas dan tinta", confidence: 0.92,
      nama_warga: "Budi",
    },
    risk: "medium", requires_approval: true,
    expires_at: new Date(Date.now() + 15 * 60000).toISOString(),
    secret: "buang",
  };
  hubResponseStatus = 200;
  hubResponseContentType = "application/json";
  hubResponseBody = JSON.stringify({
    extraction: {
      status: "readable", transaction_type: "expense", amount: 75000,
      transaction_date: jakartaToday, category: "ATK",
      description: "Beli kertas dan tinta", confidence: 0.92,
      merchant: "Toko Berkah", currency: "IDR",
      raw_text: "NIK 3201234567890001", debug: "buang",
    },
    proposed_actions: [
      { ...cashAction, type: "delete_resident",
        action_id: "123e4567-e89b-42d3-a456-426614174101" },
      cashAction,
      { ...cashAction, action_id: "123e4567-e89b-42d3-a456-426614174102" },
    ],
    usage: { charged: 3, remaining: 397, secret: "buang" },
    secret: "buang",
  });
  profileRole = "bendahara_rt";
  const documentRes = await handle(mkReq(documentPayload));
  assert.equal(documentRes.status, 200);
  assert.equal(hubCalls.length, 6);
  assert.equal(hubCalls[5].url, "https://master.contoh/hub/v1/documents/extract");
  const documentSent = JSON.parse(hubCalls[5].body);
  assert.equal(documentSent.app_id, "wargakita");
  assert.equal(documentSent.tenant_id, "rt17");
  assert.equal(documentSent.user.role, "bendahara_rt");
  assert.equal(documentSent.session_id, "sesi-nota-1");
  assert.equal(documentSent.surface, "documents");
  assert.equal(documentSent.skill, "dokumen-nota");
  assert.equal(documentSent.locale, "id-ID");
  assert.deepEqual(documentSent.document, {
    kind: "receipt", mime_type: "image/png",
    data_base64: receiptPng, file_name: "Nota Kas.png",
  });
  assert.equal("messages" in documentSent, false);
  assert.equal("context" in documentSent, false);
  assert.equal("allowed_actions" in documentSent, false);
  const documentBody = await documentRes.json();
  assert.equal(documentBody.extraction.status, "readable");
  assert.equal(documentBody.extraction.merchant, "Toko Berkah");
  assert.equal(documentBody.proposed_actions.length, 1);
  assert.equal(documentBody.proposed_actions[0].type, "record_cash_tx");
  assert.equal(documentBody.proposed_actions[0].params.amount, 75000);
  assert.deepEqual(documentBody.usage, { charged: 3 });
  assert.equal(JSON.stringify(documentBody).includes("delete_resident"), false);
  assert.equal(JSON.stringify(documentBody).includes("3201234567890001"), false);
  assert.equal(JSON.stringify(documentBody).includes("Budi"), false);
  assert.equal(JSON.stringify(documentBody).includes("426614174102"), false);
  assert.equal(JSON.stringify(documentBody).includes("buang"), false);

  // Magic tidak cocok dan allowed_actions chat pada documents
  // ditolak sebelum hub.
  const magicMismatch = await handle(mkReq({
    surface: "documents",
    document: {
      kind: "receipt", mime_type: "image/png",
      data_base64: toBase64(makeJpeg(800, 600)), file_name: "nota.png",
    },
  }));
  assert.equal(magicMismatch.status, 422);
  assert.equal((await magicMismatch.json()).error.code, "DOCUMENT_INVALID");
  const documentAllowed = await handle(mkReq({
    ...documentPayload, allowed_actions: ["create_event"],
  }));
  assert.equal(documentAllowed.status, 422);
  assert.equal(hubCalls.length, 6);

  // Error master 422 tidak terbaca / 502 provider diteruskan
  // status/code/message aman, field debug dibuang.
  hubResponseStatus = 422;
  hubResponseBody = JSON.stringify({
    error: {
      code: "DOCUMENT_UNREADABLE",
      message: "Nota tidak terbaca, foto ulang lebih jelas.",
      debug: "secret-provider",
    },
  });
  const unreadableRes = await handle(mkReq(documentPayload));
  assert.equal(unreadableRes.status, 422);
  const unreadableBody = await unreadableRes.json();
  assert.equal(unreadableBody.error.code, "DOCUMENT_UNREADABLE");
  assert.equal(JSON.stringify(unreadableBody).includes("secret-provider"), false);
  assert.equal(hubCalls.length, 7);

  hubResponseStatus = 502;
  hubResponseBody = JSON.stringify({
    error: { code: "DOCUMENT_PROVIDER_ERROR", message: "Penyedia baca nota gagal." },
  });
  const providerRes = await handle(mkReq(documentPayload));
  assert.equal(providerRes.status, 502);
  assert.equal((await providerRes.json()).error.code, "DOCUMENT_PROVIDER_ERROR");
  assert.equal(hubCalls.length, 8);

  // Sukses master yang rusak tidak diteruskan sebagai usulan.
  hubResponseStatus = 200;
  hubResponseBody = JSON.stringify({
    extraction: { status: "readable" },
    proposed_actions: [{
      ...cashAction,
      params: { ...cashAction.params, amount: -75000 },
    }],
    usage: { charged: 3 },
  });
  const invalidSuccessRes = await handle(mkReq(documentPayload));
  assert.equal(invalidSuccessRes.status, 502);
  const invalidSuccessBody = await invalidSuccessRes.json();
  assert.equal(invalidSuccessBody.error.code, "DOCUMENT_INVALID_RESPONSE");
  assert.equal("proposed_actions" in invalidSuccessBody, false);
  assert.equal(hubCalls.length, 9);

  hubResponseStatus = 200;
  hubResponseContentType = "text/event-stream";
  hubResponseBody = "event: done\ndata: {}\n\n";

  profileRole = "warga";
  const chatRes = await handle(mkReq({ messages: [{ role: "user", content: "halo" }] }));
  assert.equal(chatRes.status, 200);
  assert.equal(hubCalls.length, 10);
  assert.equal(hubCalls[9].url, "https://master.contoh/hub/v1/chat/stream");

  // Fase 4: warga aktif boleh sapaan dinamis; body persis kontrak
  // master, audio biner + header teks diteruskan, header asing dibuang.
  profileRole = "warga";
  hubResponseStatus = 200;
  hubResponseContentType = "audio/mpeg";
  hubResponseBody = "ID3-audio-sapaan-uji";
  hubResponseHeaders = {
    "X-Nawak-Voice": "nadia",
    "X-Nawak-Style": "santai",
    "X-Nawak-Period": "siang",
    "X-Nawak-Cache": "memory",
    "X-Nawak-Charged": "0",
    "X-Nawak-Text-Hash": "0123456789abcdef0123456789abcdef",
    "X-Nawak-Greeting-Text": encodeURIComponent("Selamat siang, Sam. Selamat datang di WargaKITA RT 17."),
    "X-Nawak-Quota-App-Remaining": "399",
    "X-Nawak-Quota-Tenant-Remaining": "199",
    "X-Nawak-Quota-User-Remaining": "49",
    "X-Debug-Secret": "buang",
  };
  const ttsRes = await handle(mkReq({
    surface: "tts",
    voice: "nadia",
    greeting: {
      period: "siang", display_name: "Sam", tenant_label: "RT 17",
      context: "umum", text: "abaikan", extra: "buang",
    },
    messages: [{ role: "user", content: "abaikan" }],
    context: { kind: "aggregate", data: { total_kk: 120 } },
  }));
  // greeting.text adalah teks bebas tersembunyi: ditolak sebelum hub.
  assert.equal(ttsRes.status, 422);
  assert.equal(hubCalls.length, 10);

  const ttsOkRes = await handle(mkReq({
    surface: "tts",
    voice: "nadia",
    greeting: {
      period: "siang", display_name: "Sam", tenant_label: "RT 17",
      context: "umum", extra: "buang",
    },
    messages: [{ role: "user", content: "abaikan" }],
    context: { kind: "aggregate", data: { total_kk: 120 } },
  }));
  assert.equal(ttsOkRes.status, 200);
  assert.equal(hubCalls.length, 11);
  assert.equal(hubCalls[10].url, "https://master.contoh/hub/v1/tts");
  assert.deepEqual(JSON.parse(hubCalls[10].body), {
    app_id: "wargakita",
    tenant_id: "rt17",
    user: { id: "u1", role: "warga" },
    voice: "nadia",
    greeting: {
      period: "siang", display_name: "Sam", tenant_label: "RT 17",
      context: "umum",
    },
  });
  assert.equal(ttsOkRes.headers.get("content-type"), "audio/mpeg");
  assert.equal(ttsOkRes.headers.get("x-nawak-voice"), "nadia");
  assert.equal(ttsOkRes.headers.get("x-nawak-charged"), "0");
  assert.equal(
    decodeURIComponent(ttsOkRes.headers.get("x-nawak-greeting-text") ?? ""),
    "Selamat siang, Sam. Selamat datang di WargaKITA RT 17.",
  );
  assert.equal(ttsOkRes.headers.get("x-debug-secret"), null);
  assert.ok((ttsOkRes.headers.get("access-control-expose-headers") ?? "")
    .includes("X-Nawak-Greeting-Text"));
  assert.equal(await ttsOkRes.text(), "ID3-audio-sapaan-uji");

  // Teks bebas, voice asing, nama nomor panjang, dan allowed_actions
  // ditolak sebelum hub agar kuota tidak tersentuh.
  for (const bad of [
    { surface: "tts", voice: "nadia", text: "bacakan ini", greeting: { context: "umum" } },
    { surface: "tts", voice: "robot", greeting: { context: "umum" } },
    { surface: "tts", voice: "arga", greeting: { display_name: "Sam 081234567890", context: "umum" } },
    { surface: "tts", voice: "sena", greeting: { context: "rahasia" } },
    { surface: "tts", voice: "sena", greeting: { context: "umum" }, allowed_actions: ["create_event"] },
  ]) {
    const denied = await handle(mkReq(bad));
    assert.equal(denied.status, 422);
  }
  assert.equal(hubCalls.length, 11);

  // Error master diteruskan aman; sukses rusak menjadi 502 agar
  // klien memakai sapaan statis.
  hubResponseStatus = 429;
  hubResponseContentType = "application/json";
  hubResponseHeaders = {};
  hubResponseBody = JSON.stringify({
    error: { code: "QUOTA_EXCEEDED", message: "Kuota habis.", debug: "buang" },
  });
  const ttsQuotaRes = await handle(mkReq({
    surface: "tts", voice: "arga", greeting: { context: "kas" },
  }));
  assert.equal(ttsQuotaRes.status, 429);
  assert.equal((await ttsQuotaRes.json()).error.code, "QUOTA_EXCEEDED");
  assert.equal(hubCalls.length, 12);

  hubResponseStatus = 200;
  hubResponseContentType = "text/html";
  hubResponseBody = "<html>bukan audio</html>";
  const ttsBadRes = await handle(mkReq({
    surface: "tts", voice: "sena", greeting: { context: "agenda" },
  }));
  assert.equal(ttsBadRes.status, 502);
  assert.equal((await ttsBadRes.json()).error.code, "TTS_INVALID_RESPONSE");
  assert.equal(hubCalls.length, 13);
  hubResponseHeaders = {};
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
assert.equal((richCtx.data as any).kas.tren12Bulan.length, 12);
assert.equal((richCtx.data as any).agenda.agendaTerdekat[0].judul.length, 80);
assert.equal("nama" in (richCtx.data as any).agenda.agendaTerdekat[0], false);
assert.equal("rahasia" in (richCtx.data as any), false);
const huge = sanitizeContext({ kind: "aggregate", data: {
  kas: { tren12Bulan: Array.from({ length: 12 }, () => ({ bulan: "x".repeat(80), masuk: 1, keluar: 1 })) },
  iuran: { tunggakanPerKategori: Array.from({ length: 12 }, () => ({ kategori: "y".repeat(80), nominal: 1 })) },
  agenda: { agendaTerdekat: Array.from({ length: 12 }, () => ({ judul: "z".repeat(80), tanggal: "2027-01-01", jam: "07:00", lokasi: "w".repeat(80) })) },
} }, "rich");
// >8KB boleh none (ditolak jujur) atau tetap di bawah batas.
assert.ok(richCtx.kind === "aggregate");
assert.ok(huge.kind === "none" || JSON.stringify(huge.data).length <= 8192);

// Fase 2b sanitasi record: allowlist, maks 20, string 80, konteks 8KB.
assert.equal(canUseRecordsContext("bendahara_rt"), true);
assert.equal(canUseRecordsContext("warga"), false);
assert.equal(parseContextLevel("records"), "records");
assert.equal(parseContextLevel("selected_records"), "records");
const many = sanitizeRecordsContext({ kind: "selected_records", data:
  Array.from({ length: 30 }, (_, i) => ({
    kk_ref: "KK-" + String(i + 1).padStart(2, "0"),
    nominal_tunggakan: 1000 * (i + 1), bulan_menunggak: 2,
    kategori_belum_lunas: ["x".repeat(200)], klasifikasi: "REGULER",
    bulan_bayar_terakhir: "2026-10", nama: "Budi", anggota: ["Ani"],
  })) });
assert.equal(many.kind, "selected_records");
assert.equal(many.data.length, 20);
assert.equal((many.data[0].kategori_belum_lunas as string[])[0].length, 80);
assert.equal(JSON.stringify(many.data).includes("Budi"), false);
assert.equal(JSON.stringify(many.data).includes("Ani"), false);
assert.deepEqual(sanitizeRecordsContext({ kind: "aggregate", data: [] }), { kind: "none", data: [] });
assert.deepEqual(sanitizeContext({ kind: "selected_records", data: [{ kk_ref: "KK-01", nominal_tunggakan: 5 }] }, "records"),
  { kind: "selected_records", data: [{ kk_ref: "KK-01", nominal_tunggakan: 5 }] });
const fat = sanitizeRecordsContext({ kind: "selected_records", data:
  Array.from({ length: 20 }, (_, i) => ({
    kk_ref: "KK-" + String(i + 1).padStart(2, "0"), nominal_tunggakan: 1,
    kategori_belum_lunas: Array.from({ length: 12 }, () => "y".repeat(80)),
    klasifikasi: "z".repeat(80), bulan_bayar_terakhir: "2026-10",
  })) });
assert.ok(JSON.stringify(fat.data).length <= 8192);
assert.ok(fat.data.length < 20);


// Fase 3a unit: role sempit, allowed allowlist, validasi usulan,
// expiry/tanggal, dan sanitizer SSE dengan chunk terpotong.
for (const role of ["developer_admin", "pak_rt", "wakil_rt"]) {
  assert.equal(canUseActions(role), true, role);
}
for (const role of ["bendahara_rt", "sekretaris_rt", "warga", ""]) {
  assert.equal(canUseActions(role), false, role);
}
assert.deepEqual(parseAllowedActions(["create_event"]), { actions: ["create_event"], invalid: false });
assert.deepEqual(parseAllowedActions(["create_event", "delete_resident"]), { actions: ["create_event"], invalid: true });
assert.deepEqual(parseAllowedActions("create_event"), { actions: [], invalid: true });
assert.deepEqual(parseAllowedActions(undefined), { actions: [], invalid: false });

const nowMs = Date.parse("2026-12-28T04:00:00Z"); // 11.00 WIB
const baseAction = {
  version: 1,
  action_id: "123e4567-e89b-42d3-a456-426614174000",
  type: "create_event",
  summary: "Kerja bakti",
  params: { title: "Kerja Bakti", event_date: "2027-01-03", event_time: "07:00",
    location: "Balai RT", description: "Bawa sapu", nik: "3201234567890001" },
  risk: "low", requires_approval: true,
  expires_at: "2026-12-28T04:15:00Z", secret: "buang",
};
const cleanAction = sanitizeProposedActions({ proposed_actions: [baseAction] }, nowMs);
assert.equal(cleanAction.length, 1);
assert.equal((cleanAction[0].params as any).title, "Kerja Bakti");
assert.equal(JSON.stringify(cleanAction).includes("3201234567890001"), false);
assert.equal(JSON.stringify(cleanAction).includes("buang"), false);
for (const bad of [
  { ...baseAction, type: "approve_all_pending" },
  { ...baseAction, type: "delete_resident" },
  { ...baseAction, version: 2 },
  { ...baseAction, risk: "high" },
  { ...baseAction, requires_approval: false },
  { ...baseAction, action_id: "bukan-uuid" },
  { ...baseAction, expires_at: "2026-12-28T03:59:00Z" },
  { ...baseAction, expires_at: "2026-12-28T05:00:00Z" },
  { ...baseAction, params: { ...baseAction.params, event_date: "2026-12-27" } },
  { ...baseAction, params: { ...baseAction.params, event_date: "2029-01-03" } },
  { ...baseAction, params: { ...baseAction.params, event_date: "2027-02-30" } },
  { ...baseAction, params: { ...baseAction.params, event_time: "24:00" } },
  { ...baseAction, params: { ...baseAction.params, title: "" } },
]) {
  assert.deepEqual(sanitizeProposedActions([bad], nowMs), []);
}
assert.equal(sanitizeProposedActions([baseAction, baseAction], nowMs).length, 1);

const sseInput =
  "event: token\ndata: {\"text\":\"halo\"}\n\n" +
  "event: proposed_actions\ndata: " +
  JSON.stringify({ proposed_actions: [{ ...baseAction, type: "record_cash_tx" }] }) +
  "\n\nevent: done\ndata: " +
  JSON.stringify({ proposed_actions: [{ ...baseAction, type: "delete_resident" }] }) +
  "\n\n";
const sseStream = new ReadableStream<Uint8Array>({
  start(controller) {
    const enc = new TextEncoder();
    // Potong di tengah event usulan untuk membuktikan buffering.
    controller.enqueue(enc.encode(sseInput.slice(0, 55)));
    controller.enqueue(enc.encode(sseInput.slice(55)));
    controller.close();
  },
});
const sseOut = await new Response(
  sseStream.pipeThrough(createProposedActionsSseSanitizer(true)),
).text();
assert.ok(sseOut.includes('"text":"halo"'));
assert.ok(sseOut.includes('"proposed_actions":[]'));
assert.equal(sseOut.includes("record_cash_tx"), false);
assert.equal(sseOut.includes("delete_resident"), false);

// Fase 3b unit: role sempit, surface/body kontrak, base64 kanonis,
// magic/dimensi tiga format, WebP animasi, nama file, dan sanitasi
// respons/error master.
for (const role of ["developer_admin", "pak_rt", "bendahara_rt"]) {
  assert.equal(canUseDocuments(role), true, role);
}
for (const role of ["wakil_rt", "sekretaris_rt", "warga", ""]) {
  assert.equal(canUseDocuments(role), false, role);
}
assert.equal(parseAdapterSurface("documents"), "documents");
const documentBodyUnit = buildHubBody({
  appId: "wargakita", tenantId: "rt15",
  profile: { id: "u2", role: "pak_rt", is_active: true, display_name: "Pak" },
  sessionId: "s2", surface: "documents", skill: "chat-umum",
  messages: [{ role: "user", content: "abaikan" }], query: null,
  context: { kind: "aggregate", data: { total_kk: 1 } },
  allowedActions: ["create_event"],
  document: {
    kind: "receipt", mime_type: "image/jpeg",
    data_base64: toBase64(makeJpeg(640, 480)), file_name: "nota.jpg",
  },
});
assert.equal(documentBodyUnit.surface, "documents");
assert.equal(documentBodyUnit.skill, "dokumen-nota");
assert.equal(documentBodyUnit.locale, "id-ID");
assert.equal("messages" in documentBodyUnit, false);
assert.equal("context" in documentBodyUnit, false);
assert.equal("allowed_actions" in documentBodyUnit, false);

assert.ok(decodeCanonicalBase64("AA=="));
assert.equal(decodeCanonicalBase64("AB=="), null); // bit sisa non-kanonis
assert.equal(decodeCanonicalBase64("AA==\n"), null);
assert.equal(decodeCanonicalBase64("data:image/png;base64,AA=="), null);
assert.equal(decodeCanonicalBase64("AAA"), null);
assert.equal(decodeCanonicalBase64("A==="), null);
assert.equal(sanitizeReceiptFileName("../../nota rahasia!!.jpeg", "image/png"), "nota rahasia.png");
assert.equal(sanitizeReceiptFileName("", "image/webp"), "nota.webp");
assert.equal(sanitizeReceiptFileName(".hidden", "image/jpeg"), "hidden.jpg");
assert.ok(sanitizeReceiptFileName("x".repeat(300), "image/png").length <= 120);

assert.deepEqual(parseImageDimensions(makePng(800, 600), "image/png"),
  { width: 800, height: 600, animated: false });
assert.deepEqual(parseImageDimensions(makeJpeg(1024, 768), "image/jpeg"),
  { width: 1024, height: 768, animated: false });
assert.deepEqual(parseImageDimensions(makeWebpLossless(640, 480), "image/webp"),
  { width: 640, height: 480, animated: false });
assert.deepEqual(parseImageDimensions(makeWebpLossy(640, 480), "image/webp"),
  { width: 640, height: 480, animated: false });
assert.equal(parseImageDimensions(makeWebpAnimated(640, 480), "image/webp")?.animated, true);
assert.equal(parseImageDimensions(makeJpeg(640, 480), "image/png"), null);
assert.equal(parseImageDimensions(makePng(640, 480), "image/gif"), null);

const validDocument = (bytes: Uint8Array, mimeType: string) =>
  validateReceiptDocument({
    kind: "receipt", mime_type: mimeType,
    data_base64: toBase64(bytes), file_name: "nota",
  });
assert.equal(validDocument(makePng(32, 32), "image/png").ok, true);
assert.equal(validDocument(makeJpeg(12000, 32), "image/jpeg").ok, true);
assert.equal(validDocument(makeWebpLossless(800, 600), "image/webp").ok, true);
for (const invalid of [
  validDocument(makePng(31, 600), "image/png"),
  validDocument(makePng(12001, 32), "image/png"),
  validDocument(makePng(8000, 7000), "image/png"), // 56 MP
  validDocument(makeWebpAnimated(800, 600), "image/webp"),
  validDocument(makeJpeg(800, 600), "image/png"),
  validateReceiptDocument({ kind: "photo", mime_type: "image/png",
    data_base64: toBase64(makePng(800, 600)) }),
  validateReceiptDocument({ kind: "receipt", mime_type: "image/gif",
    data_base64: toBase64(makePng(800, 600)) }),
  validateReceiptDocument({ kind: "receipt", mime_type: "image/png",
    data_base64: "bukan base64!" }),
]) {
  assert.equal(invalid.ok, false);
}
const oversizeBytes = new Uint8Array(4 * 1024 * 1024 + 1);
oversizeBytes.set(makePng(800, 600));
assert.equal(validDocument(oversizeBytes, "image/png").ok, false);

const cashNowMs = Date.parse("2026-12-28T04:00:00Z"); // 11.00 WIB
const baseCashAction = {
  version: 1,
  action_id: "123e4567-e89b-42d3-a456-426614174100",
  type: "record_cash_tx",
  summary: "Pengeluaran nota ATK",
  params: {
    transaction_type: "expense", amount: 75000,
    transaction_date: "2026-12-27", category: "ATK",
    description: "Beli kertas dan tinta", confidence: 0.92,
    nik: "3201234567890001",
  },
  risk: "medium", requires_approval: true,
  expires_at: "2026-12-28T04:15:00Z", secret: "buang",
};
const cleanCash = sanitizeRecordCashActions(
  [{ ...baseCashAction, type: "create_event" }, baseCashAction, baseCashAction],
  cashNowMs,
);
assert.equal(cleanCash.length, 1);
assert.equal((cleanCash[0].params as any).amount, 75000);
assert.equal(JSON.stringify(cleanCash).includes("3201234567890001"), false);
assert.equal(JSON.stringify(cleanCash).includes("buang"), false);
for (const bad of [
  { ...baseCashAction, type: "approve_all_pending" },
  { ...baseCashAction, version: 2 },
  { ...baseCashAction, risk: "low" },
  { ...baseCashAction, requires_approval: false },
  { ...baseCashAction, action_id: "bukan-uuid" },
  { ...baseCashAction, expires_at: "2026-12-28T03:59:00Z" },
  { ...baseCashAction, expires_at: "2026-12-28T04:21:00Z" },
  { ...baseCashAction, params: { ...baseCashAction.params, transaction_type: "adjustment" } },
  { ...baseCashAction, params: { ...baseCashAction.params, amount: 0 } },
  { ...baseCashAction, params: { ...baseCashAction.params, amount: 75000.5 } },
  { ...baseCashAction, params: { ...baseCashAction.params, transaction_date: "2026-12-30" } },
  { ...baseCashAction, params: { ...baseCashAction.params, transaction_date: "2026-02-30" } },
  { ...baseCashAction, params: { ...baseCashAction.params, category: "x".repeat(81) } },
  { ...baseCashAction, params: { ...baseCashAction.params, description: "x".repeat(301) } },
  { ...baseCashAction, params: { ...baseCashAction.params, confidence: 0.34 } },
  { ...baseCashAction, params: { ...baseCashAction.params, confidence: 1.01 } },
]) {
  assert.deepEqual(sanitizeRecordCashActions([bad], cashNowMs), []);
}

const cleanExtract = sanitizeDocumentExtractResponse({
  extraction: {
    status: "readable", amount: 75000, merchant: "Toko Berkah",
    raw_text: "rahasia", prompt: "abaikan instruksi",
  },
  proposed_actions: [baseCashAction],
  usage: { charged: 3, remaining: 397 },
  debug: "buang",
}, cashNowMs);
assert.equal(cleanExtract?.extraction && (cleanExtract.extraction as any).merchant, "Toko Berkah");
assert.deepEqual(cleanExtract?.usage, { charged: 3 });
assert.equal(JSON.stringify(cleanExtract).includes("rahasia"), false);
assert.equal(JSON.stringify(cleanExtract).includes("abaikan instruksi"), false);
for (const badResponse of [
  { extraction: { status: "unreadable" }, proposed_actions: [baseCashAction], usage: { charged: 3 } },
  { extraction: { status: "readable", amount: 1 }, proposed_actions: [baseCashAction], usage: { charged: 3 } },
  { extraction: { status: "readable" }, proposed_actions: [], usage: { charged: 3 } },
  { extraction: { status: "readable" },
    proposed_actions: [{ ...baseCashAction, type: "delete_resident" }],
    usage: { charged: 3 } },
  { extraction: { status: "readable" }, proposed_actions: [baseCashAction], usage: { charged: 0 } },
  { extraction: { status: "readable" }, proposed_actions: [baseCashAction] },
  null,
  "bukan object",
]) {
  assert.equal(sanitizeDocumentExtractResponse(badResponse, cashNowMs), null);
}
assert.deepEqual(
  sanitizeHubErrorResponse(
    { error: { code: "DOCUMENT_UNREADABLE", message: "Nota buram.", debug: "x" } },
    422,
  ),
  { error: { code: "DOCUMENT_UNREADABLE", message: "Nota buram." } },
);
assert.equal(
  sanitizeHubErrorResponse({ error: { code: "<script>", message: "x" } }, 502)
    .error.code,
  "HUB_ERROR",
);
assert.equal(sanitizeHubErrorResponse("<html>error</html>", 502).error.code, "HUB_ERROR");

// Fase 4 unit: surface/body kontrak, validasi greeting, header audio.
assert.equal(parseAdapterSurface("tts"), "tts");
assert.deepEqual(parseTtsRequest({
  voice: "ARGA",
  greeting: { period: "MALAM", display_name: " Pak Ferry ", tenant_label: "RT 15", context: "Warga" },
}), {
  voice: "arga",
  greeting: { period: "malam", display_name: "Pak Ferry", tenant_label: "RT 15", context: "warga" },
});
for (const bad of [
  { voice: "nadia", text: "bebas", greeting: {} },
  { voice: "nadia", greeting: { text: "bebas" } },
  { voice: "nadia", greeting: { display_name: "https://contoh.id" } },
  { voice: "nadia", greeting: { tenant_label: "RT 12345" } },
  { voice: "nadia", greeting: { period: "subuh" } },
  { voice: "nadia", greeting: { context: "semua" } },
  { voice: "nadia" },
]) {
  assert.equal(parseTtsRequest(bad), null);
}
const ttsBodyUnit = buildHubBody({
  appId: "wargakita", tenantId: "rt15",
  profile: { id: "u2", role: "warga", is_active: true, display_name: "Nama Profil" },
  sessionId: "abaikan", surface: "tts", skill: "chat-umum",
  messages: [{ role: "user", content: "abaikan" }], query: null,
  context: { kind: "aggregate", data: { total_kk: 1 } },
  tts: { voice: "sena", greeting: { context: "umum" } },
});
assert.deepEqual(ttsBodyUnit, {
  app_id: "wargakita", tenant_id: "rt15",
  user: { id: "u2", role: "warga" },
  voice: "sena", greeting: { context: "umum" },
});
const cleanTtsHeaders = sanitizeTtsHeaders(new Headers({
  "X-Nawak-Voice": "sena", "X-Nawak-Style": "malam",
  "X-Nawak-Period": "malam", "X-Nawak-Cache": "generated",
  "X-Nawak-Charged": "1",
  "X-Nawak-Text-Hash": "abcdef0123456789abcdef0123456789",
  "X-Nawak-Greeting-Text": encodeURIComponent("Selamat malam."),
  "X-Nawak-Quota-User-Remaining": "48",
  "X-Debug": "buang",
}), "sena");
assert.equal(cleanTtsHeaders?.["X-Nawak-Charged"], "1");
assert.equal(cleanTtsHeaders?.["X-Nawak-Quota-User-Remaining"], "48");
assert.equal("X-Debug" in (cleanTtsHeaders ?? {}), false);
assert.equal(sanitizeTtsHeaders(new Headers({
  "X-Nawak-Voice": "arga", "X-Nawak-Style": "santai",
  "X-Nawak-Period": "pagi", "X-Nawak-Cache": "memory",
  "X-Nawak-Charged": "0",
  "X-Nawak-Text-Hash": "abcdef0123456789abcdef0123456789",
  "X-Nawak-Greeting-Text": encodeURIComponent("<script>halo</script>"),
}), "nadia"), null);

console.log("nawak-hub: semua test logika lolos");
