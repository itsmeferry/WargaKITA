// Adapter WargaKITA -> NawakAi Hub (/hub/v1), fase 1 chat + 1b research
// + 2a laporan naratif + 2b record tunggakan per KK pseudonim.
//
// Fungsi ini TIDAK menggantikan Edge Function lama `nawak-ai` (lampiran/nota
// tetap jalur lama). Tugasnya hanya: verifikasi user Supabase tenant ini,
// pegang secret hub di server, sanitasi konteks, tanda tangan HMAC, lalu
// teruskan chat/stream dan riset web bersitasi ke NawakAi master.
// Research khusus pengurus + developer (gerbang role di sini, server-side);
// warga tetap bisa chat pintar, tetapi tidak bisa memakai kuota riset.
//
// Secret (Deno.env, diisi Ferry per tenant, tidak pernah ke klien/log):
//   NAWAK_HUB_URL        default https://nawakai.onrender.com/hub/v1
//   NAWAK_HUB_APP_ID     default wargakita
//   NAWAK_HUB_TENANT_ID  rt17 | rt15 (wajib, sesuai project Supabase ini)
//   NAWAK_HUB_KEY_ID     mis. wk-rt17-2026a
//   NAWAK_HUB_SECRET     secret tenant yang sama dengan env Render master
// SUPABASE_URL dan SUPABASE_ANON_KEY disediakan otomatis Edge Function.

const ALLOWED_SKILLS = new Set([
  "chat-umum",
  "draf-surat-dokumen",
  "ringkasan",
  "analisis-tabel",
]);

// Riset web memakai charge 5 kuota gabungan, jadi hanya pengurus +
// developer. Role selalu dibaca dari profiles, bukan klaim klien.
export const RESEARCH_ROLES = new Set([
  "developer_admin",
  "pak_rt",
  "wakil_rt",
  "bendahara_rt",
  "sekretaris_rt",
]);

export function canUseResearch(role: string): boolean {
  return RESEARCH_ROLES.has(role);
}

// Fase 2a: konteks agregat kaya (laporan naratif keuangan/tunggakan)
// khusus pengurus + developer, gerbang sama dengan research.
export const RICH_CONTEXT_ROLES = RESEARCH_ROLES;
export function canUseRichContext(role: string): boolean {
  return RICH_CONTEXT_ROLES.has(role);
}
export function parseContextLevel(input: unknown): "basic" | "rich" | "records" {
  if (input === "records" || input === "selected" || input === "selected_records") {
    return "records";
  }
  return input === "rich" || input === "report" ? "rich" : "basic";
}

// Fase 2b: record tunggakan per KK pseudonim khusus pengurus +
// developer, gerbang sama dengan research/rich. Master charge 3.
export const RECORDS_CONTEXT_ROLES = RESEARCH_ROLES;
export function canUseRecordsContext(role: string): boolean {
  return RECORDS_CONTEXT_ROLES.has(role);
}

const KNOWN_ROLES = new Set([
  "developer_admin",
  "pak_rt",
  "wakil_rt",
  "bendahara_rt",
  "sekretaris_rt",
  "warga",
]);

// Kunci konteks yang tidak boleh diteruskan ke master dalam bentuk apa pun.
const SENSITIVE_KEY =
  /(nik|ktp|kk_number|no_kk|nomor_kk|tanggal_lahir|tgl_lahir|birth|dob|alamat|address|telepon|phone|hp|whatsapp|wa_number|nama|name|email)/i;

const MAX_MESSAGES = 20;
const MAX_MESSAGE_CHARS = 8000;
const MAX_CONTEXT_BYTES = 8192;
const HUB_TIMEOUT_MS = 90_000;

function env(name: string): string | undefined {
  const deno = (globalThis as { Deno?: { env: { get(n: string): string | undefined } } }).Deno;
  if (deno) return deno.env.get(name);
  // Cadangan hanya untuk test lokal (bun/node); di Edge Function Deno ada.
  const proc = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process;
  return proc?.env?.[name];
}

function corsHeaders(req: Request): Record<string, string> {
  const origin = req.headers.get("origin");
  return {
    // Tanpa cookie: origin dipantulkan agar web + WebView APK sama-sama jalan,
    // otorisasi tetap JWT user + secret hub di server.
    "Access-Control-Allow-Origin": origin ?? "*",
    "Vary": "Origin",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers":
      "authorization, apikey, content-type, idempotency-key, x-client-info",
    "Access-Control-Max-Age": "86400",
  };
}

function jsonError(
  req: Request,
  status: number,
  code: string,
  message: string,
): Response {
  return new Response(
    JSON.stringify({ error: { code, message } }),
    {
      status,
      headers: { ...corsHeaders(req), "Content-Type": "application/json" },
    },
  );
}

// Allowlist kunci konteks agregat kaya fase 2a. Di luar daftar ini
// dibuang; kunci sensitif selalu dibuang di kedalaman mana pun.
const RICH_CONTEXT_KEYS = new Set([
  "tenantLabel", "totalKK", "totalWarga", "saldoKas", "totalTunggakan",
  "pemasukanBulanIni", "pengeluaranBulanIni", "pendingApproval",
  "agendaMendatang", "activeMonth", "kas", "iuran", "warga", "agenda",
  "saldo", "masukBulanIni", "keluarBulanIni", "masukTahunIni",
  "keluarTahunIni", "tren12Bulan", "bulan", "masuk", "keluar",
  "pemasukanPerKategori", "pengeluaranPerKategori", "kategori", "nominal",
  "transaksiTerbesarBulanIni", "judul", "jenis", "pendingJumlah",
  "pendingTotal", "kkLunas", "kkSebagian", "kkBelumBayar",
  "tunggakanPerKategori", "tunggakanKelompokUmur", "kelompok",
  "jumlahKK", "persenTertagih", "perStatusTinggal", "status",
  "perKlasifikasi", "klasifikasi", "jumlahJanda", "jumlahLansia",
  "agendaTerdekat", "tanggal", "jam", "lokasi", "rondaBulanIni",
]);

function sanitizeRichValue(value: unknown, depth: number): unknown {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "boolean") return value;
  if (typeof value === "string") return value.slice(0, 80);
  if (depth >= 3) return undefined;
  if (Array.isArray(value)) {
    const out: unknown[] = [];
    for (const item of value.slice(0, 12)) {
      const clean = sanitizeRichValue(item, depth + 1);
      if (clean !== undefined) out.push(clean);
    }
    return out;
  }
  if (value && typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const [key, v] of Object.entries(value as Record<string, unknown>)) {
      if (SENSITIVE_KEY.test(key) || !RICH_CONTEXT_KEYS.has(key)) continue;
      const clean = sanitizeRichValue(v, depth + 1);
      if (clean !== undefined) out[key] = clean;
    }
    return out;
  }
  return undefined;
}

// Fase 2b allowlist record per KK: hanya field pseudonim ini yang
// diteruskan. Nama/alamat/HP/NIK/no KK/tanggal lahir/anggota tidak
// ada di daftar, jadi selalu dibuang. Maks 20 record, string maks 80,
// konteks maks 8 KB (record ekor dipangkas sampai muat).
const RECORD_FIELDS = new Set([
  "kk_ref", "nominal_tunggakan", "bulan_menunggak",
  "kategori_belum_lunas", "klasifikasi", "bulan_bayar_terakhir",
]);

export function sanitizeRecordsContext(
  input: unknown,
): { kind: string; data: Record<string, unknown>[] } {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    return { kind: "none", data: [] };
  }
  const raw = input as Record<string, unknown>;
  if (raw.kind !== "selected_records" || !Array.isArray(raw.data)) {
    return { kind: "none", data: [] };
  }
  const records: Record<string, unknown>[] = [];
  for (const item of raw.data.slice(0, 20)) {
    if (!item || typeof item !== "object" || Array.isArray(item)) continue;
    const src = item as Record<string, unknown>;
    const ref = typeof src.kk_ref === "string" ? src.kk_ref.trim() : "";
    if (!/^KK-\d{1,3}$/.test(ref)) continue;
    const out: Record<string, unknown> = { kk_ref: ref };
    for (const [key, value] of Object.entries(src)) {
      if (key === "kk_ref" || SENSITIVE_KEY.test(key) || !RECORD_FIELDS.has(key)) continue;
      if (key === "nominal_tunggakan" || key === "bulan_menunggak") {
        if (typeof value === "number" && Number.isFinite(value) && value >= 0) {
          out[key] = Math.round(value);
        }
      } else if (key === "kategori_belum_lunas") {
        if (Array.isArray(value)) {
          out[key] = value
            .filter((v): v is string => typeof v === "string")
            .slice(0, 12)
            .map((v) => v.slice(0, 80));
        }
      } else if (typeof value === "string") {
        out[key] = value.slice(0, 80);
      }
    }
    records.push(out);
  }
  while (
    records.length > 0 &&
    new TextEncoder().encode(JSON.stringify(records)).length > MAX_CONTEXT_BYTES
  ) {
    records.pop();
  }
  if (records.length === 0) return { kind: "none", data: [] };
  return { kind: "selected_records", data: records };
}

export function sanitizeContext(
  input: unknown,
  level: "basic" | "rich" | "records" = "basic",
): { kind: string; data: unknown } {
  if (level === "records") return sanitizeRecordsContext(input);
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    return { kind: "none", data: {} };
  }
  const raw = input as Record<string, unknown>;
  const source =
    raw.kind === "aggregate" && raw.data && typeof raw.data === "object" && !Array.isArray(raw.data)
      ? (raw.data as Record<string, unknown>)
      : raw.kind === undefined
        ? raw
        : null;
  if (!source) return { kind: "none", data: {} };

  const clean: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(source)) {
    if (SENSITIVE_KEY.test(key)) continue;
    if (level === "rich") {
      if (!RICH_CONTEXT_KEYS.has(key)) continue;
      const v = sanitizeRichValue(value, 0);
      if (v !== undefined) clean[key] = v;
    } else {
      if (typeof value === "number" && Number.isFinite(value)) clean[key] = value;
      else if (typeof value === "boolean") clean[key] = value;
      else if (typeof value === "string" && value.length <= 80) clean[key] = value;
    }
  }
  if (Object.keys(clean).length === 0) return { kind: "none", data: {} };
  // Konteks >8KB ditolak jujur jadi none, bukan dipotong diam-diam
  // di tengah struktur.
  if (new TextEncoder().encode(JSON.stringify(clean)).length > MAX_CONTEXT_BYTES) {
    return { kind: "none", data: {} };
  }
  return { kind: "aggregate", data: clean };
}

export function sanitizeMessages(input: unknown): { role: string; content: string }[] | null {
  if (!Array.isArray(input) || input.length === 0) return null;
  const out: { role: string; content: string }[] = [];
  for (const item of input.slice(-MAX_MESSAGES)) {
    if (!item || typeof item !== "object") return null;
    const { role, content } = item as { role?: unknown; content?: unknown };
    if (role !== "user" && role !== "assistant") return null;
    if (typeof content !== "string" || content.trim().length === 0) return null;
    out.push({ role, content: content.slice(0, MAX_MESSAGE_CHARS) });
  }
  return out.length ? out : null;
}

function toHex(buf: ArrayBuffer): string {
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

export async function signHubRequest(
  secret: string,
  timestamp: string,
  nonce: string,
  body: string,
): Promise<string> {
  const bodyHash = toHex(
    await crypto.subtle.digest("SHA-256", new TextEncoder().encode(body)),
  );
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = await crypto.subtle.sign(
    "HMAC",
    key,
    new TextEncoder().encode(`${timestamp}.${nonce}.${bodyHash}`),
  );
  return toHex(sig);
}

interface Profile {
  id: string;
  role: string;
  is_active: boolean;
  display_name: string | null;
}

async function verifyUser(
  req: Request,
): Promise<{ profile: Profile } | { error: Response }> {
  const auth = req.headers.get("authorization") ?? "";
  const token = auth.toLowerCase().startsWith("bearer ") ? auth.slice(7).trim() : "";
  if (!token) {
    return { error: jsonError(req, 401, "UNAUTHENTICATED", "Login WargaKITA diperlukan.") };
  }
  const supabaseUrl = env("SUPABASE_URL");
  const anonKey = env("SUPABASE_ANON_KEY");
  if (!supabaseUrl || !anonKey) {
    return { error: jsonError(req, 502, "ADAPTER_NOT_CONFIGURED", "Adapter belum terkonfigurasi.") };
  }
  const headers = { apikey: anonKey, Authorization: `Bearer ${token}` };

  const userRes = await fetch(`${supabaseUrl}/auth/v1/user`, { headers });
  if (!userRes.ok) {
    return { error: jsonError(req, 401, "UNAUTHENTICATED", "Sesi tidak valid, silakan login lagi.") };
  }
  const user = (await userRes.json()) as { id?: string };
  if (!user.id) {
    return { error: jsonError(req, 401, "UNAUTHENTICATED", "Sesi tidak valid, silakan login lagi.") };
  }

  // Role diambil dari tabel profiles tenant ini (id, role, is_active,
  // display_name), bukan dari klaim klien/metadata.
  const profRes = await fetch(
    `${supabaseUrl}/rest/v1/profiles?id=eq.${encodeURIComponent(user.id)}&select=id,role,is_active,display_name`,
    { headers },
  );
  if (!profRes.ok) {
    return { error: jsonError(req, 502, "PROFILE_LOOKUP_FAILED", "Profil tidak bisa dibaca, coba lagi.") };
  }
  const rows = (await profRes.json()) as Profile[];
  const profile = rows[0];
  if (!profile || profile.is_active !== true || !KNOWN_ROLES.has(profile.role)) {
    return { error: jsonError(req, 403, "FORBIDDEN", "Akun belum aktif di RT ini.") };
  }
  return { profile };
}

export function parseAdapterSurface(input: unknown): "chat" | "research" | null {
  if (input === undefined || input === null || input === "" || input === "chat") return "chat";
  if (input === "research") return "research";
  return null;
}

// Query riset: field query eksplisit, atau pesan user terakhir.
export function researchQueryFromPayload(
  payload: Record<string, unknown>,
): string | null {
  if (typeof payload.query === "string" && payload.query.trim()) {
    return payload.query.trim().slice(0, MAX_MESSAGE_CHARS);
  }
  const messages = sanitizeMessages(payload.messages);
  if (!messages) return null;
  for (let i = messages.length - 1; i >= 0; i -= 1) {
    if (messages[i].role === "user" && messages[i].content.trim()) {
      return messages[i].content.trim().slice(0, MAX_MESSAGE_CHARS);
    }
  }
  return null;
}

interface HubBodyInput {
  appId: string;
  tenantId: string;
  profile: Profile;
  sessionId: string;
  surface: "chat" | "research";
  skill: string;
  messages: { role: string; content: string }[];
  query: string | null;
  context: unknown;
  contextLevel?: "basic" | "rich" | "records";
}

// Body hub persis kontrak docs/hub-contract.md master. Research TANPA
// konteks aplikasi dan tanpa riwayat: hanya query, karena query dikirim
// master ke penyedia pencarian.
export function buildHubBody(input: HubBodyInput): Record<string, unknown> {
  const base = {
    app_id: input.appId,
    tenant_id: input.tenantId,
    user: {
      id: input.profile.id,
      role: input.profile.role,
      display_name: input.profile.display_name ?? "",
    },
    session_id: input.sessionId,
    locale: "id-ID",
  };
  if (input.surface === "research") {
    return {
      ...base,
      surface: "research",
      skill: "riset-web",
      query: input.query ?? "",
    };
  }
  return {
    ...base,
    surface: "chat",
    skill: input.skill,
    route: { tier: "auto" },
    messages: input.messages,
    context: sanitizeContext(input.context, input.contextLevel ?? "basic"),
    tools: [],
  };
}

export async function handle(req: Request): Promise<Response> {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: corsHeaders(req) });
  }
  if (req.method !== "POST") {
    return jsonError(req, 405, "METHOD_NOT_ALLOWED", "Hanya POST.");
  }

  const tenantId = env("NAWAK_HUB_TENANT_ID");
  const keyId = env("NAWAK_HUB_KEY_ID");
  const secret = env("NAWAK_HUB_SECRET");
  if (!tenantId || !keyId || !secret) {
    return jsonError(req, 502, "ADAPTER_NOT_CONFIGURED", "Adapter hub belum terkonfigurasi.");
  }
  const hubUrl = (env("NAWAK_HUB_URL") ?? "https://nawakai.onrender.com/hub/v1").replace(/\/$/, "");
  const appId = env("NAWAK_HUB_APP_ID") ?? "wargakita";

  const verified = await verifyUser(req);
  if ("error" in verified) return verified.error;
  const { profile } = verified;

  let payload: Record<string, unknown>;
  try {
    payload = (await req.json()) as Record<string, unknown>;
  } catch {
    return jsonError(req, 422, "VALIDATION_ERROR", "Body harus JSON.");
  }

  const surface = parseAdapterSurface(payload.surface);
  if (!surface) {
    return jsonError(req, 422, "VALIDATION_ERROR", "surface hanya chat atau research.");
  }
  // Gerbang role research sebelum apa pun diteruskan ke hub: warga ditolak
  // di sini dan kuota riset tidak tersentuh.
  if (surface === "research" && !canUseResearch(profile.role)) {
    return jsonError(
      req,
      403,
      "RESEARCH_FORBIDDEN",
      "Riset web khusus pengurus RT. Silakan minta pengurus yang mencarikan, atau pakai chat pintar dan fitur lokal seperti biasa.",
    );
  }
  const contextLevel = parseContextLevel(payload.context_level);
  if (surface === "chat" && contextLevel === "rich" && !canUseRichContext(profile.role)) {
    return jsonError(
      req,
      403,
      "CONTEXT_FORBIDDEN",
      "Laporan naratif keuangan dan tunggakan khusus pengurus RT. Chat pintar biasa dan fitur lokal tetap bisa dipakai.",
    );
  }
  // Gerbang role record per KK sebelum hub: warga ditolak di sini,
  // kuota (charge 3) tidak tersentuh.
  if (surface === "chat" && contextLevel === "records" && !canUseRecordsContext(profile.role)) {
    return jsonError(
      req,
      403,
      "CONTEXT_FORBIDDEN",
      "Data tunggakan per KK khusus pengurus RT. Chat pintar biasa dan fitur lokal tetap bisa dipakai.",
    );
  }
  // Record kosong/tidak valid ditolak jujur sebelum hub agar tidak
  // ter-charge sebagai chat biasa dengan konteks none.
  if (
    surface === "chat" && contextLevel === "records" &&
    sanitizeRecordsContext(payload.context).kind === "none"
  ) {
    return jsonError(
      req,
      422,
      "VALIDATION_ERROR",
      "Konteks record per KK kosong atau tidak valid.",
    );
  }
  const query = surface === "research" ? researchQueryFromPayload(payload) : null;
  if (surface === "research" && !query) {
    return jsonError(req, 422, "VALIDATION_ERROR", "query riset wajib berisi teks pertanyaan.");
  }
  const messages = surface === "chat" ? sanitizeMessages(payload.messages) : [];
  if (surface === "chat" && !messages) {
    return jsonError(req, 422, "VALIDATION_ERROR", "messages wajib berisi percakapan teks.");
  }
  const skill =
    typeof payload.skill === "string" && ALLOWED_SKILLS.has(payload.skill)
      ? payload.skill
      : "chat-umum";
  const sessionId =
    typeof payload.session_id === "string" && payload.session_id.length <= 128
      ? payload.session_id
      : crypto.randomUUID();

  const hubBody = JSON.stringify(buildHubBody({
    appId,
    tenantId,
    profile,
    sessionId,
    surface,
    skill,
    messages: messages ?? [],
    query,
    context: payload.context,
    contextLevel,
  }));

  const timestamp = String(Math.floor(Date.now() / 1000));
  const nonce = crypto.randomUUID();
  const signature = await signHubRequest(secret, timestamp, nonce, hubBody);
  const idempotencyKey =
    req.headers.get("idempotency-key") ??
    (typeof payload.idempotency_key === "string" ? payload.idempotency_key : null) ??
    crypto.randomUUID();

  let hubRes: Response;
  try {
    hubRes = await fetch(`${hubUrl}/${surface === "research" ? "research" : "chat/stream"}`, {
      method: "POST",
      headers: {
        Authorization: `Bearer nhk_${keyId}`,
        "Content-Type": "application/json",
        "X-Nawak-Timestamp": timestamp,
        "X-Nawak-Nonce": nonce,
        "X-Nawak-Signature": signature,
        "Idempotency-Key": idempotencyKey,
      },
      body: hubBody,
      signal: AbortSignal.timeout(HUB_TIMEOUT_MS),
    });
  } catch {
    return jsonError(
      req,
      502,
      "HUB_UNREACHABLE",
      "NawakAi master sedang tidak terjangkau, coba lagi sebentar.",
    );
  }

  // SSE diteruskan apa adanya; error hub (termasuk kuota 429) diteruskan
  // jujur dengan status aslinya. Header internal hub tidak diteruskan.
  const headers = {
    ...corsHeaders(req),
    "Content-Type": hubRes.headers.get("content-type") ?? "application/json",
    "Cache-Control": "no-store",
  };
  return new Response(hubRes.body, { status: hubRes.status, headers });
}

const deno = (globalThis as {
  Deno?: { serve: (h: (req: Request) => Promise<Response>) => void };
}).Deno;
if (deno && (import.meta as { main?: boolean }).main !== false) {
  deno.serve(handle);
}
