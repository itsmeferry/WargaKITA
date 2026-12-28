-- WargaKITA — Migration 018
-- Hub fase 3b: receipt usulan kas record_cash_tx dari foto nota
-- NawakAi master. Jalankan setelah 017 di KEDUA tenant
-- (RT 17 lalu RT 15). Aman dijalankan berulang (idempotent).
-- Tidak mengubah/menghapus data existing.
--
-- Prinsip: master hanya MENGUSULKAN dari nota. Eksekusi/reject hanya
-- lewat RPC di bawah dengan JWT user tenant ini, permission
-- server-side (developer_admin/pak_rt/bendahara_rt + canCash),
-- receipt action_id unik, idempotency_key kas hub:<action_id>, dan
-- audit_logs dalam transaksi yang sama. Approval kas mengikuti
-- canApprove: bendahara tanpa canApprove menjadi pending, sedangkan
-- pak RT/developer (atau custom canApprove) langsung approved.
-- Dobel klik / retry / dua perangkat dengan action_id sama
-- mengembalikan hasil lama, bukan transaksi kas kedua.

BEGIN;

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Tabel kas/audit/receipt dipastikan ada secara defensif. Pada tenant
-- normal ketiganya sudah ada dari migration sebelumnya dan blok ini
-- hanya menambah kolom yang belum ada.
CREATE TABLE IF NOT EXISTS public.cash_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  transaction_date TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  transaction_type TEXT NOT NULL CHECK (
    transaction_type IN ('income', 'expense', 'adjustment')
  ),
  category TEXT NOT NULL,
  description TEXT NOT NULL,
  amount BIGINT NOT NULL CHECK (amount > 0),
  payment_id UUID,
  payment_method TEXT,
  reference_number TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'posted',
  approval_status TEXT NOT NULL DEFAULT 'approved',
  approved_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  approved_at TIMESTAMPTZ,
  idempotency_key TEXT,
  evidence_url TEXT,
  created_by UUID NOT NULL REFERENCES public.profiles(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.cash_transactions
  ADD COLUMN IF NOT EXISTS transaction_date TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  ADD COLUMN IF NOT EXISTS payment_method TEXT,
  ADD COLUMN IF NOT EXISTS approval_status TEXT NOT NULL DEFAULT 'approved',
  ADD COLUMN IF NOT EXISTS approved_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS approved_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS idempotency_key TEXT,
  ADD COLUMN IF NOT EXISTS evidence_url TEXT,
  ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ NOT NULL DEFAULT NOW();

-- Selaraskan check status/approval tanpa mempersempit nilai lama:
-- status posted/valid dipakai aplikasi sekarang, approval hanya
-- pending/approved/rejected. Constraint lain tidak disentuh.
DO $$
DECLARE
  v_con TEXT;
BEGIN
  FOR v_con IN
    SELECT conname
    FROM pg_constraint
    WHERE conrelid = 'public.cash_transactions'::regclass
      AND contype = 'c'
      AND pg_get_constraintdef(oid) ~* '\mstatus\M'
      AND pg_get_constraintdef(oid) !~* 'approval_status'
  LOOP
    EXECUTE format(
      'ALTER TABLE public.cash_transactions DROP CONSTRAINT IF EXISTS %I',
      v_con
    );
  END LOOP;

  FOR v_con IN
    SELECT conname
    FROM pg_constraint
    WHERE conrelid = 'public.cash_transactions'::regclass
      AND contype = 'c'
      AND pg_get_constraintdef(oid) ILIKE '%approval_status%'
  LOOP
    EXECUTE format(
      'ALTER TABLE public.cash_transactions DROP CONSTRAINT IF EXISTS %I',
      v_con
    );
  END LOOP;
END $$;

ALTER TABLE public.cash_transactions
  DROP CONSTRAINT IF EXISTS cash_transactions_status_check;
ALTER TABLE public.cash_transactions
  ADD CONSTRAINT cash_transactions_status_check
  CHECK (status IN ('posted', 'valid', 'approved', 'pending', 'voided'));

ALTER TABLE public.cash_transactions
  DROP CONSTRAINT IF EXISTS cash_transactions_approval_status_check;
ALTER TABLE public.cash_transactions
  ADD CONSTRAINT cash_transactions_approval_status_check
  CHECK (approval_status IN ('pending', 'approved', 'rejected'));

CREATE UNIQUE INDEX IF NOT EXISTS idx_cash_tx_idempotency_key
  ON public.cash_transactions (idempotency_key)
  WHERE idempotency_key IS NOT NULL;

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

-- Generalisasi receipt fase 3a: satu tabel untuk create_event dan
-- record_cash_tx, dibedakan action_type + entity_type. evidence_url
-- menyimpan URL bukti nota yang sudah diunggah klien (bukan base64).
CREATE TABLE IF NOT EXISTS public.hub_action_receipts (
  action_id UUID PRIMARY KEY,
  actor_id UUID NOT NULL REFERENCES public.profiles(id),
  action_type TEXT NOT NULL CHECK (
    action_type IN ('create_event', 'record_cash_tx')
  ),
  payload_hash TEXT NOT NULL,
  status TEXT NOT NULL CHECK (
    status IN ('proposed', 'executed', 'rejected', 'expired', 'failed')
  ),
  entity_type TEXT NOT NULL DEFAULT 'community_events',
  entity_id UUID,
  summary TEXT,
  evidence_url TEXT,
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
  ADD COLUMN IF NOT EXISTS evidence_url TEXT,
  ADD COLUMN IF NOT EXISTS expires_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  ADD COLUMN IF NOT EXISTS decided_at TIMESTAMPTZ;

-- Ganti check lama action_type = 'create_event' dengan daftar fase
-- 3a+3b. Hanya constraint yang menyebut action_type yang diganti.
DO $$
DECLARE
  v_con TEXT;
BEGIN
  FOR v_con IN
    SELECT conname
    FROM pg_constraint
    WHERE conrelid = 'public.hub_action_receipts'::regclass
      AND contype = 'c'
      AND pg_get_constraintdef(oid) ILIKE '%action_type%'
  LOOP
    EXECUTE format(
      'ALTER TABLE public.hub_action_receipts DROP CONSTRAINT IF EXISTS %I',
      v_con
    );
  END LOOP;
END $$;

ALTER TABLE public.hub_action_receipts
  DROP CONSTRAINT IF EXISTS hub_action_receipts_action_type_check;
ALTER TABLE public.hub_action_receipts
  ADD CONSTRAINT hub_action_receipts_action_type_check
  CHECK (action_type IN ('create_event', 'record_cash_tx'));

CREATE INDEX IF NOT EXISTS idx_hub_action_receipts_actor_created
  ON public.hub_action_receipts (actor_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_hub_action_receipts_status_expires
  ON public.hub_action_receipts (status, expires_at);
CREATE INDEX IF NOT EXISTS idx_hub_action_receipts_type_entity
  ON public.hub_action_receipts (action_type, entity_type, entity_id);

ALTER TABLE public.hub_action_receipts ENABLE ROW LEVEL SECURITY;

-- Baca: pemilik receipt atau pimpinan. Tulis langsung tetap dilarang
-- untuk semua role aplikasi; hanya RPC SECURITY DEFINER yang menulis.
DROP POLICY IF EXISTS "read_hub_action_receipts" ON public.hub_action_receipts;
CREATE POLICY "read_hub_action_receipts" ON public.hub_action_receipts
  FOR SELECT
  USING (
    actor_id = auth.uid()
    OR public.current_user_role() IN ('developer_admin', 'pak_rt', 'wakil_rt')
  );

REVOKE ALL ON TABLE public.hub_action_receipts FROM PUBLIC, anon, authenticated;
GRANT SELECT ON TABLE public.hub_action_receipts TO authenticated;

-- Helper permission fase 3b: role sempit + canCash server-side.
-- Custom permission yang mencabut canCash tetap dihormati, dan wakil
-- RT tidak dibuka hanya karena custom canCash berubah.
CREATE OR REPLACE FUNCTION public.hub_can_record_cash()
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

  IF v_role IS NULL OR v_role NOT IN (
    'developer_admin', 'pak_rt', 'bendahara_rt'
  ) THEN
    RETURN FALSE;
  END IF;
  RETURN public.user_has_permission('canCash');
END;
$$;

REVOKE ALL ON FUNCTION public.hub_can_record_cash() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.hub_can_record_cash() TO authenticated;

-- Eksekusi usulan kas secara atomik:
-- cash_transactions + hub_action_receipts + audit_logs satu transaksi.
-- Return JSONB {status, action_id, entity_id, duplicate,
-- approval_status, reference_number}. Status expired dikembalikan
-- (bukan exception) agar receipt dan auditnya tetap tercatat.
CREATE OR REPLACE FUNCTION public.execute_hub_record_cash_tx(
  p_action_id UUID,
  p_transaction_type TEXT,
  p_amount BIGINT,
  p_transaction_date DATE,
  p_category TEXT,
  p_description TEXT DEFAULT '',
  p_evidence_url TEXT DEFAULT NULL,
  p_expires_at TIMESTAMPTZ DEFAULT NULL,
  p_summary TEXT DEFAULT ''
) RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_actor UUID := auth.uid();
  v_type TEXT := TRIM(COALESCE(p_transaction_type, ''));
  v_category TEXT := TRIM(COALESCE(p_category, ''));
  v_description TEXT := TRIM(COALESCE(p_description, ''));
  v_evidence_url TEXT := NULLIF(TRIM(COALESCE(p_evidence_url, '')), '');
  v_summary TEXT := LEFT(TRIM(COALESCE(p_summary, '')), 240);
  v_today DATE := (NOW() AT TIME ZONE 'Asia/Jakarta')::DATE;
  v_can_approve BOOLEAN;
  v_approval TEXT;
  v_hash TEXT;
  v_receipt public.hub_action_receipts%ROWTYPE;
  v_cash public.cash_transactions%ROWTYPE;
  v_cash_id UUID;
  v_idempotency_key TEXT;
  v_reference TEXT;
  v_stored_description TEXT;
BEGIN
  IF v_actor IS NULL OR NOT public.hub_can_record_cash() THEN
    RAISE EXCEPTION 'Akses ditolak: foto nota khusus Developer, Pak RT, dan Bendahara RT dengan izin canCash.';
  END IF;
  IF p_action_id IS NULL THEN
    RAISE EXCEPTION 'action_id wajib ada.';
  END IF;
  IF v_type NOT IN ('income', 'expense') THEN
    RAISE EXCEPTION 'transaction_type hanya boleh income atau expense.';
  END IF;
  IF p_amount IS NULL OR p_amount <= 0 OR p_amount > 999999999999 THEN
    RAISE EXCEPTION 'Nominal transaksi harus 1 sampai 999999999999.';
  END IF;
  IF p_transaction_date IS NULL
     OR p_transaction_date < DATE '2000-01-01'
     OR p_transaction_date > v_today THEN
    RAISE EXCEPTION 'Tanggal transaksi harus 2000-01-01 sampai hari ini (Asia/Jakarta).';
  END IF;
  IF v_category = '' OR LENGTH(v_category) > 80 THEN
    RAISE EXCEPTION 'Kategori wajib 1-80 karakter.';
  END IF;
  IF v_description = '' OR LENGTH(v_description) > 300 THEN
    RAISE EXCEPTION 'Deskripsi wajib 1-300 karakter.';
  END IF;
  IF v_evidence_url IS NULL OR (
    LENGTH(v_evidence_url) > 2048
    OR v_evidence_url !~ '^https://[^[:space:]/]+(\.[^[:space:]/]+)+(:[0-9]+)?(/[^[:space:]]*)?$'
    OR v_evidence_url ~ '^https://[^/]*@'
  ) THEN
    RAISE EXCEPTION 'evidence_url harus URL https yang valid.';
  END IF;
  IF p_expires_at IS NULL OR p_expires_at > NOW() + INTERVAL '20 minutes' THEN
    RAISE EXCEPTION 'expires_at usulan tidak valid.';
  END IF;

  v_can_approve := public.user_has_permission('canApprove');
  v_approval := CASE WHEN v_can_approve THEN 'approved' ELSE 'pending' END;
  v_idempotency_key := 'hub:' || p_action_id::TEXT;
  -- Referensi deterministik dari action_id: retry selalu menunjuk
  -- referensi yang sama, bukan nomor acak baru.
  v_reference := 'HUB-KAS-' ||
    UPPER(SUBSTRING(REPLACE(p_action_id::TEXT, '-', '') FROM 1 FOR 16));
  v_hash := ENCODE(SHA256(CONVERT_TO(
    p_action_id::TEXT || '|record_cash_tx|' || v_type || '|' ||
    p_amount::TEXT || '|' || p_transaction_date::TEXT || '|' ||
    v_category || '|' || v_description || '|' ||
    COALESCE(v_evidence_url, ''),
    'UTF8'
  )), 'hex');

  -- Serialisasi action_id yang sama (dobel klik/retry/dua perangkat).
  PERFORM pg_advisory_xact_lock(HASHTEXT('hub_action:' || p_action_id::TEXT));

  SELECT * INTO v_receipt
  FROM public.hub_action_receipts
  WHERE action_id = p_action_id
  FOR UPDATE;

  IF FOUND THEN
    IF v_receipt.action_type <> 'record_cash_tx' THEN
      RAISE EXCEPTION 'action_id sudah dipakai untuk tipe usulan lain.';
    END IF;
    IF v_receipt.actor_id <> v_actor
       AND public.current_user_role() <> 'developer_admin' THEN
      RAISE EXCEPTION 'action_id sudah dipakai pengguna lain.';
    END IF;
    IF v_receipt.entity_id IS NOT NULL THEN
      SELECT * INTO v_cash
      FROM public.cash_transactions
      WHERE id = v_receipt.entity_id;
    END IF;
    RETURN JSONB_BUILD_OBJECT(
      'status', v_receipt.status,
      'action_id', v_receipt.action_id,
      'entity_id', v_receipt.entity_id,
      'duplicate', TRUE,
      'approval_status', v_cash.approval_status,
      'reference_number', v_cash.reference_number
    );
  END IF;

  -- Lapisan idempotensi kedua di tabel kas. Ini menutup retry yang
  -- receipt-nya hilang/berbeda jalur, tanpa membuat kas kedua.
  SELECT * INTO v_cash
  FROM public.cash_transactions
  WHERE idempotency_key = v_idempotency_key
  FOR UPDATE;

  IF FOUND THEN
    IF v_cash.created_by <> v_actor
       AND public.current_user_role() <> 'developer_admin' THEN
      RAISE EXCEPTION 'action_id sudah dipakai pengguna lain.';
    END IF;
    INSERT INTO public.hub_action_receipts(
      action_id, actor_id, action_type, payload_hash, status,
      entity_type, entity_id, summary, evidence_url,
      expires_at, decided_at
    ) VALUES (
      p_action_id, v_actor, 'record_cash_tx', v_hash, 'executed',
      'cash_transactions', v_cash.id, v_summary, v_evidence_url,
      p_expires_at, NOW()
    );
    INSERT INTO public.audit_logs(
      actor_id, action, entity_type, entity_id, reason, metadata
    ) VALUES (
      v_actor, 'HUB_RECORD_CASH_TX_DUPLICATE', 'cash_transactions', v_cash.id,
      'Transaksi kas nota sudah ada, tidak dibuat ulang: ' ||
        v_category || ' Rp' || p_amount::TEXT,
      JSONB_BUILD_OBJECT(
        'action_id', p_action_id, 'payload_hash', v_hash,
        'source', 'nawak_hub', 'type', 'record_cash_tx',
        'transaction_type', v_type, 'amount', p_amount,
        'approval_status', v_cash.approval_status,
        'reference_number', v_cash.reference_number,
        'evidence_present', v_evidence_url IS NOT NULL
      )
    );
    RETURN JSONB_BUILD_OBJECT(
      'status', 'executed',
      'action_id', p_action_id,
      'entity_id', v_cash.id,
      'duplicate', TRUE,
      'approval_status', v_cash.approval_status,
      'reference_number', v_cash.reference_number
    );
  END IF;

  IF p_expires_at <= NOW() THEN
    INSERT INTO public.hub_action_receipts(
      action_id, actor_id, action_type, payload_hash, status,
      entity_type, entity_id, summary, evidence_url,
      expires_at, decided_at
    ) VALUES (
      p_action_id, v_actor, 'record_cash_tx', v_hash, 'expired',
      'cash_transactions', NULL, v_summary, v_evidence_url,
      p_expires_at, NOW()
    );
    INSERT INTO public.audit_logs(
      actor_id, action, entity_type, entity_id, reason, metadata
    ) VALUES (
      v_actor, 'HUB_RECORD_CASH_TX_EXPIRED', 'cash_transactions', NULL,
      'Usulan kas nota kedaluwarsa: ' || v_category ||
        ' Rp' || p_amount::TEXT,
      JSONB_BUILD_OBJECT(
        'action_id', p_action_id, 'payload_hash', v_hash,
        'source', 'nawak_hub', 'type', 'record_cash_tx',
        'transaction_type', v_type, 'amount', p_amount,
        'evidence_present', v_evidence_url IS NOT NULL
      )
    );
    RETURN JSONB_BUILD_OBJECT(
      'status', 'expired',
      'action_id', p_action_id,
      'entity_id', NULL,
      'duplicate', FALSE,
      'approval_status', NULL,
      'reference_number', v_reference
    );
  END IF;

  -- Konvensi bukti existing di aplikasi adalah [BuktiURL: ...] pada
  -- deskripsi; kolom evidence_url tetap menyimpan URL bersihnya.
  v_stored_description := v_description;
  IF v_evidence_url IS NOT NULL
     AND POSITION('[BuktiURL:' IN v_stored_description) = 0 THEN
    v_stored_description := v_stored_description ||
      ' [BuktiURL: ' || v_evidence_url || ']';
  END IF;

  INSERT INTO public.cash_transactions(
    transaction_date, transaction_type, category, description, amount,
    reference_number, status, approval_status, approved_by, approved_at,
    idempotency_key, evidence_url, created_by
  ) VALUES (
    (p_transaction_date::TIMESTAMP AT TIME ZONE 'Asia/Jakarta'),
    v_type, v_category, v_stored_description, p_amount,
    v_reference, 'posted', v_approval,
    CASE WHEN v_can_approve THEN v_actor ELSE NULL END,
    CASE WHEN v_can_approve THEN NOW() ELSE NULL END,
    v_idempotency_key, v_evidence_url, v_actor
  )
  RETURNING id INTO v_cash_id;

  INSERT INTO public.hub_action_receipts(
    action_id, actor_id, action_type, payload_hash, status,
    entity_type, entity_id, summary, evidence_url,
    expires_at, decided_at
  ) VALUES (
    p_action_id, v_actor, 'record_cash_tx', v_hash, 'executed',
    'cash_transactions', v_cash_id, v_summary, v_evidence_url,
    p_expires_at, NOW()
  );

  INSERT INTO public.audit_logs(
    actor_id, action, entity_type, entity_id, reason, metadata
  ) VALUES (
    v_actor, 'HUB_RECORD_CASH_TX_EXECUTED', 'cash_transactions', v_cash_id,
    'Kas dari foto nota NawakAi disetujui: ' || v_category ||
      ' Rp' || p_amount::TEXT || ' (' || v_approval || ')',
    JSONB_BUILD_OBJECT(
      'action_id', p_action_id, 'payload_hash', v_hash,
      'source', 'nawak_hub', 'type', 'record_cash_tx',
      'transaction_type', v_type, 'amount', p_amount,
      'transaction_date', p_transaction_date,
      'approval_status', v_approval,
      'reference_number', v_reference,
      'evidence_present', v_evidence_url IS NOT NULL
    )
  );

  RETURN JSONB_BUILD_OBJECT(
    'status', 'executed',
    'action_id', p_action_id,
    'entity_id', v_cash_id,
    'duplicate', FALSE,
    'approval_status', v_approval,
    'reference_number', v_reference
  );
END;
$$;

REVOKE ALL ON FUNCTION public.execute_hub_record_cash_tx(
  UUID, TEXT, BIGINT, DATE, TEXT, TEXT, TEXT, TIMESTAMPTZ, TEXT
) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.execute_hub_record_cash_tx(
  UUID, TEXT, BIGINT, DATE, TEXT, TEXT, TEXT, TIMESTAMPTZ, TEXT
) TO authenticated;

-- Tolak usulan kas: receipt + audit, tanpa menulis kas.
-- Usulan yang sudah executed tidak bisa dibatalkan lewat RPC ini.
CREATE OR REPLACE FUNCTION public.reject_hub_record_cash_tx(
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
  IF v_actor IS NULL OR NOT public.hub_can_record_cash() THEN
    RAISE EXCEPTION 'Akses ditolak: foto nota khusus Developer, Pak RT, dan Bendahara RT dengan izin canCash.';
  END IF;
  IF p_action_id IS NULL THEN
    RAISE EXCEPTION 'action_id wajib ada.';
  END IF;
  IF p_expires_at IS NULL OR p_expires_at > NOW() + INTERVAL '20 minutes' THEN
    RAISE EXCEPTION 'expires_at usulan tidak valid.';
  END IF;

  v_hash := ENCODE(SHA256(CONVERT_TO(
    p_action_id::TEXT || '|reject|record_cash_tx|' || v_summary, 'UTF8'
  )), 'hex');
  v_status := CASE
    WHEN p_expires_at <= NOW() THEN 'expired' ELSE 'rejected'
  END;

  PERFORM pg_advisory_xact_lock(HASHTEXT('hub_action:' || p_action_id::TEXT));

  SELECT * INTO v_receipt
  FROM public.hub_action_receipts
  WHERE action_id = p_action_id
  FOR UPDATE;

  IF FOUND THEN
    IF v_receipt.action_type <> 'record_cash_tx' THEN
      RAISE EXCEPTION 'action_id sudah dipakai untuk tipe usulan lain.';
    END IF;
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
    p_action_id, v_actor, 'record_cash_tx', v_hash, v_status,
    'cash_transactions', NULL, v_summary, p_expires_at, NOW()
  );

  INSERT INTO public.audit_logs(
    actor_id, action, entity_type, entity_id, reason, metadata
  ) VALUES (
    v_actor,
    CASE WHEN v_status = 'expired'
      THEN 'HUB_RECORD_CASH_TX_EXPIRED'
      ELSE 'HUB_RECORD_CASH_TX_REJECTED' END,
    'cash_transactions', NULL,
    CASE WHEN v_status = 'expired'
      THEN 'Usulan kas nota kedaluwarsa sebelum diputuskan'
      ELSE 'Usulan kas nota ditolak pengurus' END ||
      CASE WHEN v_summary <> '' THEN ': ' || v_summary ELSE '' END,
    JSONB_BUILD_OBJECT(
      'action_id', p_action_id, 'payload_hash', v_hash,
      'source', 'nawak_hub', 'type', 'record_cash_tx'
    )
  );

  RETURN JSONB_BUILD_OBJECT(
    'status', v_status,
    'action_id', p_action_id,
    'entity_id', NULL,
    'duplicate', FALSE
  );
END;
$$;

REVOKE ALL ON FUNCTION public.reject_hub_record_cash_tx(
  UUID, TIMESTAMPTZ, TEXT
) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.reject_hub_record_cash_tx(
  UUID, TIMESTAMPTZ, TEXT
) TO authenticated;

COMMIT;

-- Verifikasi setelah menjalankan (kedua tenant):
--   SELECT to_regclass('public.hub_action_receipts') AS receipts,
--          to_regprocedure('public.hub_can_record_cash()') AS helper_rpc,
--          to_regprocedure('public.execute_hub_record_cash_tx(uuid,text,bigint,date,text,text,text,timestamptz,text)') AS execute_rpc,
--          to_regprocedure('public.reject_hub_record_cash_tx(uuid,timestamptz,text)') AS reject_rpc;
--   SELECT pg_get_constraintdef(oid) AS action_type_check
--     FROM pg_constraint
--    WHERE conrelid = 'public.hub_action_receipts'::regclass
--      AND conname = 'hub_action_receipts_action_type_check';
--     -- harus memuat create_event dan record_cash_tx
--   SELECT column_name
--     FROM information_schema.columns
--    WHERE table_schema = 'public'
--      AND ((table_name = 'hub_action_receipts' AND column_name = 'evidence_url')
--        OR (table_name = 'cash_transactions' AND column_name IN
--            ('approval_status', 'approved_by', 'approved_at',
--             'idempotency_key', 'evidence_url')))
--    ORDER BY table_name, column_name; -- harus 6 baris
--   SELECT relrowsecurity FROM pg_class
--    WHERE oid = 'public.hub_action_receipts'::regclass; -- harus true
--   SELECT has_function_privilege('anon',
--     'public.execute_hub_record_cash_tx(uuid,text,bigint,date,text,text,text,timestamptz,text)',
--     'EXECUTE') AS anon_execute; -- harus false
