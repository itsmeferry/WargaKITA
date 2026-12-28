// Adapter WargaKITA -> NawakAi Hub (/hub/v1), fase 1 chat + 1b research
// + 2a laporan naratif + 2b record tunggakan per KK pseudonim
// + 3a usulan agenda create_event berapproval
// + 3b ekstraksi foto nota menjadi usulan record_cash_tx berapproval
// + 4 sapaan suara greetings dinamis Nadia/Arga/Sena.
//
// Fungsi ini TIDAK menggantikan Edge Function lama `nawak-ai` untuk
// lampiran umum. Tugasnya hanya: verifikasi user Supabase tenant ini,
// pegang secret hub di server, sanitasi konteks/dokumen, tanda tangan
// HMAC, lalu teruskan chat/stream, riset web bersitasi, dan ekstraksi
// nota ke NawakAi master. Master hanya mengusulkan; eksekusi kas tetap
// RPC WargaKITA setelah preview disetujui user.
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

// Fase 3a: usulan aksi agenda hanya untuk role yang memang boleh
// mengelola kalender. Sekretaris/bendahara/warga tidak dibuka pada
// fase ini walaupun custom permission klien berubah; eksekusi akhir
// tetap RPC WargaKITA dengan permission server-side.
export const ACTION_ROLES = new Set([
  "developer_admin",
  "pak_rt",
  "wakil_rt",
]);
export function canUseActions(role: string): boolean {
  return ACTION_ROLES.has(role);
}

export function parseAllowedActions(
  input: unknown,
): { actions: string[]; invalid: boolean } {
  if (input === undefined || input === null) return { actions: [], invalid: false };
  if (!Array.isArray(input)) return { actions: [], invalid: true };
  const values = input.filter((v): v is string => typeof v === "string");
  const invalid = values.length !== input.length ||
    values.some((v) => v !== "create_event");
  return {
    actions: values.includes("create_event") ? ["create_event"] : [],
    invalid,
  };
}

// Fase 3b: ekstraksi foto nota khusus role yang boleh mencatat kas.
// Wakil RT boleh approve kas, tetapi tidak membuka ekstraksi nota pada
// fase ini; sekretaris/warga juga ditolak sebelum hub agar charge 3
// tidak tersentuh. Eksekusi akhir tetap RPC dengan canCash server-side.
export const DOCUMENT_ROLES = new Set([
  "developer_admin",
  "pak_rt",
  "bendahara_rt",
]);
export function canUseDocuments(role: string): boolean {
  return DOCUMENT_ROLES.has(role);
}

// Fase 4: sapaan suara untuk semua akun aktif tenant (termasuk warga).
// Ini greeting terstruktur saja, bukan TTS teks bebas: voice, periode,
// konteks, nama, dan label tenant divalidasi ketat di adapter lalu
// master menyusun teksnya. Charge master: cache hit 0, generate 1.
export const TTS_VOICES = new Set(["nadia", "arga", "sena"]);
export const TTS_PERIODS = new Set(["pagi", "siang", "sore", "malam"]);
export const TTS_CONTEXTS = new Set(["umum", "agenda", "kas", "warga"]);
export const MAX_TTS_AUDIO_BYTES = 2 * 1024 * 1024;

export interface TtsGreeting {
  period?: string;
  display_name?: string;
  tenant_label?: string;
  context: string;
}
export interface TtsRequest {
  voice: string;
  greeting: TtsGreeting;
}

function cleanTtsLabel(input: unknown, max: number): string | undefined | null {
  if (input === undefined || input === null || input === "") return undefined;
  if (typeof input !== "string") return null;
  const value = input.replace(/\s+/g, " ").trim();
  if (!value) return undefined;
  if (value.length > max) return null;
  if (!/^[\p{L}\p{N}][\p{L}\p{N} .'-]*$/u.test(value)) return null;
  if (/\d{5,}/.test(value)) return null;
  return value;
}

export function parseTtsRequest(
  payload: Record<string, unknown>,
): TtsRequest | null {
  // Field teks bebas sengaja ditolak, sama seperti kontrak master.
  if ("text" in payload) return null;
  const voice = typeof payload.voice === "string" ? payload.voice.trim().toLowerCase() : "";
  if (!TTS_VOICES.has(voice)) return null;
  const raw = payload.greeting;
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const greeting = raw as Record<string, unknown>;
  if ("text" in greeting) return null;
  const period = greeting.period === undefined || greeting.period === null || greeting.period === ""
    ? undefined
    : typeof greeting.period === "string"
      ? greeting.period.trim().toLowerCase()
      : null;
  if (period === null || (period !== undefined && !TTS_PERIODS.has(period))) return null;
  const context = greeting.context === undefined || greeting.context === null || greeting.context === ""
    ? "umum"
    : typeof greeting.context === "string"
      ? greeting.context.trim().toLowerCase()
      : "";
  if (!TTS_CONTEXTS.has(context)) return null;
  const displayName = cleanTtsLabel(greeting.display_name, 40);
  const tenantLabel = cleanTtsLabel(greeting.tenant_label, 30);
  if (displayName === null || tenantLabel === null) return null;
  return {
    voice,
    greeting: {
      ...(period ? { period } : {}),
      ...(displayName ? { display_name: displayName } : {}),
      ...(tenantLabel ? { tenant_label: tenantLabel } : {}),
      context,
    },
  };
}

// Header audio yang boleh diteruskan ke klien. Nilai divalidasi agar
// upstream rusak tidak menyuntikkan header/teks aneh ke subtitle.
export function sanitizeTtsHeaders(
  headers: Headers,
  expectedVoice: string,
): Record<string, string> | null {
  const voice = (headers.get("x-nawak-voice") ?? "").trim().toLowerCase();
  const period = (headers.get("x-nawak-period") ?? "").trim().toLowerCase();
  const cache = (headers.get("x-nawak-cache") ?? "").trim().toLowerCase();
  const charged = (headers.get("x-nawak-charged") ?? "").trim();
  const style = (headers.get("x-nawak-style") ?? "").trim().toLowerCase();
  const textHash = (headers.get("x-nawak-text-hash") ?? "").trim().toLowerCase();
  const encodedText = headers.get("x-nawak-greeting-text") ?? "";
  let greetingText = "";
  try {
    greetingText = decodeURIComponent(encodedText).replace(/\s+/g, " ").trim();
  } catch {
    return null;
  }
  if (
    voice !== expectedVoice || !TTS_VOICES.has(voice) ||
    !TTS_PERIODS.has(period) ||
    !["memory", "supabase", "generated"].includes(cache) ||
    !["0", "1"].includes(charged) ||
    !/^[a-z0-9_-]{1,40}$/.test(style) ||
    !/^[a-f0-9]{16,64}$/.test(textHash) ||
    !greetingText || greetingText.length > 240 ||
    /[\u0000-\u001f\u007f<>]/.test(greetingText)
  ) {
    return null;
  }
  const out: Record<string, string> = {
    "X-Nawak-Voice": voice,
    "X-Nawak-Period": period,
    "X-Nawak-Cache": cache,
    "X-Nawak-Charged": charged,
    "X-Nawak-Style": style,
    "X-Nawak-Text-Hash": textHash,
    "X-Nawak-Greeting-Text": encodeURIComponent(greetingText),
  };
  for (const name of [
    "x-nawak-quota-app-remaining",
    "x-nawak-quota-tenant-remaining",
    "x-nawak-quota-user-remaining",
    "x-nawak-quota-app-day-remaining",
    "x-nawak-quota-tenant-day-remaining",
    "x-nawak-quota-user-day-remaining",
  ]) {
    const value = (headers.get(name) ?? "").trim();
    if (/^\d{1,6}$/.test(value)) {
      out[name.replace(/(^|-)([a-z])/g, (_m, dash, ch) => `${dash}${ch.toUpperCase()}`)] = value;
    }
  }
  return out;
}

export const MAX_DOCUMENT_BYTES = 4 * 1024 * 1024;
export const DOCUMENT_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);

export interface ReceiptDocument {
  kind: "receipt";
  mime_type: string;
  data_base64: string;
  file_name: string;
}

export type ReceiptDocumentValidation =
  | {
    ok: true;
    document: ReceiptDocument;
    byte_length: number;
    width: number;
    height: number;
  }
  | { ok: false; error: string };

const BASE64_ALPHABET =
  "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
const BASE64_VALUES = new Map(
  [...BASE64_ALPHABET].map((char, index) => [char, index]),
);

// Base64 kanonis: tanpa whitespace/data-URL, panjang kelipatan 4,
// padding hanya di ekor, dan bit sisa pada karakter terakhir nol.
// Ukuran hasil dibatasi sebelum buffer dialokasikan.
export function decodeCanonicalBase64(
  input: unknown,
  maxBytes: number = MAX_DOCUMENT_BYTES,
): Uint8Array | null {
  if (typeof input !== "string" || input.length === 0 || input.length % 4 !== 0) {
    return null;
  }
  const padding = input.endsWith("==") ? 2 : input.endsWith("=") ? 1 : 0;
  const dataLength = input.length - padding;
  if (dataLength <= 0) return null;
  const byteLength = (input.length / 4) * 3 - padding;
  if (byteLength <= 0 || byteLength > maxBytes) return null;

  const values = new Uint8Array(input.length);
  for (let i = 0; i < input.length; i += 1) {
    const char = input[i];
    if (i >= dataLength) {
      if (char !== "=") return null;
      values[i] = 0;
      continue;
    }
    const value = BASE64_VALUES.get(char);
    if (value === undefined) return null;
    values[i] = value;
  }
  // Tolak encoding non-kanonis seperti AB== yang bit sisanya bukan nol.
  if (padding === 2 && (values[dataLength - 1] & 0x0f) !== 0) return null;
  if (padding === 1 && (values[dataLength - 1] & 0x03) !== 0) return null;

  const bytes = new Uint8Array(byteLength);
  let out = 0;
  for (let i = 0; i < input.length; i += 4) {
    const triple = (values[i] << 18) | (values[i + 1] << 12) |
      (values[i + 2] << 6) | values[i + 3];
    if (out < byteLength) bytes[out++] = (triple >> 16) & 0xff;
    if (out < byteLength) bytes[out++] = (triple >> 8) & 0xff;
    if (out < byteLength) bytes[out++] = triple & 0xff;
  }
  return bytes;
}

function readU16BE(bytes: Uint8Array, offset: number): number {
  return (bytes[offset] << 8) | bytes[offset + 1];
}
function readU32BE(bytes: Uint8Array, offset: number): number {
  return ((bytes[offset] << 24) | (bytes[offset + 1] << 16) |
    (bytes[offset + 2] << 8) | bytes[offset + 3]) >>> 0;
}
function readU32LE(bytes: Uint8Array, offset: number): number {
  return (bytes[offset] | (bytes[offset + 1] << 8) |
    (bytes[offset + 2] << 16) | (bytes[offset + 3] << 24)) >>> 0;
}
function asciiAt(bytes: Uint8Array, offset: number, length: number): string {
  return String.fromCharCode(...bytes.subarray(offset, offset + length));
}

export interface ImageDimensions {
  width: number;
  height: number;
  animated: boolean;
}

function parsePngDimensions(bytes: Uint8Array): ImageDimensions | null {
  const signature = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  if (bytes.length < 33 || signature.some((b, i) => bytes[i] !== b)) return null;
  // Chunk pertama wajib IHDR 13 byte; dimensi ada di awal datanya.
  if (readU32BE(bytes, 8) !== 13 || asciiAt(bytes, 12, 4) !== "IHDR") return null;
  return {
    width: readU32BE(bytes, 16),
    height: readU32BE(bytes, 20),
    animated: false,
  };
}

function parseJpegDimensions(bytes: Uint8Array): ImageDimensions | null {
  if (bytes.length < 4 || bytes[0] !== 0xff || bytes[1] !== 0xd8) return null;
  let offset = 2;
  while (offset < bytes.length) {
    // Marker JPEG diawali 0xff; byte pengisi 0xff boleh berulang.
    if (bytes[offset] !== 0xff) return null;
    while (offset < bytes.length && bytes[offset] === 0xff) offset += 1;
    if (offset >= bytes.length) return null;
    const marker = bytes[offset];
    offset += 1;
    if (marker === 0xd9 || marker === 0xda) return null; // EOI/SOS sebelum SOF
    if (marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) continue;
    if (offset + 2 > bytes.length) return null;
    const segmentLength = readU16BE(bytes, offset);
    if (segmentLength < 2 || offset + segmentLength > bytes.length) return null;
    const isSof = marker >= 0xc0 && marker <= 0xcf &&
      marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc;
    if (isSof) {
      if (segmentLength < 7) return null;
      return {
        height: readU16BE(bytes, offset + 3),
        width: readU16BE(bytes, offset + 5),
        animated: false,
      };
    }
    offset += segmentLength;
  }
  return null;
}

function parseWebpDimensions(bytes: Uint8Array): ImageDimensions | null {
  if (
    bytes.length < 21 || asciiAt(bytes, 0, 4) !== "RIFF" ||
    asciiAt(bytes, 8, 4) !== "WEBP"
  ) {
    return null;
  }
  const riffEnd = 8 + readU32LE(bytes, 4);
  if (riffEnd < 20 || riffEnd > bytes.length) return null;

  let dimensions: ImageDimensions | null = null;
  let animated = false;
  let offset = 12;
  while (offset + 8 <= riffEnd) {
    const chunkType = asciiAt(bytes, offset, 4);
    const chunkSize = readU32LE(bytes, offset + 4);
    const dataOffset = offset + 8;
    const chunkEnd = dataOffset + chunkSize;
    if (chunkEnd > riffEnd) return null;

    if (chunkType === "ANIM" || chunkType === "ANMF") animated = true;
    if (chunkType === "VP8X") {
      if (chunkSize < 10) return null;
      if ((bytes[dataOffset] & 0x02) !== 0) animated = true;
      dimensions = {
        width: 1 + bytes[dataOffset + 4] +
          (bytes[dataOffset + 5] << 8) + (bytes[dataOffset + 6] << 16),
        height: 1 + bytes[dataOffset + 7] +
          (bytes[dataOffset + 8] << 8) + (bytes[dataOffset + 9] << 16),
        animated,
      };
    } else if (chunkType === "VP8 " && !dimensions) {
      // Lossy: frame tag 3 byte, magic 9d 01 2a, lalu dimensi 14-bit.
      if (
        chunkSize < 10 || bytes[dataOffset + 3] !== 0x9d ||
        bytes[dataOffset + 4] !== 0x01 || bytes[dataOffset + 5] !== 0x2a
      ) {
        return null;
      }
      // Dimensi VP8 little-endian, masing-masing 14-bit.
      dimensions = {
        width: (bytes[dataOffset + 6] |
          (bytes[dataOffset + 7] << 8)) & 0x3fff,
        height: (bytes[dataOffset + 8] |
          (bytes[dataOffset + 9] << 8)) & 0x3fff,
        animated,
      };
    } else if (chunkType === "VP8L" && !dimensions) {
      if (chunkSize < 5 || bytes[dataOffset] !== 0x2f) return null;
      const bits = readU32LE(bytes, dataOffset + 1);
      dimensions = {
        width: (bits & 0x3fff) + 1,
        height: ((bits >> 14) & 0x3fff) + 1,
        animated,
      };
    }
    offset = chunkEnd + (chunkSize % 2);
  }
  if (!dimensions) return null;
  return { ...dimensions, animated };
}

// Magic bytes harus cocok dengan mime_type yang diklaim; ekstensi dan
// klaim klien tidak dipercaya. WebP animasi ditolak karena nota harus
// satu gambar diam yang bisa diaudit sebagai bukti.
export function parseImageDimensions(
  bytes: Uint8Array,
  mimeType: string,
): ImageDimensions | null {
  if (mimeType === "image/png") return parsePngDimensions(bytes);
  if (mimeType === "image/jpeg") return parseJpegDimensions(bytes);
  if (mimeType === "image/webp") return parseWebpDimensions(bytes);
  return null;
}

export function sanitizeReceiptFileName(
  input: unknown,
  mimeType: string,
): string {
  const extension = mimeType === "image/png"
    ? "png"
    : mimeType === "image/webp"
      ? "webp"
      : "jpg";
  const raw = typeof input === "string" ? input : "";
  const baseName = raw.split(/[\\/]/).pop() ?? "";
  let clean = baseName
    .replace(/[\u0000-\u001f\u007f]/g, " ")
    .replace(/[^A-Za-z0-9._ -]+/g, "_")
    .replace(/\s+/g, " ")
    .replace(/_+/g, "_")
    .replace(/^[. _-]+|[. _-]+$/g, "")
    .trim();
  clean = clean.replace(/\.(jpe?g|png|webp)$/i, "").replace(/[. _-]+$/g, "");
  if (!clean) clean = "nota";
  const maxBaseLength = 120 - extension.length - 1;
  clean = clean.slice(0, maxBaseLength).replace(/[. _-]+$/g, "") || "nota";
  return `${clean}.${extension}`;
}

export function validateReceiptDocument(
  input: unknown,
): ReceiptDocumentValidation {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    return { ok: false, error: "document wajib berisi foto nota." };
  }
  const raw = input as Record<string, unknown>;
  if (raw.kind !== "receipt") {
    return { ok: false, error: "document.kind hanya boleh receipt." };
  }
  if (typeof raw.mime_type !== "string" || !DOCUMENT_MIME_TYPES.has(raw.mime_type)) {
    return {
      ok: false,
      error: "Foto nota hanya boleh JPEG, PNG, atau WebP.",
    };
  }
  const bytes = decodeCanonicalBase64(raw.data_base64);
  if (!bytes) {
    return {
      ok: false,
      error: "Foto nota harus base64 kanonis dan maks 4 MB setelah decode.",
    };
  }
  const dimensions = parseImageDimensions(bytes, raw.mime_type);
  if (!dimensions) {
    return {
      ok: false,
      error: "Isi foto tidak cocok dengan format JPEG/PNG/WebP yang diklaim.",
    };
  }
  if (dimensions.animated) {
    return { ok: false, error: "WebP animasi tidak boleh dipakai sebagai foto nota." };
  }
  const { width, height } = dimensions;
  if (
    width < 32 || height < 32 || width > 12000 || height > 12000 ||
    width * height > 50_000_000
  ) {
    return {
      ok: false,
      error: "Dimensi foto nota harus 32-12000 piksel per sisi dan maks 50 MP.",
    };
  }
  return {
    ok: true,
    document: {
      kind: "receipt",
      mime_type: raw.mime_type,
      data_base64: raw.data_base64 as string,
      file_name: sanitizeReceiptFileName(raw.file_name, raw.mime_type),
    },
    byte_length: bytes.length,
    width,
    height,
  };
}

function cleanDocumentText(value: string): string {
  return value
    .replace(/[\u0000-\u001f\u007f]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

interface CashActionParams {
  transaction_type: "income" | "expense";
  amount: number;
  transaction_date: string;
  category: string;
  description: string;
  confidence: number;
}

function sanitizeCashParams(
  input: unknown,
  nowMs: number,
): CashActionParams | null {
  if (!input || typeof input !== "object" || Array.isArray(input)) return null;
  const raw = input as Record<string, unknown>;
  const transactionType = raw.transaction_type;
  const amount = raw.amount;
  const transactionDate = typeof raw.transaction_date === "string"
    ? raw.transaction_date.trim()
    : "";
  const category = typeof raw.category === "string"
    ? cleanDocumentText(raw.category)
    : null;
  const description = typeof raw.description === "string"
    ? cleanDocumentText(raw.description)
    : null;
  const confidence = raw.confidence;
  if (
    (transactionType !== "income" && transactionType !== "expense") ||
    typeof amount !== "number" || !Number.isSafeInteger(amount) || amount <= 0 ||
    !validDateString(transactionDate) ||
    transactionDate < "2000-01-01" ||
    transactionDate > jakartaToday(nowMs + 86400000) ||
    category === null || category.length > 80 ||
    description === null || description.length > 300 ||
    typeof confidence !== "number" || !Number.isFinite(confidence) ||
    confidence < 0.35 || confidence > 1
  ) {
    return null;
  }
  return {
    transaction_type: transactionType,
    amount,
    transaction_date: transactionDate,
    category,
    description,
    confidence,
  };
}

// Hanya satu record_cash_tx valid yang boleh sampai klien. Tipe lain
// dan field ekstra dibuang; bila tidak ada usulan kas yang utuh,
// hasilnya null agar handle() menjawab 502, bukan meneruskan usulan
// rusak untuk dieksekusi.
export function sanitizeRecordCashActions(
  input: unknown,
  nowMs: number = Date.now(),
): Record<string, unknown>[] {
  if (!Array.isArray(input)) return [];
  for (const item of input) {
    if (!item || typeof item !== "object" || Array.isArray(item)) continue;
    const action = item as Record<string, unknown>;
    if (action.type !== "record_cash_tx") continue;
    const params = sanitizeCashParams(action.params, nowMs);
    const actionId = typeof action.action_id === "string"
      ? action.action_id.trim()
      : "";
    const summary = typeof action.summary === "string"
      ? cleanDocumentText(action.summary)
      : "";
    const expiresAt = typeof action.expires_at === "string"
      ? action.expires_at.trim()
      : "";
    const expiresMs = Date.parse(expiresAt);
    if (
      action.version !== 1 ||
      action.risk !== "medium" ||
      action.requires_approval !== true ||
      !UUID_RE.test(actionId) ||
      !params ||
      (action.summary !== undefined && typeof action.summary !== "string") ||
      summary.length > 240 ||
      !Number.isFinite(expiresMs) ||
      expiresMs <= nowMs ||
      expiresMs > nowMs + 20 * 60_000
    ) {
      continue;
    }
    return [{
      version: 1,
      action_id: actionId,
      type: "record_cash_tx",
      summary: summary ||
        `Catat ${params.transaction_type === "income" ? "pemasukan" : "pengeluaran"} nota Rp${params.amount}`,
      params,
      risk: "medium",
      requires_approval: true,
      expires_at: new Date(expiresMs).toISOString(),
    }];
  }
  return [];
}

// Sanitasi respons sukses master secara allowlist. Extraction harus
// readable, usage harus charge 3, dan field inti extraction (bila
// dikirim master) tidak boleh bertentangan dengan params usulan.
export function sanitizeDocumentExtractResponse(
  input: unknown,
  nowMs: number = Date.now(),
): Record<string, unknown> | null {
  if (!input || typeof input !== "object" || Array.isArray(input)) return null;
  const raw = input as Record<string, unknown>;
  const extractionRaw = raw.extraction;
  const usageRaw = raw.usage;
  if (
    !extractionRaw || typeof extractionRaw !== "object" ||
    Array.isArray(extractionRaw) ||
    !usageRaw || typeof usageRaw !== "object" || Array.isArray(usageRaw) ||
    (usageRaw as Record<string, unknown>).charged !== 3
  ) {
    return null;
  }
  const actions = sanitizeRecordCashActions(raw.proposed_actions, nowMs);
  if (actions.length !== 1) return null;
  const params = actions[0].params as CashActionParams;
  const source = extractionRaw as Record<string, unknown>;
  if (source.status !== "readable") return null;

  const extraction: Record<string, unknown> = { status: "readable" };
  const coreFields = [
    "transaction_type",
    "amount",
    "transaction_date",
    "category",
    "description",
    "confidence",
  ] as const;
  for (const field of coreFields) {
    if (!(field in source)) continue;
    const value = source[field];
    if (field === "category" || field === "description") {
      if (typeof value !== "string" || cleanDocumentText(value) !== params[field]) {
        return null;
      }
      extraction[field] = params[field];
    } else {
      if (value !== params[field]) return null;
      extraction[field] = params[field];
    }
  }
  // Info nota non-eksekusi yang aman untuk preview. Teks mentah OCR,
  // prompt, URL, dan field lain dari master tidak diteruskan.
  for (const [field, maxLength] of [
    ["merchant", 120],
    ["summary", 300],
    ["receipt_number", 80],
    ["payment_method", 40],
  ] as const) {
    if (!(field in source)) continue;
    if (typeof source[field] !== "string") return null;
    const value = cleanDocumentText(source[field] as string);
    if (value.length > maxLength) return null;
    extraction[field] = value;
  }
  if ("currency" in source) {
    if (source.currency !== "IDR") return null;
    extraction.currency = "IDR";
  }
  return {
    extraction,
    proposed_actions: actions,
    usage: { charged: 3 },
  };
}

// Error hub diteruskan statusnya, tetapi hanya code/message aman yang
// boleh sampai klien; field debug/secret/HTML dari upstream dibuang.
export function sanitizeHubErrorResponse(
  input: unknown,
  status: number,
): { error: { code: string; message: string } } {
  const fallback = {
    error: {
      code: "HUB_ERROR",
      message: "NawakAi master mengembalikan error, coba lagi sebentar.",
    },
  };
  if (!input || typeof input !== "object" || Array.isArray(input)) return fallback;
  const error = (input as Record<string, unknown>).error;
  if (!error || typeof error !== "object" || Array.isArray(error)) return fallback;
  const raw = error as Record<string, unknown>;
  const code = typeof raw.code === "string" ? raw.code.trim() : "";
  const message = typeof raw.message === "string"
    ? cleanDocumentText(raw.message)
    : "";
  if (!/^[A-Z][A-Z0-9_]{0,63}$/.test(code) || !message || message.length > 300) {
    return fallback;
  }
  // Status tetap milik hub; parameter ini menjaga pemanggil tidak
  // mengubah error upstream menjadi sukses secara tidak sengaja.
  if (status < 400 || status > 599) return fallback;
  return { error: { code, message } };
}

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;

function jakartaToday(nowMs: number): string {
  return new Date(nowMs + 7 * 3600_000).toISOString().slice(0, 10);
}

function validDateString(value: string): boolean {
  if (!DATE_RE.test(value)) return false;
  const d = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === value;
}

// Validasi ketat usulan dari master. Hanya satu create_event yang
// boleh sampai klien; tipe lain (approve massal, hapus warga, catat
// kas, dst), skema longgar, tanggal lampau/jauh, dan expiry tidak
// wajar dibuang. Field ekstra tidak diteruskan.
export function sanitizeProposedActions(
  input: unknown,
  nowMs: number = Date.now(),
): Record<string, unknown>[] {
  const list = Array.isArray(input)
    ? input
    : input && typeof input === "object"
      ? ((input as Record<string, unknown>).proposed_actions ??
        (input as Record<string, unknown>).actions ??
        ((input as Record<string, unknown>).action
          ? [(input as Record<string, unknown>).action]
          : []))
      : [];
  if (!Array.isArray(list)) return [];
  const out: Record<string, unknown>[] = [];
  for (const item of list) {
    if (out.length >= 1) break;
    if (!item || typeof item !== "object" || Array.isArray(item)) continue;
    const a = item as Record<string, unknown>;
    const params = a.params && typeof a.params === "object" && !Array.isArray(a.params)
      ? (a.params as Record<string, unknown>)
      : null;
    if (!params) continue;
    const actionId = typeof a.action_id === "string" ? a.action_id.trim() : "";
    const title = typeof params.title === "string" ? params.title.trim() : "";
    const eventDate = typeof params.event_date === "string" ? params.event_date.trim() : "";
    const eventTime = typeof params.event_time === "string" ? params.event_time.trim() : "";
    const location = typeof params.location === "string" ? params.location.trim() : "";
    const description = typeof params.description === "string"
      ? params.description.trim()
      : "";
    const summary = typeof a.summary === "string" ? a.summary.trim() : "";
    const expiresAt = typeof a.expires_at === "string" ? a.expires_at.trim() : "";
    const expiresMs = Date.parse(expiresAt);
    const today = jakartaToday(nowMs);
    const maxDate = jakartaToday(nowMs + 2 * 366 * 86400_000);
    if (
      a.version !== 1 ||
      a.type !== "create_event" ||
      a.risk !== "low" ||
      a.requires_approval !== true ||
      !UUID_RE.test(actionId) ||
      !title || title.length > 120 ||
      !validDateString(eventDate) || eventDate < today || eventDate > maxDate ||
      !TIME_RE.test(eventTime) ||
      location.length > 160 ||
      description.length > 500 ||
      summary.length > 240 ||
      !Number.isFinite(expiresMs) ||
      expiresMs <= nowMs ||
      expiresMs > nowMs + 20 * 60_000
    ) {
      continue;
    }
    out.push({
      version: 1,
      action_id: actionId,
      type: "create_event",
      summary: summary || `Agenda ${title}`,
      params: {
        title,
        event_date: eventDate,
        event_time: eventTime,
        location,
        description,
      },
      risk: "low",
      requires_approval: true,
      expires_at: new Date(expiresMs).toISOString(),
    });
  }
  return out;
}

function sanitizeProposedActionsPayload(
  data: unknown,
  allowActions: boolean,
): unknown {
  const clean = allowActions ? sanitizeProposedActions(data) : [];
  if (Array.isArray(data)) return clean;
  if (data && typeof data === "object") {
    const raw = data as Record<string, unknown>;
    if (Array.isArray(raw.proposed_actions)) {
      return { ...raw, proposed_actions: clean };
    }
    if (Array.isArray(raw.actions)) return { ...raw, actions: clean };
    if (raw.action && typeof raw.action === "object") {
      return { ...raw, action: clean[0] ?? null, proposed_actions: clean };
    }
  }
  return { proposed_actions: clean };
}

// Saring event SSE proposed_actions tanpa menahan token lain.
// Blok SSE lain diteruskan apa adanya; blok usulan yang rusak atau
// berisi tipe terlarang menjadi daftar kosong.
export function createProposedActionsSseSanitizer(
  allowActions: boolean,
): TransformStream<Uint8Array, Uint8Array> {
  const decoder = new TextDecoder();
  const encoder = new TextEncoder();
  let buffer = "";
  const cleanBlock = (block: string): string => {
    const lines = block.split(/\r?\n/);
    const eventLine = lines.find((l) => l.startsWith("event:"));
    const event = eventLine ? eventLine.slice(6).trim().toLowerCase() : "";
    if (event !== "proposed_actions" && event !== "done") return block;
    const raw = lines
      .filter((l) => l.startsWith("data:"))
      .map((l) => l.slice(5).replace(/^ /, ""))
      .join("\n");
    let data: unknown = null;
    try { data = raw ? JSON.parse(raw) : null; } catch { data = null; }
    if (event === "done") {
      if (!data || typeof data !== "object" || Array.isArray(data)) return block;
      const raw = data as Record<string, unknown>;
      if (!("proposed_actions" in raw) && !("actions" in raw) && !("action" in raw)) {
        return block;
      }
      const cleanDone = sanitizeProposedActionsPayload(data, allowActions);
      return `event: done\ndata: ${JSON.stringify(cleanDone)}`;
    }
    const clean = sanitizeProposedActionsPayload(data, allowActions);
    return `event: proposed_actions\ndata: ${JSON.stringify(clean)}`;
  };
  return new TransformStream<Uint8Array, Uint8Array>({
    transform(chunk, controller) {
      buffer += decoder.decode(chunk, { stream: true });
      const blocks = buffer.split(/\r?\n\r?\n/);
      buffer = blocks.pop() ?? "";
      for (const block of blocks) {
        if (block) controller.enqueue(encoder.encode(`${cleanBlock(block)}\n\n`));
      }
    },
    flush(controller) {
      buffer += decoder.decode();
      if (buffer.trim()) controller.enqueue(encoder.encode(`${cleanBlock(buffer)}\n\n`));
    },
  });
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
// Base64 foto 4 MB menjadi sekitar 5,6 MB JSON; batas 6 MiB memberi
// ruang overhead tanpa membiarkan body raksasa masuk memori adapter.
const MAX_REQUEST_BYTES = 6 * 1024 * 1024;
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

export function parseAdapterSurface(
  input: unknown,
): "chat" | "research" | "documents" | "tts" | null {
  if (input === undefined || input === null || input === "" || input === "chat") return "chat";
  if (input === "research") return "research";
  if (input === "documents") return "documents";
  if (input === "tts") return "tts";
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
  surface: "chat" | "research" | "documents" | "tts";
  skill: string;
  messages: { role: string; content: string }[];
  query: string | null;
  context: unknown;
  contextLevel?: "basic" | "rich" | "records";
  allowedActions?: string[];
  document?: ReceiptDocument;
  tts?: TtsRequest;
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
  if (input.surface === "tts") {
    // Kontrak master fase 4 persis: greeting terstruktur saja, tanpa
    // session/locale/skill/messages/context dan tanpa teks bebas.
    // Nama sapaan dikirim eksplisit dari greeting, bukan display_name
    // profil yang bisa memuat gelar/simbol di luar aturan master.
    return {
      app_id: input.appId,
      tenant_id: input.tenantId,
      user: { id: input.profile.id, role: input.profile.role },
      voice: input.tts?.voice ?? "nadia",
      greeting: input.tts?.greeting ?? { context: "umum" },
    };
  }
  if (input.surface === "documents") {
    // Kontrak master fase 3b persis: tanpa messages/context/tools dan
    // tanpa allowed_actions chat. Scope documents ditegakkan master
    // dari kredensial tenant; adapter menegakkan role canCash di sini.
    return {
      ...base,
      surface: "documents",
      skill: "dokumen-nota",
      document: input.document,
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
    ...(input.allowedActions?.includes("create_event")
      ? { allowed_actions: ["create_event"] }
      : {}),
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
    const rawBody = await req.text();
    if (new TextEncoder().encode(rawBody).length > MAX_REQUEST_BYTES) {
      return jsonError(
        req,
        413,
        "DOCUMENT_TOO_LARGE",
        "Body terlalu besar. Foto nota maks 4 MB setelah decode.",
      );
    }
    payload = JSON.parse(rawBody) as Record<string, unknown>;
    if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
      throw new Error("payload bukan object");
    }
  } catch {
    return jsonError(req, 422, "VALIDATION_ERROR", "Body harus JSON.");
  }

  const surface = parseAdapterSurface(payload.surface);
  if (!surface) {
    return jsonError(
      req,
      422,
      "VALIDATION_ERROR",
      "surface hanya chat, research, documents, atau tts.",
    );
  }
  // Gerbang role dokumen sebelum validasi gambar/hub: role tanpa
  // canCash ditolak di sini dan charge ekstraksi 3 tidak tersentuh.
  if (surface === "documents" && !canUseDocuments(profile.role)) {
    return jsonError(
      req,
      403,
      "DOCUMENT_FORBIDDEN",
      "Foto nota lewat NawakAi khusus Developer, Pak RT, dan Bendahara RT. Pencatatan kas manual tetap bisa dipakai sesuai izin.",
    );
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
  const allowed = parseAllowedActions(payload.allowed_actions);
  if (surface !== "chat" && allowed.actions.length > 0) {
    return jsonError(
      req,
      422,
      "VALIDATION_ERROR",
      "allowed_actions hanya create_event untuk chat agenda.",
    );
  }
  if (allowed.invalid) {
    return jsonError(req, 422, "VALIDATION_ERROR", "allowed_actions hanya boleh create_event.");
  }
  // Gerbang role aksi sebelum hub: role di luar developer/pak RT/
  // wakil RT ditolak dan kuota tidak tersentuh.
  if (allowed.actions.length > 0 && !canUseActions(profile.role)) {
    return jsonError(
      req,
      403,
      "ACTION_FORBIDDEN",
      "Usulan agenda lewat Jalur Pintar khusus Developer, Pak RT, dan Wakil RT. Fitur lokal tetap bisa dipakai.",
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
  const documentValidation = surface === "documents"
    ? validateReceiptDocument(payload.document)
    : null;
  if (documentValidation && !documentValidation.ok) {
    return jsonError(req, 422, "DOCUMENT_INVALID", documentValidation.error);
  }
  const ttsRequest = surface === "tts" ? parseTtsRequest(payload) : null;
  if (surface === "tts" && !ttsRequest) {
    return jsonError(
      req,
      422,
      "VALIDATION_ERROR",
      "Sapaan suara wajib voice nadia/arga/sena dan greeting terstruktur; teks bebas tidak dibuka.",
    );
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
    allowedActions: allowed.actions,
    document: documentValidation?.ok ? documentValidation.document : undefined,
    tts: ttsRequest ?? undefined,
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
    const hubPath = surface === "research"
      ? "research"
      : surface === "documents"
        ? "documents/extract"
        : surface === "tts"
          ? "tts"
          : "chat/stream";
    hubRes = await fetch(`${hubUrl}/${hubPath}`, {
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

  // Token SSE diteruskan streaming; khusus event proposed_actions
  // disaring ketat di adapter. Tanpa allowed_actions yang sah dari
  // role berhak, usulan apa pun dari master menjadi daftar kosong.
  // Error hub (termasuk kuota 429) diteruskan jujur status aslinya.
  const contentType = hubRes.headers.get("content-type") ?? "application/json";
  const headers = {
    ...corsHeaders(req),
    "Content-Type": contentType,
    "Cache-Control": "no-store",
  };
  const allowActions = allowed.actions.length > 0 && canUseActions(profile.role);
  if (surface === "tts") {
    const ttsCors = {
      ...corsHeaders(req),
      "Access-Control-Expose-Headers":
        "X-Nawak-Voice, X-Nawak-Style, X-Nawak-Period, X-Nawak-Cache, X-Nawak-Charged, X-Nawak-Text-Hash, X-Nawak-Greeting-Text, X-Nawak-Quota-App-Remaining, X-Nawak-Quota-Tenant-Remaining, X-Nawak-Quota-User-Remaining",
      "Cache-Control": "no-store",
    };
    if (!hubRes.ok) {
      const text = await hubRes.text();
      let data: unknown = null;
      try { data = text ? JSON.parse(text) : null; } catch { data = null; }
      return new Response(
        JSON.stringify(sanitizeHubErrorResponse(data, hubRes.status)),
        { status: hubRes.status, headers: { ...ttsCors, "Content-Type": "application/json" } },
      );
    }
    const audioType = (hubRes.headers.get("content-type") ?? "").toLowerCase();
    const cleanHeaders = ttsRequest
      ? sanitizeTtsHeaders(hubRes.headers, ttsRequest.voice)
      : null;
    const audio = new Uint8Array(await hubRes.arrayBuffer());
    // MP3 greeting pendek; tolak HTML/JSON/sukses rusak dan audio
    // raksasa agar klien jatuh ke sapaan statis, bukan memutar sampah.
    const looksMp3 = audio.length >= 3 &&
      ((audio[0] === 0x49 && audio[1] === 0x44 && audio[2] === 0x33) ||
        (audio[0] === 0xff && (audio[1] & 0xe0) === 0xe0));
    if (
      !audioType.includes("audio/mpeg") || !cleanHeaders ||
      audio.length === 0 || audio.length > MAX_TTS_AUDIO_BYTES || !looksMp3
    ) {
      return jsonError(
        req,
        502,
        "TTS_INVALID_RESPONSE",
        "Suara sapaan dari NawakAi tidak valid; pakai sapaan statis di aplikasi.",
      );
    }
    return new Response(audio, {
      status: hubRes.status,
      headers: { ...ttsCors, ...cleanHeaders, "Content-Type": "audio/mpeg" },
    });
  }
  if (surface === "documents") {
    const documentHeaders = {
      ...corsHeaders(req),
      "Content-Type": "application/json",
      "Cache-Control": "no-store",
    };
    const text = await hubRes.text();
    let data: unknown = null;
    try { data = text ? JSON.parse(text) : null; } catch { data = null; }
    if (!hubRes.ok) {
      // 422 nota tidak terbaca dan 502 provider dari master diteruskan
      // status/code/message amannya; keduanya tanpa charge di master.
      return new Response(
        JSON.stringify(sanitizeHubErrorResponse(data, hubRes.status)),
        { status: hubRes.status, headers: documentHeaders },
      );
    }
    const clean = sanitizeDocumentExtractResponse(data);
    if (!clean) {
      return jsonError(
        req,
        502,
        "DOCUMENT_INVALID_RESPONSE",
        "Hasil baca nota dari NawakAi tidak valid, coba foto ulang yang lebih jelas.",
      );
    }
    return new Response(JSON.stringify(clean), {
      status: hubRes.status,
      headers: documentHeaders,
    });
  }
  if (hubRes.body && contentType.toLowerCase().includes("text/event-stream")) {
    return new Response(
      hubRes.body.pipeThrough(createProposedActionsSseSanitizer(allowActions)),
      { status: hubRes.status, headers },
    );
  }
  if (hubRes.ok && contentType.toLowerCase().includes("application/json")) {
    const text = await hubRes.text();
    try {
      const data = JSON.parse(text) as Record<string, unknown>;
      if ("proposed_actions" in data || "actions" in data || "action" in data) {
        const clean = sanitizeProposedActionsPayload(data, allowActions);
        return new Response(JSON.stringify(clean), { status: hubRes.status, headers });
      }
    } catch {
      // JSON rusak diteruskan apa adanya agar error tidak disamarkan.
    }
    return new Response(text, { status: hubRes.status, headers });
  }
  return new Response(hubRes.body, { status: hubRes.status, headers });
}

const deno = (globalThis as {
  Deno?: { serve: (h: (req: Request) => Promise<Response>) => void };
}).Deno;
if (deno && (import.meta as { main?: boolean }).main !== false) {
  deno.serve(handle);
}
