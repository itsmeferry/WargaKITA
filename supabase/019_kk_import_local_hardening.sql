-- WargaKITA — Migration 019
-- Hub fase 3c: impor KK lokal dikeraskan. Jalankan setelah 018 di
-- KEDUA tenant (RT 17 lalu RT 15). Aman dijalankan berulang
-- (idempotent). Tidak mengubah/menghapus data existing.
--
-- Prinsip: NIK/data KK tidak dikirim ke NawakAi master. Klien membaca
-- file lokal, menampilkan pratinjau edit/hapus + tanda duplikat, lalu
-- mengeksekusi per KK lewat RPC di bawah dengan JWT user tenant ini.
-- Satu panggilan = satu KK = satu transaksi: household + residents +
-- receipt import_job_households + audit_logs. KK gagal tidak
-- setengah masuk; KK lain tetap bisa jalan dan dilaporkan jujur.
-- Idempotency: job_id + household_number unik di receipt; retry /
-- dobel klik / dua perangkat mengembalikan hasil lama.
-- Permission server-side sempit: developer_admin/pak_rt/wakil_rt
-- + canAddWarga. Audit hanya hitungan, tanpa NIK/nama.

BEGIN;

CREATE EXTENSION IF NOT EXISTS pgcrypto;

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

CREATE TABLE IF NOT EXISTS public.import_jobs (
  job_id UUID PRIMARY KEY,
  actor_id UUID NOT NULL REFERENCES public.profiles(id),
  source TEXT NOT NULL DEFAULT 'lokal',
  status TEXT NOT NULL DEFAULT 'running'
    CHECK (status IN ('running', 'completed', 'partial', 'failed')),
  total_households INTEGER NOT NULL DEFAULT 0,
  inserted_residents INTEGER NOT NULL DEFAULT 0,
  created_households INTEGER NOT NULL DEFAULT 0,
  failed_households INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  completed_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS public.import_job_households (
  job_id UUID NOT NULL REFERENCES public.import_jobs(job_id) ON DELETE CASCADE,
  household_number TEXT NOT NULL CHECK (household_number ~ '^[0-9]{16}$'),
  actor_id UUID NOT NULL REFERENCES public.profiles(id),
  payload_hash TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('executed', 'failed')),
  household_id UUID,
  household_created BOOLEAN NOT NULL DEFAULT FALSE,
  inserted_count INTEGER NOT NULL DEFAULT 0,
  error_message TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (job_id, household_number)
);

CREATE INDEX IF NOT EXISTS idx_import_jobs_actor_created
  ON public.import_jobs (actor_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_import_job_households_status
  ON public.import_job_households (status, created_at DESC);

ALTER TABLE public.import_jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.import_job_households ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "read_import_jobs" ON public.import_jobs;
CREATE POLICY "read_import_jobs" ON public.import_jobs
  FOR SELECT
  USING (
    actor_id = auth.uid()
    OR public.current_user_role() IN ('developer_admin', 'pak_rt', 'wakil_rt')
  );
DROP POLICY IF EXISTS "read_import_job_households" ON public.import_job_households;
CREATE POLICY "read_import_job_households" ON public.import_job_households
  FOR SELECT
  USING (
    actor_id = auth.uid()
    OR public.current_user_role() IN ('developer_admin', 'pak_rt', 'wakil_rt')
  );

REVOKE ALL ON TABLE public.import_jobs FROM PUBLIC, anon, authenticated;
REVOKE ALL ON TABLE public.import_job_households FROM PUBLIC, anon, authenticated;
GRANT SELECT ON TABLE public.import_jobs TO authenticated;
GRANT SELECT ON TABLE public.import_job_households TO authenticated;

CREATE OR REPLACE FUNCTION public.can_import_kk()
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
  RETURN public.user_has_permission('canAddWarga');
END;
$$;
REVOKE ALL ON FUNCTION public.can_import_kk() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.can_import_kk() TO authenticated;

-- Eksekusi satu KK secara atomik. Return JSONB
-- {status, job_id, household_id, household_created, inserted_count,
--  duplicate}. Validasi gagal = exception, seluruh KK batal.
CREATE OR REPLACE FUNCTION public.execute_kk_import(
  p_job_id UUID,
  p_household JSONB,
  p_residents JSONB,
  p_source TEXT DEFAULT 'lokal'
) RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_actor UUID := auth.uid();
  v_kk TEXT := TRIM(COALESCE(p_household->>'household_number', ''));
  v_address TEXT := TRIM(COALESCE(p_household->>'address', ''));
  v_status TEXT := TRIM(COALESCE(p_household->>'residence_status', 'Permanen'));
  v_source TEXT := LEFT(TRIM(COALESCE(p_source, 'lokal')), 40);
  v_hash TEXT;
  v_receipt public.import_job_households%ROWTYPE;
  v_household_id UUID;
  v_created BOOLEAN := FALSE;
  v_inserted INTEGER := 0;
  v_head_id UUID;
  r JSONB;
  v_nik TEXT;
  v_name TEXT;
  v_dob DATE;
BEGIN
  IF v_actor IS NULL OR NOT public.can_import_kk() THEN
    RAISE EXCEPTION 'Impor KK hanya untuk Developer, Pak RT, dan Wakil RT aktif.'
      USING ERRCODE = '42501';
  END IF;
  IF p_job_id IS NULL THEN
    RAISE EXCEPTION 'job_id wajib ada.' USING ERRCODE = '22023';
  END IF;
  IF v_kk !~ '^[0-9]{16}$' THEN
    RAISE EXCEPTION 'Nomor KK harus 16 digit.' USING ERRCODE = '22023';
  END IF;
  IF v_status NOT IN ('Permanen', 'Kontrak', 'Kost') THEN
    v_status := 'Permanen';
  END IF;
  IF p_residents IS NULL OR jsonb_typeof(p_residents) <> 'array'
     OR jsonb_array_length(p_residents) < 1
     OR jsonb_array_length(p_residents) > 50 THEN
    RAISE EXCEPTION 'Anggota KK harus 1-50 baris.' USING ERRCODE = '22023';
  END IF;

  v_hash := encode(sha256(convert_to(
    v_kk || '|' || COALESCE(p_residents::text, ''), 'UTF8')), 'hex');

  -- Serialisasi job+KK dan tiap NIK agar dua perangkat tidak balapan.
  PERFORM pg_advisory_xact_lock(hashtextextended(p_job_id::text || ':' || v_kk, 0));
  PERFORM pg_advisory_xact_lock(hashtextextended('kk:' || v_kk, 0));

  INSERT INTO public.import_jobs(job_id, actor_id, source)
  VALUES (p_job_id, v_actor, COALESCE(NULLIF(v_source, ''), 'lokal'))
  ON CONFLICT (job_id) DO NOTHING;

  SELECT * INTO v_receipt
  FROM public.import_job_households
  WHERE job_id = p_job_id AND household_number = v_kk
  FOR UPDATE;
  IF FOUND AND v_receipt.status = 'executed' THEN
    RETURN jsonb_build_object(
      'status', 'executed', 'job_id', p_job_id,
      'household_id', v_receipt.household_id,
      'household_created', v_receipt.household_created,
      'inserted_count', v_receipt.inserted_count,
      'duplicate', TRUE);
  END IF;

  -- Validasi semua anggota SEBELUM insert apa pun.
  FOR r IN SELECT value FROM jsonb_array_elements(p_residents) LOOP
    v_name := TRIM(COALESCE(r->>'full_name', ''));
    v_nik := NULLIF(TRIM(COALESCE(r->>'nik', '')), '');
    IF v_name = '' THEN
      RAISE EXCEPTION 'Nama anggota KK kosong.' USING ERRCODE = '22023';
    END IF;
    IF v_nik IS NOT NULL THEN
      IF v_nik !~ '^[0-9]{16}$' OR v_nik ~ '^([0-9])\1{15}$' THEN
        RAISE EXCEPTION 'NIK anggota tidak valid (harus 16 digit).'
          USING ERRCODE = '22023';
      END IF;
      PERFORM pg_advisory_xact_lock(hashtextextended('nik:' || v_nik, 0));
      IF EXISTS (SELECT 1 FROM public.residents WHERE TRIM(COALESCE(nik, '')) = v_nik) THEN
        RAISE EXCEPTION 'NIK sudah terdaftar di WargaKITA.'
          USING ERRCODE = '23505';
      END IF;
      IF (SELECT COUNT(*) FROM jsonb_array_elements(p_residents) x
          WHERE TRIM(COALESCE(x->>'nik', '')) = v_nik) > 1 THEN
        RAISE EXCEPTION 'NIK ganda di dalam KK ini.' USING ERRCODE = '23505';
      END IF;
    END IF;
    IF NULLIF(TRIM(COALESCE(r->>'birth_date', '')), '') IS NOT NULL THEN
      BEGIN
        v_dob := (r->>'birth_date')::date;
      EXCEPTION WHEN OTHERS THEN
        RAISE EXCEPTION 'Tanggal lahir anggota tidak valid.' USING ERRCODE = '22023';
      END;
      IF v_dob > CURRENT_DATE THEN
        RAISE EXCEPTION 'Tanggal lahir anggota masa depan.' USING ERRCODE = '22023';
      END IF;
      IF EXISTS (
        SELECT 1 FROM public.residents
        WHERE LOWER(TRIM(full_name)) = LOWER(v_name) AND birth_date = v_dob
      ) THEN
        RAISE EXCEPTION 'Nama + tanggal lahir sudah terdaftar.'
          USING ERRCODE = '23505';
      END IF;
    END IF;
  END LOOP;

  SELECT id INTO v_household_id
  FROM public.households
  WHERE TRIM(COALESCE(household_number, '')) = v_kk
  LIMIT 1;
  IF v_household_id IS NULL THEN
    INSERT INTO public.households(household_number, address, residence_status, is_active)
    VALUES (v_kk, NULLIF(v_address, ''), v_status, TRUE)
    RETURNING id INTO v_household_id;
    v_created := TRUE;
  END IF;

  FOR r IN SELECT value FROM jsonb_array_elements(p_residents) LOOP
    INSERT INTO public.residents(
      household_id, nik, full_name, birth_place, birth_date,
      gender, religion, family_relationship, phone, is_active)
    VALUES (
      v_household_id,
      NULLIF(TRIM(COALESCE(r->>'nik', '')), ''),
      TRIM(r->>'full_name'),
      NULLIF(TRIM(COALESCE(r->>'birth_place', '')), ''),
      NULLIF(TRIM(COALESCE(r->>'birth_date', '')), '')::date,
      CASE WHEN TRIM(COALESCE(r->>'gender', '')) = 'Perempuan'
           THEN 'Perempuan' ELSE 'Laki-laki' END,
      COALESCE(NULLIF(TRIM(COALESCE(r->>'religion', '')), ''), 'Islam'),
      COALESCE(NULLIF(TRIM(COALESCE(r->>'family_relationship', '')), ''), 'Lainnya'),
      NULLIF(TRIM(COALESCE(r->>'phone', '')), ''),
      TRUE)
    RETURNING id INTO v_head_id;
    v_inserted := v_inserted + 1;
    IF TRIM(COALESCE(r->>'family_relationship', '')) = 'Kepala Keluarga' THEN
      UPDATE public.households SET head_resident_id = v_head_id
      WHERE id = v_household_id;
    END IF;
  END LOOP;

  INSERT INTO public.import_job_households(
    job_id, household_number, actor_id, payload_hash, status,
    household_id, household_created, inserted_count)
  VALUES (p_job_id, v_kk, v_actor, v_hash, 'executed',
          v_household_id, v_created, v_inserted)
  ON CONFLICT (job_id, household_number) DO UPDATE SET
    payload_hash = EXCLUDED.payload_hash, status = 'executed',
    household_id = EXCLUDED.household_id,
    household_created = EXCLUDED.household_created,
    inserted_count = EXCLUDED.inserted_count,
    error_message = NULL, updated_at = NOW();

  UPDATE public.import_jobs SET
    total_households = (SELECT COUNT(*) FROM public.import_job_households WHERE job_id = p_job_id),
    inserted_residents = (SELECT COALESCE(SUM(inserted_count), 0) FROM public.import_job_households WHERE job_id = p_job_id AND status = 'executed'),
    created_households = (SELECT COUNT(*) FROM public.import_job_households WHERE job_id = p_job_id AND household_created),
    updated_at = NOW()
  WHERE job_id = p_job_id;

  INSERT INTO public.audit_logs(actor_id, action, entity_type, entity_id, reason, metadata)
  VALUES (v_actor, 'kk_import_execute', 'households', v_household_id,
          'Impor KK lokal atomik per KK',
          jsonb_build_object('job_id', p_job_id, 'source', v_source,
            'inserted_count', v_inserted, 'household_created', v_created));

  RETURN jsonb_build_object(
    'status', 'executed', 'job_id', p_job_id,
    'household_id', v_household_id, 'household_created', v_created,
    'inserted_count', v_inserted, 'duplicate', FALSE);
END;
$$;
REVOKE ALL ON FUNCTION public.execute_kk_import(UUID, JSONB, JSONB, TEXT) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.execute_kk_import(UUID, JSONB, JSONB, TEXT) TO authenticated;

CREATE OR REPLACE FUNCTION public.complete_kk_import_job(p_job_id UUID, p_failed_households INTEGER DEFAULT 0)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_actor UUID := auth.uid();
  v_job public.import_jobs%ROWTYPE;
BEGIN
  IF v_actor IS NULL OR NOT public.can_import_kk() THEN
    RAISE EXCEPTION 'Impor KK hanya untuk Developer, Pak RT, dan Wakil RT aktif.'
      USING ERRCODE = '42501';
  END IF;
  SELECT * INTO v_job FROM public.import_jobs WHERE job_id = p_job_id FOR UPDATE;
  IF NOT FOUND THEN
    RETURN jsonb_build_object('status', 'not_found', 'job_id', p_job_id);
  END IF;
  IF v_job.actor_id <> v_actor
     AND public.current_user_role() <> 'developer_admin' THEN
    RAISE EXCEPTION 'Job impor ini milik pengguna lain.' USING ERRCODE = '42501';
  END IF;
  UPDATE public.import_jobs SET
    failed_households = GREATEST(failed_households, COALESCE(p_failed_households, 0)),
    status = CASE WHEN GREATEST(failed_households, COALESCE(p_failed_households, 0)) > 0 THEN 'partial' ELSE 'completed' END,
    completed_at = NOW(), updated_at = NOW()
  WHERE job_id = p_job_id
  RETURNING * INTO v_job;
  INSERT INTO public.audit_logs(actor_id, action, entity_type, entity_id, reason, metadata)
  VALUES (v_actor, 'kk_import_complete', 'import_jobs', NULL,
          'Job impor KK lokal selesai',
          jsonb_build_object('job_id', p_job_id, 'status', v_job.status,
            'inserted_residents', v_job.inserted_residents,
            'created_households', v_job.created_households));
  RETURN jsonb_build_object('status', v_job.status, 'job_id', p_job_id,
    'inserted_residents', v_job.inserted_residents,
    'created_households', v_job.created_households);
END;
$$;
REVOKE ALL ON FUNCTION public.complete_kk_import_job(UUID, INTEGER) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.complete_kk_import_job(UUID, INTEGER) TO authenticated;

COMMIT;

-- Verifikasi (jalankan terpisah, hasil diharapkan):
--   SELECT to_regclass('public.import_jobs') AS jobs,
--          to_regclass('public.import_job_households') AS receipts;
--   SELECT relrowsecurity FROM pg_class
--    WHERE oid IN ('public.import_jobs'::regclass,
--                  'public.import_job_households'::regclass); -- true, true
--   SELECT has_function_privilege('anon',
--     'public.execute_kk_import(uuid,jsonb,jsonb,text)', 'EXECUTE')
--     AS anon_exec; -- harus false
--   SELECT has_function_privilege('authenticated',
--     'public.execute_kk_import(uuid,jsonb,jsonb,text)', 'EXECUTE')
--     AS auth_exec; -- harus true
