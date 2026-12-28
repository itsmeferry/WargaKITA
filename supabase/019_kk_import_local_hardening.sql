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
--
-- Hotfix adaptif skema lama: tenant yang sudah menjalankan
-- 001_schema.sql punya import_jobs(id, source_name,
-- status preview/confirmed/cancelled/failed, total_records,
-- accepted_records, rejected_records, created_by), sedangkan
-- fase 3c memakai job_id/actor_id/source/status running/completed/
-- partial/failed + hitungan per KK. File ini menyatukan keduanya
-- dengan ADD COLUMN IF NOT EXISTS + backfill dua arah SEBELUM
-- unique index/FK receipt/RPC. Tidak ada DROP TABLE/data; constraint
-- status lama diganti constraint gabungan. Aman untuk tabel belum
-- ada, skema lama 001, skema 019 yang sudah sukses, dan rerun
-- setelah transaksi gagal (jalankan ulang file utuh ini).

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
  ADD COLUMN IF NOT EXISTS actor_id UUID,
  ADD COLUMN IF NOT EXISTS action TEXT,
  ADD COLUMN IF NOT EXISTS entity_type TEXT,
  ADD COLUMN IF NOT EXISTS entity_id UUID,
  ADD COLUMN IF NOT EXISTS reason TEXT,
  ADD COLUMN IF NOT EXISTS metadata JSONB DEFAULT '{}'::jsonb,
  ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT NOW();

-- Tabel baru langsung memakai skema gabungan lama+baru. Bila tabel
-- lama 001 sudah ada, CREATE ini no-op dan ALTER di bawah yang
-- menambahkan kolom fase 3c sebelum apa pun mereferensikan job_id.
CREATE TABLE IF NOT EXISTS public.import_jobs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  job_id UUID NOT NULL UNIQUE,
  actor_id UUID REFERENCES public.profiles(id),
  created_by UUID REFERENCES public.profiles(id),
  source TEXT NOT NULL DEFAULT 'lokal',
  source_name TEXT NOT NULL DEFAULT 'lokal',
  status TEXT NOT NULL DEFAULT 'running'
    CHECK (status IN ('preview', 'confirmed', 'cancelled', 'failed',
                      'running', 'completed', 'partial')),
  total_households INTEGER NOT NULL DEFAULT 0,
  inserted_residents INTEGER NOT NULL DEFAULT 0,
  created_households INTEGER NOT NULL DEFAULT 0,
  failed_households INTEGER NOT NULL DEFAULT 0,
  total_records INTEGER NOT NULL DEFAULT 0,
  accepted_records INTEGER NOT NULL DEFAULT 0,
  rejected_records INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  completed_at TIMESTAMPTZ
);

ALTER TABLE public.import_jobs
  ADD COLUMN IF NOT EXISTS id UUID,
  ADD COLUMN IF NOT EXISTS job_id UUID,
  ADD COLUMN IF NOT EXISTS actor_id UUID,
  ADD COLUMN IF NOT EXISTS created_by UUID,
  ADD COLUMN IF NOT EXISTS source TEXT,
  ADD COLUMN IF NOT EXISTS source_name TEXT,
  ADD COLUMN IF NOT EXISTS status TEXT,
  ADD COLUMN IF NOT EXISTS total_households INTEGER,
  ADD COLUMN IF NOT EXISTS inserted_residents INTEGER,
  ADD COLUMN IF NOT EXISTS created_households INTEGER,
  ADD COLUMN IF NOT EXISTS failed_households INTEGER,
  ADD COLUMN IF NOT EXISTS total_records INTEGER,
  ADD COLUMN IF NOT EXISTS accepted_records INTEGER,
  ADD COLUMN IF NOT EXISTS rejected_records INTEGER,
  ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS completed_at TIMESTAMPTZ;

-- Backfill dua arah tanpa menimpa nilai yang sudah ada. Dua UPDATE
-- karena RHS UPDATE membaca nilai baris lama.
UPDATE public.import_jobs SET
  job_id = COALESCE(job_id, id, gen_random_uuid()),
  actor_id = COALESCE(actor_id, created_by),
  source = COALESCE(NULLIF(TRIM(source), ''),
                    NULLIF(TRIM(source_name), ''), 'lokal'),
  source_name = COALESCE(NULLIF(TRIM(source_name), ''),
                         NULLIF(TRIM(source), ''), 'lokal'),
  status = COALESCE(NULLIF(TRIM(status), ''), 'failed'),
  total_households = COALESCE(total_households, total_records, 0),
  inserted_residents = COALESCE(inserted_residents, accepted_records, 0),
  created_households = COALESCE(created_households, 0),
  failed_households = COALESCE(failed_households, rejected_records, 0),
  total_records = COALESCE(total_records, total_households, 0),
  accepted_records = COALESCE(accepted_records, inserted_residents, 0),
  rejected_records = COALESCE(rejected_records, failed_households, 0),
  created_at = COALESCE(created_at, updated_at, completed_at, NOW()),
  updated_at = COALESCE(updated_at, completed_at, created_at, NOW());
UPDATE public.import_jobs SET
  id = COALESCE(id, job_id),
  created_by = COALESCE(created_by, actor_id),
  created_at = COALESCE(created_at, NOW()),
  updated_at = COALESCE(updated_at, created_at, NOW());

-- Check status lama 001 menolak running/completed/partial. Ganti
-- semua check status yang belum mengenal status fase 3c dengan satu
-- constraint gabungan; status lama tetap sah. NOT VALID agar baris
-- legacy berstatus tak dikenal tidak menggagalkan migration, baris
-- baru/berubah tetap diperiksa.
DO $$
DECLARE
  c RECORD;
BEGIN
  FOR c IN
    SELECT conname
    FROM pg_constraint
    WHERE conrelid = 'public.import_jobs'::regclass
      AND contype = 'c'
      AND pg_get_constraintdef(oid) ILIKE '%status%'
      AND NOT (pg_get_constraintdef(oid) ILIKE '%running%'
               AND pg_get_constraintdef(oid) ILIKE '%partial%')
  LOOP
    EXECUTE format(
      'ALTER TABLE public.import_jobs DROP CONSTRAINT %I', c.conname);
  END LOOP;
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conrelid = 'public.import_jobs'::regclass
      AND conname = 'import_jobs_status_check_v2'
  ) THEN
    ALTER TABLE public.import_jobs
      ADD CONSTRAINT import_jobs_status_check_v2
      CHECK (status IN ('preview', 'confirmed', 'cancelled', 'failed',
                        'running', 'completed', 'partial'))
      NOT VALID;
  END IF;
END $$;

ALTER TABLE public.import_jobs
  ALTER COLUMN id SET DEFAULT gen_random_uuid(),
  ALTER COLUMN source SET DEFAULT 'lokal',
  ALTER COLUMN source_name SET DEFAULT 'lokal',
  ALTER COLUMN status SET DEFAULT 'running',
  ALTER COLUMN total_households SET DEFAULT 0,
  ALTER COLUMN inserted_residents SET DEFAULT 0,
  ALTER COLUMN created_households SET DEFAULT 0,
  ALTER COLUMN failed_households SET DEFAULT 0,
  ALTER COLUMN total_records SET DEFAULT 0,
  ALTER COLUMN accepted_records SET DEFAULT 0,
  ALTER COLUMN rejected_records SET DEFAULT 0,
  ALTER COLUMN created_at SET DEFAULT NOW(),
  ALTER COLUMN updated_at SET DEFAULT NOW();

-- NOT NULL hanya bila backfill memang lengkap; baris legacy tanpa
-- actor tidak dihapus dan tidak menggagalkan migration.
DO $$
DECLARE
  col TEXT;
  has_null BOOLEAN;
BEGIN
  FOREACH col IN ARRAY ARRAY[
    'job_id', 'actor_id', 'created_by', 'source', 'source_name',
    'status', 'total_households', 'inserted_residents',
    'created_households', 'failed_households', 'total_records',
    'accepted_records', 'rejected_records', 'created_at', 'updated_at'
  ] LOOP
    EXECUTE format(
      'SELECT EXISTS (SELECT 1 FROM public.import_jobs WHERE %I IS NULL)',
      col) INTO has_null;
    IF NOT has_null THEN
      EXECUTE format(
        'ALTER TABLE public.import_jobs ALTER COLUMN %I SET NOT NULL', col);
    END IF;
  END LOOP;
END $$;

-- ON CONFLICT (job_id) dan FK receipt butuh job_id unik. Duplikat
-- lama tidak dihapus diam-diam: berhenti dengan pesan jelas.
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM public.import_jobs
    WHERE job_id IS NOT NULL
    GROUP BY job_id HAVING COUNT(*) > 1
  ) THEN
    RAISE EXCEPTION
      'import_jobs.job_id duplikat; rapikan manual sebelum migration 019.';
  END IF;
END $$;
CREATE UNIQUE INDEX IF NOT EXISTS idx_import_jobs_job_id_unique
  ON public.import_jobs (job_id);

-- FK actor/created_by bila kolom baru ditambahkan ke tabel lama.
-- NOT VALID: baris legacy yatim tidak menggagalkan migration,
-- insert/update baru tetap dijaga FK.
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conrelid = 'public.import_jobs'::regclass
      AND conname = 'import_jobs_actor_id_fkey'
  ) AND NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conrelid = 'public.import_jobs'::regclass
      AND contype = 'f'
      AND pg_get_constraintdef(oid) ILIKE '%actor_id%profiles%'
  ) THEN
    ALTER TABLE public.import_jobs
      ADD CONSTRAINT import_jobs_actor_id_fkey
      FOREIGN KEY (actor_id) REFERENCES public.profiles(id) NOT VALID;
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conrelid = 'public.import_jobs'::regclass
      AND conname = 'import_jobs_created_by_fkey'
  ) AND NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conrelid = 'public.import_jobs'::regclass
      AND contype = 'f'
      AND pg_get_constraintdef(oid) ILIKE '%created_by%profiles%'
  ) THEN
    ALTER TABLE public.import_jobs
      ADD CONSTRAINT import_jobs_created_by_fkey
      FOREIGN KEY (created_by) REFERENCES public.profiles(id) NOT VALID;
  END IF;
END $$;

-- Receipt baru setelah job_id terbukti ada + unik.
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

ALTER TABLE public.import_job_households
  ADD COLUMN IF NOT EXISTS job_id UUID,
  ADD COLUMN IF NOT EXISTS household_number TEXT,
  ADD COLUMN IF NOT EXISTS actor_id UUID,
  ADD COLUMN IF NOT EXISTS payload_hash TEXT,
  ADD COLUMN IF NOT EXISTS status TEXT,
  ADD COLUMN IF NOT EXISTS household_id UUID,
  ADD COLUMN IF NOT EXISTS household_created BOOLEAN,
  ADD COLUMN IF NOT EXISTS inserted_count INTEGER,
  ADD COLUMN IF NOT EXISTS error_message TEXT,
  ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ;

UPDATE public.import_job_households SET
  payload_hash = COALESCE(NULLIF(TRIM(payload_hash), ''), 'legacy'),
  status = COALESCE(NULLIF(TRIM(status), ''), 'failed'),
  household_created = COALESCE(household_created, FALSE),
  inserted_count = COALESCE(inserted_count, 0),
  created_at = COALESCE(created_at, updated_at, NOW()),
  updated_at = COALESCE(updated_at, created_at, NOW());

DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM public.import_job_households
    WHERE job_id IS NOT NULL AND household_number IS NOT NULL
    GROUP BY job_id, household_number HAVING COUNT(*) > 1
  ) THEN
    RAISE EXCEPTION
      'import_job_households job_id+household_number duplikat; rapikan manual sebelum migration 019.';
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conrelid = 'public.import_job_households'::regclass
      AND contype = 'f'
      AND pg_get_constraintdef(oid) ILIKE '%job_id%import_jobs%'
  ) THEN
    ALTER TABLE public.import_job_households
      ADD CONSTRAINT import_job_households_job_id_fkey
      FOREIGN KEY (job_id) REFERENCES public.import_jobs(job_id)
      ON DELETE CASCADE NOT VALID;
  END IF;
END $$;
CREATE UNIQUE INDEX IF NOT EXISTS idx_import_job_households_job_kk_unique
  ON public.import_job_households (job_id, household_number);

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
  v_job_actor UUID;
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

  -- Isi kolom lama+baru sekaligus agar NOT NULL skema 001
  -- (source_name/created_by/status) dan fase 3c sama-sama terpenuhi.
  INSERT INTO public.import_jobs(
    job_id, id, actor_id, created_by, source, source_name, status)
  VALUES (
    p_job_id, p_job_id, v_actor, v_actor,
    COALESCE(NULLIF(v_source, ''), 'lokal'),
    COALESCE(NULLIF(v_source, ''), 'lokal'),
    'running')
  ON CONFLICT (job_id) DO UPDATE SET
    actor_id = COALESCE(import_jobs.actor_id, EXCLUDED.actor_id),
    created_by = COALESCE(import_jobs.created_by, EXCLUDED.created_by),
    source = COALESCE(NULLIF(TRIM(import_jobs.source), ''),
                      EXCLUDED.source),
    source_name = COALESCE(NULLIF(TRIM(import_jobs.source_name), ''),
                           EXCLUDED.source_name),
    updated_at = NOW();

  SELECT COALESCE(actor_id, created_by) INTO v_job_actor
  FROM public.import_jobs WHERE job_id = p_job_id;
  IF v_job_actor IS NOT NULL AND v_job_actor <> v_actor
     AND public.current_user_role() <> 'developer_admin' THEN
    RAISE EXCEPTION 'Job impor ini milik pengguna lain.'
      USING ERRCODE = '42501';
  END IF;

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
    total_records = (SELECT COUNT(*) FROM public.import_job_households WHERE job_id = p_job_id),
    accepted_records = (SELECT COALESCE(SUM(inserted_count), 0) FROM public.import_job_households WHERE job_id = p_job_id AND status = 'executed'),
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
  IF COALESCE(v_job.actor_id, v_job.created_by) IS NOT NULL
     AND COALESCE(v_job.actor_id, v_job.created_by) <> v_actor
     AND public.current_user_role() <> 'developer_admin' THEN
    RAISE EXCEPTION 'Job impor ini milik pengguna lain.' USING ERRCODE = '42501';
  END IF;
  UPDATE public.import_jobs SET
    failed_households = GREATEST(failed_households, COALESCE(p_failed_households, 0)),
    rejected_records = GREATEST(rejected_records, COALESCE(p_failed_households, 0)),
    total_households = (SELECT COUNT(*) FROM public.import_job_households WHERE job_id = p_job_id),
    total_records = (SELECT COUNT(*) FROM public.import_job_households WHERE job_id = p_job_id),
    inserted_residents = (SELECT COALESCE(SUM(inserted_count), 0) FROM public.import_job_households WHERE job_id = p_job_id AND status = 'executed'),
    accepted_records = (SELECT COALESCE(SUM(inserted_count), 0) FROM public.import_job_households WHERE job_id = p_job_id AND status = 'executed'),
    created_households = (SELECT COUNT(*) FROM public.import_job_households WHERE job_id = p_job_id AND household_created),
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
--   SELECT column_name FROM information_schema.columns
--    WHERE table_schema = 'public' AND table_name = 'import_jobs'
--      AND column_name IN ('id', 'job_id', 'actor_id', 'created_by',
--                          'source', 'source_name', 'status')
--    ORDER BY column_name; -- 7 kolom lama+baru
--   SELECT COUNT(*) AS job_id_kosong FROM public.import_jobs
--    WHERE job_id IS NULL; -- harus 0
--   SELECT relrowsecurity FROM pg_class
--    WHERE oid IN ('public.import_jobs'::regclass,
--                  'public.import_job_households'::regclass); -- true, true
--   SELECT has_function_privilege('anon',
--     'public.execute_kk_import(uuid,jsonb,jsonb,text)', 'EXECUTE')
--     AS anon_exec; -- harus false
--   SELECT has_function_privilege('authenticated',
--     'public.execute_kk_import(uuid,jsonb,jsonb,text)', 'EXECUTE')
--     AS auth_exec; -- harus true
