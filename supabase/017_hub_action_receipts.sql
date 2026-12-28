-- WargaKITA — Migration 017
-- Hub fase 3a: receipt usulan aksi agenda create_event dari NawakAi master.
-- Jalankan setelah 015 + 016 di KEDUA tenant (RT 17 lalu RT 15).
-- Aman dijalankan berulang (idempotent). Tidak mengubah data existing.
--
-- Prinsip: master hanya MENGUSULKAN. Eksekusi/reject hanya lewat RPC
-- di bawah dengan JWT user tenant ini, permission server-side
-- (developer_admin/pak_rt/wakil_rt + canEditCalendar), receipt
-- action_id unik, dan audit_logs dalam transaksi yang sama.
-- Dobel klik / retry / dua perangkat dengan action_id sama
-- mengembalikan hasil lama, bukan agenda kedua.

BEGIN;

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Tabel agenda/audit dipastikan ada (tenant lama mungkin belum 011).
CREATE TABLE IF NOT EXISTS public.community_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  event_date DATE NOT NULL,
  event_time TEXT,
  location TEXT,
  description TEXT,
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id UUID REFERENCES public.profiles(id),
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  reason TEXT,
  metadata JSONB DEFAULT '{}'::jsonb
);

ALTER TABLE public.audit_logs
  ADD COLUMN IF NOT EXISTS metadata JSONB DEFAULT '{}'::jsonb;

-- Receipt satu baris per action_id usulan master.
CREATE TABLE IF NOT EXISTS public.hub_action_receipts (
  action_id UUID PRIMARY KEY,
  actor_id UUID NOT NULL REFERENCES public.profiles(id),
  action_type TEXT NOT NULL CHECK (action_type = 'create_event'),
  payload_hash TEXT NOT NULL,
  status TEXT NOT NULL CHECK (
    status IN ('proposed', 'executed', 'rejected', 'expired', 'failed')
  ),
  entity_type TEXT NOT NULL DEFAULT 'community_events',
  entity_id UUID,
  summary TEXT,
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  decided_at TIMESTAMPTZ
);

ALTER TABLE public.hub_action_receipts
  ADD COLUMN IF NOT EXISTS actor_id UUID REFERENCES public.profiles(id),
  ADD COLUMN IF NOT EXISTS action_type TEXT NOT NULL DEFAULT 'create_event',
  ADD COLUMN IF NOT EXISTS payload_hash TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'proposed',
  ADD COLUMN IF NOT EXISTS entity_type TEXT NOT NULL DEFAULT 'community_events',
  ADD COLUMN IF NOT EXISTS entity_id UUID,
  ADD COLUMN IF NOT EXISTS summary TEXT,
  ADD COLUMN IF NOT EXISTS expires_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  ADD COLUMN IF NOT EXISTS decided_at TIMESTAMPTZ;

CREATE INDEX IF NOT EXISTS idx_hub_action_receipts_actor_created
  ON public.hub_action_receipts (actor_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_hub_action_receipts_status_expires
  ON public.hub_action_receipts (status, expires_at);

ALTER TABLE public.hub_action_receipts ENABLE ROW LEVEL SECURITY;

-- Baca: pemilik receipt atau pimpinan. Tulis langsung dilarang untuk
-- semua role aplikasi; hanya RPC SECURITY DEFINER di bawah yang menulis.
DROP POLICY IF EXISTS "read_hub_action_receipts" ON public.hub_action_receipts;
CREATE POLICY "read_hub_action_receipts" ON public.hub_action_receipts
  FOR SELECT
  USING (
    actor_id = auth.uid()
    OR public.current_user_role() IN ('developer_admin', 'pak_rt', 'wakil_rt')
  );

REVOKE ALL ON TABLE public.hub_action_receipts FROM PUBLIC, anon, authenticated;
GRANT SELECT ON TABLE public.hub_action_receipts TO authenticated;

-- Helper permission fase 3a: role sempit + canEditCalendar server-side
-- (custom permission yang mencabut kalender tetap dihormati).
CREATE OR REPLACE FUNCTION public.hub_can_create_event()
RETURNS BOOLEAN
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_role TEXT;
BEGIN
  SELECT role INTO v_role
  FROM public.profiles
  WHERE id = auth.uid() AND is_active = TRUE;

  IF v_role IS NULL OR v_role NOT IN ('developer_admin', 'pak_rt', 'wakil_rt') THEN
    RETURN FALSE;
  END IF;
  RETURN public.user_has_permission('canEditCalendar');
END;
$$;

REVOKE ALL ON FUNCTION public.hub_can_create_event() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.hub_can_create_event() TO authenticated;

-- Eksekusi usulan agenda secara atomik:
-- receipt + community_events + audit_logs satu transaksi.
-- Return JSONB {status, action_id, entity_id, duplicate}.
-- Status expired/rejected dikembalikan (bukan exception) agar receipt
-- dan audit keputusannya tetap tercatat.
CREATE OR REPLACE FUNCTION public.execute_hub_create_event(
  p_action_id UUID,
  p_title TEXT,
  p_event_date DATE,
  p_event_time TEXT,
  p_location TEXT DEFAULT '',
  p_description TEXT DEFAULT '',
  p_expires_at TIMESTAMPTZ DEFAULT NULL,
  p_summary TEXT DEFAULT ''
) RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_actor UUID := auth.uid();
  v_title TEXT := TRIM(COALESCE(p_title, ''));
  v_time TEXT := TRIM(COALESCE(p_event_time, ''));
  v_location TEXT := TRIM(COALESCE(p_location, ''));
  v_description TEXT := TRIM(COALESCE(p_description, ''));
  v_summary TEXT := LEFT(TRIM(COALESCE(p_summary, '')), 240);
  v_today DATE := (NOW() AT TIME ZONE 'Asia/Jakarta')::DATE;
  v_hash TEXT;
  v_receipt public.hub_action_receipts%ROWTYPE;
  v_event_id UUID;
  v_signature TEXT;
BEGIN
  IF v_actor IS NULL OR NOT public.hub_can_create_event() THEN
    RAISE EXCEPTION 'Akses ditolak: usulan agenda khusus Developer, Pak RT, dan Wakil RT.';
  END IF;
  IF p_action_id IS NULL THEN
    RAISE EXCEPTION 'action_id wajib ada.';
  END IF;
  IF v_title = '' OR LENGTH(v_title) > 120 THEN
    RAISE EXCEPTION 'Judul agenda wajib 1-120 karakter.';
  END IF;
  IF p_event_date IS NULL OR p_event_date < v_today
     OR p_event_date > (v_today + INTERVAL '2 years')::DATE THEN
    RAISE EXCEPTION 'Tanggal agenda harus hari ini sampai 2 tahun ke depan.';
  END IF;
  IF v_time !~ '^([01][0-9]|2[0-3]):[0-5][0-9]$' THEN
    RAISE EXCEPTION 'Jam agenda harus format HH:MM.';
  END IF;
  IF LENGTH(v_location) > 160 OR LENGTH(v_description) > 500 THEN
    RAISE EXCEPTION 'Lokasi maks 160 dan deskripsi maks 500 karakter.';
  END IF;
  IF p_expires_at IS NULL OR p_expires_at > NOW() + INTERVAL '20 minutes' THEN
    RAISE EXCEPTION 'expires_at usulan tidak valid.';
  END IF;

  v_hash := ENCODE(SHA256(CONVERT_TO(
    p_action_id::TEXT || '|' || v_title || '|' || p_event_date::TEXT || '|' ||
    v_time || '|' || v_location || '|' || v_description,
    'UTF8'
  )), 'hex');

  -- Serialisasi action_id yang sama (dobel klik/retry/dua perangkat).
  PERFORM pg_advisory_xact_lock(HASHTEXT('hub_action:' || p_action_id::TEXT));

  SELECT * INTO v_receipt
  FROM public.hub_action_receipts
  WHERE action_id = p_action_id
  FOR UPDATE;

  IF FOUND THEN
    -- Keputusan lama tidak pernah dieksekusi ulang. Actor lain tidak
    -- boleh mengambil alih receipt yang sudah ada.
    IF v_receipt.actor_id <> v_actor
       AND public.current_user_role() <> 'developer_admin' THEN
      RAISE EXCEPTION 'action_id sudah dipakai pengguna lain.';
    END IF;
    RETURN JSONB_BUILD_OBJECT(
      'status', v_receipt.status,
      'action_id', v_receipt.action_id,
      'entity_id', v_receipt.entity_id,
      'duplicate', TRUE
    );
  END IF;

  IF p_expires_at <= NOW() THEN
    INSERT INTO public.hub_action_receipts(
      action_id, actor_id, action_type, payload_hash, status,
      entity_type, entity_id, summary, expires_at, decided_at
    ) VALUES (
      p_action_id, v_actor, 'create_event', v_hash, 'expired',
      'community_events', NULL, v_summary, p_expires_at, NOW()
    );
    INSERT INTO public.audit_logs(actor_id, action, entity_type, entity_id, reason, metadata)
    VALUES (
      v_actor, 'HUB_CREATE_EVENT_EXPIRED', 'community_events', NULL,
      'Usulan agenda kedaluwarsa: ' || v_title || ' (' || p_event_date::TEXT || ' ' || v_time || ')',
      JSONB_BUILD_OBJECT('action_id', p_action_id, 'payload_hash', v_hash,
                         'source', 'nawak_hub', 'type', 'create_event')
    );
    RETURN JSONB_BUILD_OBJECT(
      'status', 'expired', 'action_id', p_action_id,
      'entity_id', NULL, 'duplicate', FALSE
    );
  END IF;

  -- Duplikat agenda (judul+tanggal+jam ternormalisasi) tidak dibuat dua
  -- kali, termasuk dari action_id berbeda yang bersamaan.
  v_signature := p_event_date::TEXT || '|' ||
    REGEXP_REPLACE(LOWER(v_title), '\s+', ' ', 'g') || '|' || v_time;
  PERFORM pg_advisory_xact_lock(HASHTEXT('hub_event:' || v_signature));

  SELECT id INTO v_event_id
  FROM public.community_events
  WHERE event_date = p_event_date
    AND REGEXP_REPLACE(LOWER(TRIM(title)), '\s+', ' ', 'g') =
        REGEXP_REPLACE(LOWER(v_title), '\s+', ' ', 'g')
    AND LEFT(COALESCE(event_time, ''), 5) = v_time
  ORDER BY created_at ASC
  LIMIT 1;

  IF v_event_id IS NOT NULL THEN
    INSERT INTO public.hub_action_receipts(
      action_id, actor_id, action_type, payload_hash, status,
      entity_type, entity_id, summary, expires_at, decided_at
    ) VALUES (
      p_action_id, v_actor, 'create_event', v_hash, 'executed',
      'community_events', v_event_id, v_summary, p_expires_at, NOW()
    );
    INSERT INTO public.audit_logs(actor_id, action, entity_type, entity_id, reason, metadata)
    VALUES (
      v_actor, 'HUB_CREATE_EVENT_DUPLICATE', 'community_events', v_event_id,
      'Agenda sudah ada, tidak dibuat ulang: ' || v_title ||
        ' (' || p_event_date::TEXT || ' ' || v_time || ')',
      JSONB_BUILD_OBJECT('action_id', p_action_id, 'payload_hash', v_hash,
                         'source', 'nawak_hub', 'type', 'create_event')
    );
    RETURN JSONB_BUILD_OBJECT(
      'status', 'executed', 'action_id', p_action_id,
      'entity_id', v_event_id, 'duplicate', TRUE
    );
  END IF;

  INSERT INTO public.community_events(
    title, event_date, event_time, location, description, created_by
  ) VALUES (
    v_title, p_event_date, v_time,
    NULLIF(v_location, ''), NULLIF(v_description, ''), v_actor
  )
  RETURNING id INTO v_event_id;

  INSERT INTO public.hub_action_receipts(
    action_id, actor_id, action_type, payload_hash, status,
    entity_type, entity_id, summary, expires_at, decided_at
  ) VALUES (
    p_action_id, v_actor, 'create_event', v_hash, 'executed',
    'community_events', v_event_id, v_summary, p_expires_at, NOW()
  );

  INSERT INTO public.audit_logs(actor_id, action, entity_type, entity_id, reason, metadata)
  VALUES (
    v_actor, 'HUB_CREATE_EVENT_EXECUTED', 'community_events', v_event_id,
    'Agenda dari usulan NawakAi disetujui: ' || v_title ||
      ' (' || p_event_date::TEXT || ' ' || v_time || ')',
    JSONB_BUILD_OBJECT('action_id', p_action_id, 'payload_hash', v_hash,
                       'source', 'nawak_hub', 'type', 'create_event')
  );

  RETURN JSONB_BUILD_OBJECT(
    'status', 'executed', 'action_id', p_action_id,
    'entity_id', v_event_id, 'duplicate', FALSE
  );
END;
$$;

REVOKE ALL ON FUNCTION public.execute_hub_create_event(
  UUID, TEXT, DATE, TEXT, TEXT, TEXT, TIMESTAMPTZ, TEXT
) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.execute_hub_create_event(
  UUID, TEXT, DATE, TEXT, TEXT, TEXT, TIMESTAMPTZ, TEXT
) TO authenticated;

-- Tolak usulan: receipt + audit, tanpa menulis agenda.
-- Usulan yang sudah executed tidak bisa dibatalkan lewat RPC ini.
CREATE OR REPLACE FUNCTION public.reject_hub_create_event(
  p_action_id UUID,
  p_expires_at TIMESTAMPTZ DEFAULT NULL,
  p_summary TEXT DEFAULT ''
) RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_actor UUID := auth.uid();
  v_summary TEXT := LEFT(TRIM(COALESCE(p_summary, '')), 240);
  v_hash TEXT;
  v_status TEXT;
  v_receipt public.hub_action_receipts%ROWTYPE;
BEGIN
  IF v_actor IS NULL OR NOT public.hub_can_create_event() THEN
    RAISE EXCEPTION 'Akses ditolak: usulan agenda khusus Developer, Pak RT, dan Wakil RT.';
  END IF;
  IF p_action_id IS NULL THEN
    RAISE EXCEPTION 'action_id wajib ada.';
  END IF;
  IF p_expires_at IS NULL OR p_expires_at > NOW() + INTERVAL '20 minutes' THEN
    RAISE EXCEPTION 'expires_at usulan tidak valid.';
  END IF;

  v_hash := ENCODE(SHA256(CONVERT_TO(
    p_action_id::TEXT || '|reject|' || v_summary, 'UTF8'
  )), 'hex');
  v_status := CASE WHEN p_expires_at <= NOW() THEN 'expired' ELSE 'rejected' END;

  PERFORM pg_advisory_xact_lock(HASHTEXT('hub_action:' || p_action_id::TEXT));

  SELECT * INTO v_receipt
  FROM public.hub_action_receipts
  WHERE action_id = p_action_id
  FOR UPDATE;

  IF FOUND THEN
    IF v_receipt.actor_id <> v_actor
       AND public.current_user_role() <> 'developer_admin' THEN
      RAISE EXCEPTION 'action_id sudah dipakai pengguna lain.';
    END IF;
    RETURN JSONB_BUILD_OBJECT(
      'status', v_receipt.status,
      'action_id', v_receipt.action_id,
      'entity_id', v_receipt.entity_id,
      'duplicate', TRUE
    );
  END IF;

  INSERT INTO public.hub_action_receipts(
    action_id, actor_id, action_type, payload_hash, status,
    entity_type, entity_id, summary, expires_at, decided_at
  ) VALUES (
    p_action_id, v_actor, 'create_event', v_hash, v_status,
    'community_events', NULL, v_summary, p_expires_at, NOW()
  );

  INSERT INTO public.audit_logs(actor_id, action, entity_type, entity_id, reason, metadata)
  VALUES (
    v_actor,
    CASE WHEN v_status = 'expired'
      THEN 'HUB_CREATE_EVENT_EXPIRED' ELSE 'HUB_CREATE_EVENT_REJECTED' END,
    'community_events', NULL,
    CASE WHEN v_status = 'expired'
      THEN 'Usulan agenda kedaluwarsa sebelum diputuskan'
      ELSE 'Usulan agenda ditolak pengurus' END ||
      CASE WHEN v_summary <> '' THEN ': ' || v_summary ELSE '' END,
    JSONB_BUILD_OBJECT('action_id', p_action_id, 'payload_hash', v_hash,
                       'source', 'nawak_hub', 'type', 'create_event')
  );

  RETURN JSONB_BUILD_OBJECT(
    'status', v_status, 'action_id', p_action_id,
    'entity_id', NULL, 'duplicate', FALSE
  );
END;
$$;

REVOKE ALL ON FUNCTION public.reject_hub_create_event(
  UUID, TIMESTAMPTZ, TEXT
) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.reject_hub_create_event(
  UUID, TIMESTAMPTZ, TEXT
) TO authenticated;

COMMIT;

-- Verifikasi setelah menjalankan (kedua tenant):
--   SELECT to_regclass('public.hub_action_receipts') AS receipts,
--          to_regprocedure('public.execute_hub_create_event(uuid,text,date,text,text,text,timestamptz,text)') AS execute_rpc,
--          to_regprocedure('public.reject_hub_create_event(uuid,timestamptz,text)') AS reject_rpc;
--   SELECT relrowsecurity FROM pg_class
--    WHERE oid = 'public.hub_action_receipts'::regclass; -- harus true
--   SELECT has_function_privilege('anon',
--     'public.execute_hub_create_event(uuid,text,date,text,text,text,timestamptz,text)',
--     'EXECUTE') AS anon_execute; -- harus false
