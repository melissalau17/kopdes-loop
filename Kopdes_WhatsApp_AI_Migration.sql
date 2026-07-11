-- Kopdes WhatsApp AI: safe read/update layer, soft-delete, audit, and gamification
-- Target: PostgreSQL database containing the hackathon_2026 public tables.
-- Review, backup, then execute once before importing the n8n workflow.

BEGIN;

-- ---------------------------------------------------------------------------
-- 1. Extend existing tables without deleting existing data
-- ---------------------------------------------------------------------------
ALTER TABLE public.akun_bank_koperasi
  ADD COLUMN IF NOT EXISTS nomor_rekening text,
  ADD COLUMN IF NOT EXISTS status_akun text DEFAULT 'AKTIF',
  ADD COLUMN IF NOT EXISTS dinonaktifkan_pada timestamp without time zone;

ALTER TABLE public.anggota_koperasi
  ADD COLUMN IF NOT EXISTS nomor_hp text;

ALTER TABLE public.produk_koperasi
  ADD COLUMN IF NOT EXISTS status_produk text DEFAULT 'AKTIF';

ALTER TABLE public.inventaris_produk
  ADD COLUMN IF NOT EXISTS status_inventaris text DEFAULT 'AKTIF';

-- Existing records should remain usable after migration.
UPDATE public.akun_bank_koperasi
SET status_akun = 'AKTIF'
WHERE status_akun IS NULL;

UPDATE public.produk_koperasi
SET status_produk = 'AKTIF'
WHERE status_produk IS NULL;

UPDATE public.inventaris_produk
SET status_inventaris = 'AKTIF'
WHERE status_inventaris IS NULL;

-- ---------------------------------------------------------------------------
-- 2. Identity, audit, conversation log, and gamification
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.identitas_whatsapp (
  identitas_ref text PRIMARY KEY,
  koperasi_ref text NOT NULL,
  actor_type text NOT NULL,
  actor_ref text,
  nama text,
  nomor_hp text NOT NULL UNIQUE,
  role text NOT NULL DEFAULT 'VIEWER',
  can_read boolean NOT NULL DEFAULT true,
  can_write boolean NOT NULL DEFAULT false,
  status text NOT NULL DEFAULT 'AKTIF',
  dibuat_pada timestamp without time zone NOT NULL DEFAULT now(),
  diperbarui_pada timestamp without time zone NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_identitas_whatsapp_koperasi
  ON public.identitas_whatsapp(koperasi_ref);

CREATE TABLE IF NOT EXISTS public.audit_log_koperasi (
  audit_ref text PRIMARY KEY,
  koperasi_ref text NOT NULL,
  actor_type text,
  actor_ref text,
  nomor_hp text,
  action text NOT NULL,
  table_name text,
  record_ref text,
  old_data jsonb,
  new_data jsonb,
  dibuat_pada timestamp without time zone NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_audit_log_koperasi_time
  ON public.audit_log_koperasi(koperasi_ref, dibuat_pada DESC);

CREATE TABLE IF NOT EXISTS public.ledger_poin_koperasi (
  ledger_ref text PRIMARY KEY,
  koperasi_ref text NOT NULL,
  identitas_ref text,
  actor_ref text,
  kode_aktivitas text NOT NULL,
  poin integer NOT NULL,
  referensi_record text,
  keterangan text,
  dibuat_pada timestamp without time zone NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_ledger_poin_actor
  ON public.ledger_poin_koperasi(koperasi_ref, actor_ref, dibuat_pada DESC);

CREATE TABLE IF NOT EXISTS public.log_percakapan_whatsapp (
  log_ref text PRIMARY KEY,
  koperasi_ref text,
  nomor_hp text NOT NULL,
  actor_ref text,
  pesan text,
  jawaban text,
  intent text,
  dibuat_pada timestamp without time zone NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_log_percakapan_whatsapp_time
  ON public.log_percakapan_whatsapp(nomor_hp, dibuat_pada DESC);

-- Sequence for barang_keluar_produk.__row_id, because the dump has no default sequence.
CREATE SEQUENCE IF NOT EXISTS public.wa_barang_keluar_row_id_seq;
SELECT setval(
  'public.wa_barang_keluar_row_id_seq',
  GREATEST(COALESCE((SELECT MAX(__row_id) FROM public.barang_keluar_produk), 0), 1),
  true
);
ALTER TABLE public.barang_keluar_produk
  ALTER COLUMN __row_id SET DEFAULT nextval('public.wa_barang_keluar_row_id_seq');

-- ---------------------------------------------------------------------------
-- 3. Utility functions
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.wa_norm_phone(p_phone text)
RETURNS text
LANGUAGE plpgsql
IMMUTABLE
AS $$
DECLARE
  v text;
BEGIN
  v := regexp_replace(COALESCE(p_phone, ''), '[^0-9]', '', 'g');
  IF v LIKE '0%' THEN
    v := '62' || substr(v, 2);
  ELSIF v LIKE '8%' THEN
    v := '62' || v;
  END IF;
  RETURN v;
END;
$$;

CREATE OR REPLACE FUNCTION public.wa_make_ref(p_prefix text)
RETURNS text
LANGUAGE sql
VOLATILE
AS $$
  SELECT upper(COALESCE(p_prefix, 'REF')) || '-' || upper(substr(md5(random()::text || clock_timestamp()::text), 1, 12));
$$;

CREATE OR REPLACE FUNCTION public.wa_safe_numeric(p_value text, p_default numeric DEFAULT NULL)
RETURNS numeric
LANGUAGE plpgsql
IMMUTABLE
AS $$
BEGIN
  IF p_value IS NULL OR btrim(p_value) = '' THEN
    RETURN p_default;
  END IF;
  RETURN p_value::numeric;
EXCEPTION WHEN others THEN
  RETURN p_default;
END;
$$;

CREATE OR REPLACE FUNCTION public.wa_identity_normalize()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.nomor_hp := public.wa_norm_phone(NEW.nomor_hp);
  NEW.diperbarui_pada := now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_identitas_whatsapp_normalize ON public.identitas_whatsapp;
CREATE TRIGGER trg_identitas_whatsapp_normalize
BEFORE INSERT OR UPDATE OF nomor_hp, role, status, can_read, can_write
ON public.identitas_whatsapp
FOR EACH ROW EXECUTE FUNCTION public.wa_identity_normalize();

-- Populate only plausible full phone numbers; masked 4-digit samples are deliberately skipped.
INSERT INTO public.identitas_whatsapp
  (identitas_ref, koperasi_ref, actor_type, actor_ref, nama, nomor_hp, role, can_read, can_write, status)
SELECT
  public.wa_make_ref('WID'), p.koperasi_ref, 'PENGURUS', p.pengurus_ref, p.nama,
  public.wa_norm_phone(p.no_hp),
  upper(COALESCE(NULLIF(p.jabatan, ''), NULLIF(p.status, ''), 'PENGURUS')),
  true, true, 'AKTIF'
FROM public.pengurus_koperasi p
WHERE length(public.wa_norm_phone(p.no_hp)) >= 10
ON CONFLICT (nomor_hp) DO NOTHING;

INSERT INTO public.identitas_whatsapp
  (identitas_ref, koperasi_ref, actor_type, actor_ref, nama, nomor_hp, role, can_read, can_write, status)
SELECT
  public.wa_make_ref('WID'), k.koperasi_ref, 'KARYAWAN', k.karyawan_ref, k.nama,
  public.wa_norm_phone(k.nomor_hp_karyawan),
  upper(COALESCE(NULLIF(k.jabatan, ''), 'KARYAWAN')),
  true, false, 'AKTIF'
FROM public.karyawan_koperasi k
WHERE length(public.wa_norm_phone(k.nomor_hp_karyawan)) >= 10
ON CONFLICT (nomor_hp) DO NOTHING;

CREATE OR REPLACE FUNCTION public.wa_resolve_identity(p_phone text)
RETURNS TABLE (
  found boolean,
  identitas_ref text,
  koperasi_ref text,
  actor_type text,
  actor_ref text,
  nama text,
  role text,
  can_read boolean,
  can_write boolean,
  status text
)
LANGUAGE sql
STABLE
AS $$
WITH phone AS (
  SELECT public.wa_norm_phone(p_phone) AS nomor
), candidates AS (
  SELECT 1 AS priority, true AS found,
         i.identitas_ref, i.koperasi_ref, i.actor_type, i.actor_ref, i.nama,
         i.role, i.can_read, i.can_write, i.status
  FROM public.identitas_whatsapp i, phone p
  WHERE i.nomor_hp = p.nomor AND upper(i.status) = 'AKTIF'

  UNION ALL

  SELECT 2, true,
         NULL::text, p.koperasi_ref, 'PENGURUS', p.pengurus_ref, p.nama,
         upper(COALESCE(NULLIF(p.jabatan, ''), NULLIF(p.status, ''), 'PENGURUS')),
         true, true, 'AKTIF'
  FROM public.pengurus_koperasi p, phone f
  WHERE public.wa_norm_phone(p.no_hp) = f.nomor
    AND length(f.nomor) >= 10

  UNION ALL

  SELECT 3, true,
         NULL::text, k.koperasi_ref, 'KARYAWAN', k.karyawan_ref, k.nama,
         upper(COALESCE(NULLIF(k.jabatan, ''), 'KARYAWAN')),
         true, false, upper(COALESCE(k.status_karyawan, 'AKTIF'))
  FROM public.karyawan_koperasi k, phone f
  WHERE public.wa_norm_phone(k.nomor_hp_karyawan) = f.nomor
    AND length(f.nomor) >= 10
    AND upper(COALESCE(k.status_karyawan, 'AKTIF')) = 'AKTIF'

  UNION ALL

  SELECT 4, true,
         NULL::text, a.koperasi_ref, 'ANGGOTA', a.anggota_ref, a.nama,
         'ANGGOTA', true, false,
         upper(COALESCE(a.status_akun, a.status_keanggotaan, 'AKTIF'))
  FROM public.anggota_koperasi a, phone f
  WHERE public.wa_norm_phone(a.nomor_hp) = f.nomor
    AND length(f.nomor) >= 10
)
SELECT found, identitas_ref, koperasi_ref, actor_type, actor_ref, nama,
       role, can_read, can_write, status
FROM candidates
ORDER BY priority
LIMIT 1;
$$;

CREATE OR REPLACE FUNCTION public.wa_add_points(
  p_koperasi_ref text,
  p_identitas_ref text,
  p_actor_ref text,
  p_kode_aktivitas text,
  p_poin integer,
  p_referensi_record text,
  p_keterangan text DEFAULT NULL
)
RETURNS void
LANGUAGE plpgsql
AS $$
BEGIN
  IF COALESCE(p_poin, 0) = 0 THEN
    RETURN;
  END IF;
  INSERT INTO public.ledger_poin_koperasi
    (ledger_ref, koperasi_ref, identitas_ref, actor_ref, kode_aktivitas, poin,
     referensi_record, keterangan)
  VALUES
    (public.wa_make_ref('POIN'), p_koperasi_ref, p_identitas_ref, p_actor_ref,
     p_kode_aktivitas, p_poin, p_referensi_record, p_keterangan);
END;
$$;

CREATE OR REPLACE FUNCTION public.wa_audit(
  p_koperasi_ref text,
  p_actor_type text,
  p_actor_ref text,
  p_nomor_hp text,
  p_action text,
  p_table_name text,
  p_record_ref text,
  p_old_data jsonb,
  p_new_data jsonb
)
RETURNS void
LANGUAGE plpgsql
AS $$
BEGIN
  INSERT INTO public.audit_log_koperasi
    (audit_ref, koperasi_ref, actor_type, actor_ref, nomor_hp, action,
     table_name, record_ref, old_data, new_data)
  VALUES
    (public.wa_make_ref('AUD'), p_koperasi_ref, p_actor_type, p_actor_ref,
     public.wa_norm_phone(p_nomor_hp), p_action, p_table_name, p_record_ref,
     p_old_data, p_new_data);
END;
$$;

-- ---------------------------------------------------------------------------
-- 4. Whitelisted read dispatcher
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.wa_koperasi_read(
  p_phone text,
  p_action text,
  p_params jsonb DEFAULT '{}'::jsonb
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_actor record;
  v_action text := upper(COALESCE(p_action, ''));
  v_data jsonb := '[]'::jsonb;
  v_search text := '%' || lower(COALESCE(p_params->>'search', '')) || '%';
  v_target_phone text := public.wa_norm_phone(p_params->>'phone');
BEGIN
  SELECT * INTO v_actor FROM public.wa_resolve_identity(p_phone) LIMIT 1;
  IF NOT FOUND OR NOT COALESCE(v_actor.can_read, false) THEN
    RETURN jsonb_build_object('ok', false, 'code', 'UNAUTHORIZED',
      'message', 'Nomor WhatsApp belum terdaftar atau tidak memiliki akses baca.');
  END IF;

  IF v_action = 'PROFILE' THEN
    SELECT COALESCE(to_jsonb(q), '{}'::jsonb) INTO v_data
    FROM (
      SELECT p.koperasi_ref, p.nama_koperasi, p.status_registrasi, p.bentuk_koperasi,
             p.kategori_usaha, p.nik_koperasi, p.alamat_lengkap, p.tentang_koperasi,
             p.pola_pengelolaan,
             (SELECT count(*) FROM public.anggota_koperasi a WHERE a.koperasi_ref=p.koperasi_ref) AS jumlah_anggota,
             (SELECT count(*) FROM public.pengurus_koperasi g WHERE g.koperasi_ref=p.koperasi_ref) AS jumlah_pengurus,
             (SELECT count(*) FROM public.produk_koperasi pr WHERE pr.koperasi_ref=p.koperasi_ref AND upper(COALESCE(pr.status_produk,'AKTIF'))='AKTIF') AS jumlah_produk
      FROM public.profil_koperasi p
      WHERE p.koperasi_ref = v_actor.koperasi_ref
    ) q;

  ELSIF v_action = 'BANK_ACCOUNTS' THEN
    SELECT COALESCE(jsonb_agg(to_jsonb(q)), '[]'::jsonb) INTO v_data
    FROM (
      SELECT akun_bank_ref, nama_bank, nama_rekening, nomor_rekening,
             COALESCE(status_akun, 'AKTIF') AS status_akun, dibuat_pada, diperbarui_pada
      FROM public.akun_bank_koperasi
      WHERE koperasi_ref = v_actor.koperasi_ref
        AND (COALESCE(p_params->>'include_inactive','false')::boolean
             OR upper(COALESCE(status_akun,'AKTIF'))='AKTIF')
      ORDER BY dibuat_pada DESC NULLS LAST
      LIMIT 50
    ) q;

  ELSIF v_action IN ('MEMBERS','CHECK_MEMBER') THEN
    SELECT COALESCE(jsonb_agg(to_jsonb(q)), '[]'::jsonb) INTO v_data
    FROM (
      SELECT anggota_ref, nama, nik, jenis_kelamin, pekerjaan, nomor_hp,
             status_keanggotaan, status_akun, tanggal_terdaftar
      FROM public.anggota_koperasi
      WHERE koperasi_ref = v_actor.koperasi_ref
        AND (
          v_action = 'MEMBERS' AND (COALESCE(p_params->>'search','')='' OR lower(COALESCE(nama,'') || ' ' || COALESCE(nik,'') || ' ' || COALESCE(anggota_ref,'')) LIKE v_search)
          OR
          v_action = 'CHECK_MEMBER' AND (
            lower(COALESCE(nama,'')) LIKE v_search
            OR lower(COALESCE(nik,'')) = lower(COALESCE(p_params->>'search',''))
            OR lower(COALESCE(anggota_ref,'')) = lower(COALESCE(p_params->>'search',''))
          )
        )
      ORDER BY nama NULLS LAST
      LIMIT 50
    ) q;

  ELSIF v_action = 'CHECK_PHONE' THEN
    SELECT COALESCE(jsonb_agg(to_jsonb(q)), '[]'::jsonb) INTO v_data
    FROM (
      SELECT 'IDENTITAS' AS sumber, i.actor_type AS tipe, i.actor_ref AS ref,
             i.nama, i.role, i.status
      FROM public.identitas_whatsapp i
      WHERE i.koperasi_ref = v_actor.koperasi_ref
        AND public.wa_norm_phone(i.nomor_hp) = v_target_phone
      UNION ALL
      SELECT 'PENGURUS', 'PENGURUS', p.pengurus_ref, p.nama, p.jabatan, p.status
      FROM public.pengurus_koperasi p
      WHERE p.koperasi_ref=v_actor.koperasi_ref AND public.wa_norm_phone(p.no_hp)=v_target_phone
      UNION ALL
      SELECT 'KARYAWAN', 'KARYAWAN', k.karyawan_ref, k.nama, k.jabatan, k.status_karyawan
      FROM public.karyawan_koperasi k
      WHERE k.koperasi_ref=v_actor.koperasi_ref AND public.wa_norm_phone(k.nomor_hp_karyawan)=v_target_phone
      UNION ALL
      SELECT 'ANGGOTA', 'ANGGOTA', a.anggota_ref, a.nama, 'ANGGOTA', COALESCE(a.status_akun,a.status_keanggotaan)
      FROM public.anggota_koperasi a
      WHERE a.koperasi_ref=v_actor.koperasi_ref AND public.wa_norm_phone(a.nomor_hp)=v_target_phone
    ) q;

  ELSIF v_action = 'MANAGEMENT' THEN
    SELECT COALESCE(jsonb_agg(to_jsonb(q)), '[]'::jsonb) INTO v_data
    FROM (
      SELECT pengurus_ref, nama, jabatan, status, no_hp, email, periode_mulai, periode_selesai
      FROM public.pengurus_koperasi
      WHERE koperasi_ref=v_actor.koperasi_ref
        AND (COALESCE(p_params->>'search','')='' OR lower(COALESCE(nama,'') || ' ' || COALESCE(jabatan,'')) LIKE v_search)
      ORDER BY jabatan, nama
      LIMIT 50
    ) q;

  ELSIF v_action = 'EMPLOYEES' THEN
    SELECT COALESCE(jsonb_agg(to_jsonb(q)), '[]'::jsonb) INTO v_data
    FROM (
      SELECT karyawan_ref, nama, jabatan, nomor_hp_karyawan, email, status_karyawan
      FROM public.karyawan_koperasi
      WHERE koperasi_ref=v_actor.koperasi_ref
        AND (COALESCE(p_params->>'search','')='' OR lower(COALESCE(nama,'') || ' ' || COALESCE(jabatan,'')) LIKE v_search)
      ORDER BY nama
      LIMIT 50
    ) q;

  ELSIF v_action = 'ASSETS' THEN
    SELECT COALESCE(jsonb_agg(to_jsonb(q)), '[]'::jsonb) INTO v_data
    FROM (
      SELECT aset_ref, nama_aset, tipe_aset, status, progres_pembangunan,
             luas_lahan, panjang_lahan, lebar_lahan, akses_jalan,
             koordinat_dibulatkan, diperbarui_pada
      FROM public.aset_koperasi
      WHERE koperasi_ref=v_actor.koperasi_ref
        AND (COALESCE(p_params->>'search','')='' OR lower(COALESCE(nama_aset,'') || ' ' || COALESCE(tipe_aset,'')) LIKE v_search)
      ORDER BY diperbarui_pada DESC NULLS LAST
      LIMIT 50
    ) q;

  ELSIF v_action IN ('PRODUCTS','STOCK') THEN
    SELECT COALESCE(jsonb_agg(to_jsonb(q)), '[]'::jsonb) INTO v_data
    FROM (
      SELECT p.produk_sample_id, p.nama_produk, p.kode_barcode, p.unit,
             COALESCE(p.status_produk,'AKTIF') AS status_produk,
             COALESCE(i.stok,0) AS stok, COALESCE(i.status_inventaris,'AKTIF') AS status_inventaris,
             i.inventaris_ref, i.diperbarui_pada
      FROM public.produk_koperasi p
      LEFT JOIN public.inventaris_produk i
        ON i.koperasi_ref=p.koperasi_ref AND i.produk_sample_id=p.produk_sample_id
      WHERE p.koperasi_ref=v_actor.koperasi_ref
        AND (COALESCE(p_params->>'include_inactive','false')::boolean
             OR upper(COALESCE(p.status_produk,'AKTIF'))='AKTIF')
        AND (COALESCE(p_params->>'search','')='' OR lower(COALESCE(p.nama_produk,'') || ' ' || COALESCE(p.produk_sample_id,'') || ' ' || COALESCE(p.kode_barcode,'')) LIKE v_search)
      ORDER BY p.nama_produk
      LIMIT 50
    ) q;

  ELSIF v_action = 'INBOUND' THEN
    SELECT COALESCE(jsonb_agg(to_jsonb(q)), '[]'::jsonb) INTO v_data
    FROM (
      SELECT barang_masuk_ref, produk_sample_id, nama_produk, jumlah_masuk,
             jumlah_tersedia, harga_beli, harga_jual, total_biaya,
             keterangan, status, tanggal_masuk
      FROM public.barang_masuk_produk
      WHERE koperasi_ref=v_actor.koperasi_ref
        AND (COALESCE(p_params->>'search','')='' OR lower(COALESCE(nama_produk,'') || ' ' || COALESCE(produk_sample_id,'')) LIKE v_search)
      ORDER BY tanggal_masuk DESC NULLS LAST
      LIMIT 50
    ) q;

  ELSIF v_action IN ('OUTBOUND','SALES') THEN
    SELECT COALESCE(jsonb_agg(to_jsonb(q)), '[]'::jsonb) INTO v_data
    FROM (
      SELECT t.transaksi_sample_id, t.nama_pelanggan, t.tanggal_dibuat,
             t.total_pembayaran, t.status_transaksi, t.metode_pembayaran,
             COALESCE((SELECT jsonb_agg(jsonb_build_object(
               'produk_sample_id', b.produk_sample_id,
               'nama_produk', b.nama_produk,
               'jumlah_keluar', b.jumlah_keluar,
               'harga', b.harga,
               'total_nilai', b.total_nilai
             )) FROM public.barang_keluar_produk b
             WHERE b.transaksi_sample_id=t.transaksi_sample_id), '[]'::jsonb) AS items
      FROM public.transaksi_penjualan t
      WHERE t.koperasi_ref=v_actor.koperasi_ref
        AND (COALESCE(p_params->>'search','')='' OR lower(COALESCE(t.nama_pelanggan,'') || ' ' || COALESCE(t.transaksi_sample_id,'')) LIKE v_search)
      ORDER BY t.tanggal_dibuat DESC NULLS LAST
      LIMIT 30
    ) q;

  ELSIF v_action = 'SAVINGS' THEN
    SELECT COALESCE(jsonb_agg(to_jsonb(q)), '[]'::jsonb) INTO v_data
    FROM (
      SELECT s.simpanan_ref, s.anggota_ref, a.nama AS nama_anggota,
             s.periode_pembayaran, s.jumlah_simpanan, s.status, s.dibayar_pada
      FROM public.simpanan_anggota s
      LEFT JOIN public.anggota_koperasi a ON a.anggota_ref=s.anggota_ref
      WHERE s.koperasi_ref=v_actor.koperasi_ref
        AND (COALESCE(p_params->>'search','')='' OR lower(COALESCE(a.nama,'') || ' ' || COALESCE(s.anggota_ref,'') || ' ' || COALESCE(s.periode_pembayaran,'')) LIKE v_search)
      ORDER BY s.dibuat_pada DESC NULLS LAST
      LIMIT 50
    ) q;

  ELSIF v_action = 'DOCUMENTS' THEN
    SELECT COALESCE(jsonb_agg(to_jsonb(q)), '[]'::jsonb) INTO v_data
    FROM (
      SELECT d.dokumen_ref, r.nama_dokumen, d.nomor, d.tanggal_berlaku,
             d.tanggal_kadaluarsa, d.alamat_pada_dokumen, d.unggahan_dokumen
      FROM public.dokumen_koperasi d
      LEFT JOIN public.referensi_dokumen_koperasi r ON r.jenis_dokumen_ref=d.jenis_dokumen_ref
      WHERE d.koperasi_ref=v_actor.koperasi_ref
      ORDER BY r.nama_dokumen NULLS LAST
      LIMIT 50
    ) q;

  ELSIF v_action = 'STORES' THEN
    SELECT COALESCE(jsonb_agg(to_jsonb(q)), '[]'::jsonb) INTO v_data
    FROM (
      SELECT g.gerai_ref, r.nama_jenis_gerai, g.status_gerai, g.pengisi,
             g.akses_internet, g.akses_listrik, g.status_kepemilikan_aset_gerai,
             g.status_pemanfaatan_aset_gerai, g.jenis_bangunan, g.koordinat_dibulatkan
      FROM public.gerai_koperasi g
      LEFT JOIN public.referensi_gerai_koperasi r ON r.jenis_gerai_ref=g.jenis_gerai_ref
      WHERE g.koperasi_ref=v_actor.koperasi_ref
      ORDER BY r.nama_jenis_gerai NULLS LAST
      LIMIT 50
    ) q;

  ELSIF v_action = 'CAPITAL' THEN
    SELECT COALESCE(jsonb_agg(to_jsonb(q)), '[]'::jsonb) INTO v_data
    FROM (
      SELECT modal_ref, nomor_perjanjian, tipe_sumber, nama_sumber, tipe_modal,
             jumlah, tanggal_diterima, file_perjanjian
      FROM public.modal_koperasi
      WHERE koperasi_ref=v_actor.koperasi_ref
      ORDER BY tanggal_diterima DESC NULLS LAST
      LIMIT 50
    ) q;

  ELSIF v_action = 'RAT' THEN
    SELECT COALESCE(jsonb_agg(to_jsonb(q)), '[]'::jsonb) INTO v_data
    FROM (
      SELECT rat_sample_id, jenis_sektor_koperasi, urutan_rat, tahun_buku,
             tanggal_rat, jumlah_peserta_rat, status_rat, tahap_rat
      FROM public.rat_koperasi
      WHERE koperasi_ref=v_actor.koperasi_ref
      ORDER BY tahun_buku DESC NULLS LAST, tanggal_rat DESC NULLS LAST
      LIMIT 30
    ) q;

  ELSIF v_action = 'POINTS' THEN
    SELECT jsonb_build_object(
      'total_poin', COALESCE(sum(l.poin),0),
      'riwayat', COALESCE((
        SELECT jsonb_agg(to_jsonb(x)) FROM (
          SELECT kode_aktivitas, poin, referensi_record, keterangan, dibuat_pada
          FROM public.ledger_poin_koperasi
          WHERE koperasi_ref=v_actor.koperasi_ref
            AND actor_ref IS NOT DISTINCT FROM v_actor.actor_ref
          ORDER BY dibuat_pada DESC LIMIT 20
        ) x
      ), '[]'::jsonb)
    ) INTO v_data
    FROM public.ledger_poin_koperasi l
    WHERE l.koperasi_ref=v_actor.koperasi_ref
      AND l.actor_ref IS NOT DISTINCT FROM v_actor.actor_ref;

  ELSIF v_action = 'AUDIT' THEN
    IF NOT COALESCE(v_actor.can_write, false) THEN
      RETURN jsonb_build_object('ok', false, 'code', 'FORBIDDEN',
        'message', 'Riwayat perubahan hanya dapat dilihat oleh pengguna dengan akses tulis.');
    END IF;
    SELECT COALESCE(jsonb_agg(to_jsonb(q)), '[]'::jsonb) INTO v_data
    FROM (
      SELECT action, table_name, record_ref, actor_type, actor_ref, dibuat_pada
      FROM public.audit_log_koperasi
      WHERE koperasi_ref=v_actor.koperasi_ref
      ORDER BY dibuat_pada DESC
      LIMIT 50
    ) q;

  ELSE
    RETURN jsonb_build_object('ok', false, 'code', 'UNKNOWN_READ_ACTION',
      'message', 'Aksi baca tidak dikenali.');
  END IF;

  RETURN jsonb_build_object('ok', true, 'action', v_action,
    'koperasi_ref', v_actor.koperasi_ref, 'data', COALESCE(v_data, '[]'::jsonb));
END;
$$;

-- ---------------------------------------------------------------------------
-- 5. Whitelisted write dispatcher. No DELETE statements are used.
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.wa_koperasi_write(
  p_phone text,
  p_action text,
  p_confirmed boolean,
  p_params jsonb DEFAULT '{}'::jsonb
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_actor record;
  v_action text := upper(COALESCE(p_action, ''));
  v_ref text;
  v_ref2 text;
  v_old jsonb;
  v_new jsonb;
  v_product record;
  v_inventory record;
  v_qty numeric;
  v_buy numeric;
  v_sell numeric;
  v_total numeric;
BEGIN
  SELECT * INTO v_actor FROM public.wa_resolve_identity(p_phone) LIMIT 1;
  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', false, 'code', 'UNAUTHORIZED',
      'message', 'Nomor WhatsApp belum terdaftar.');
  END IF;
  IF NOT COALESCE(v_actor.can_write, false) THEN
    RETURN jsonb_build_object('ok', false, 'code', 'FORBIDDEN',
      'message', 'Akun ini tidak memiliki izin mengubah data koperasi.');
  END IF;
  IF NOT COALESCE(p_confirmed, false) THEN
    RETURN jsonb_build_object('ok', false, 'code', 'CONFIRMATION_REQUIRED',
      'message', 'Perubahan belum dijalankan. Kirim ulang seluruh data dengan frasa KONFIRMASI SIMPAN.');
  END IF;

  IF v_action = 'ADD_BANK_ACCOUNT' THEN
    IF COALESCE(btrim(p_params->>'bank_name'),'')='' OR COALESCE(btrim(p_params->>'account_name'),'')='' THEN
      RETURN jsonb_build_object('ok', false, 'code', 'VALIDATION',
        'message', 'bank_name dan account_name wajib diisi.');
    END IF;
    v_ref := public.wa_make_ref('REK');
    INSERT INTO public.akun_bank_koperasi
      (akun_bank_ref, koperasi_ref, nama_rekening, nama_bank, nomor_rekening,
       status_akun, dibuat_pada, diperbarui_pada)
    VALUES
      (v_ref, v_actor.koperasi_ref, p_params->>'account_name', p_params->>'bank_name',
       NULLIF(p_params->>'account_number',''), 'AKTIF', now(), now())
    RETURNING to_jsonb(akun_bank_koperasi.*) INTO v_new;
    PERFORM public.wa_audit(v_actor.koperasi_ref, v_actor.actor_type, v_actor.actor_ref,
      p_phone, v_action, 'akun_bank_koperasi', v_ref, NULL, v_new);
    PERFORM public.wa_add_points(v_actor.koperasi_ref, v_actor.identitas_ref,
      v_actor.actor_ref, 'ADD_BANK_ACCOUNT', 5, v_ref, 'Menambahkan akun bank koperasi');

  ELSIF v_action = 'UPDATE_BANK_ACCOUNT' THEN
    v_ref := p_params->>'account_ref';
    SELECT to_jsonb(a.*) INTO v_old FROM public.akun_bank_koperasi a
      WHERE a.akun_bank_ref=v_ref AND a.koperasi_ref=v_actor.koperasi_ref FOR UPDATE;
    IF v_old IS NULL THEN RETURN jsonb_build_object('ok',false,'code','NOT_FOUND','message','Akun bank tidak ditemukan.'); END IF;
    UPDATE public.akun_bank_koperasi a SET
      nama_bank=COALESCE(NULLIF(p_params->>'bank_name',''),a.nama_bank),
      nama_rekening=COALESCE(NULLIF(p_params->>'account_name',''),a.nama_rekening),
      nomor_rekening=COALESCE(NULLIF(p_params->>'account_number',''),a.nomor_rekening),
      diperbarui_pada=now()
    WHERE a.akun_bank_ref=v_ref
    RETURNING to_jsonb(a.*) INTO v_new;
    PERFORM public.wa_audit(v_actor.koperasi_ref,v_actor.actor_type,v_actor.actor_ref,p_phone,v_action,'akun_bank_koperasi',v_ref,v_old,v_new);
    PERFORM public.wa_add_points(v_actor.koperasi_ref,v_actor.identitas_ref,v_actor.actor_ref,'UPDATE_BANK_ACCOUNT',2,v_ref,'Memperbarui akun bank');

  ELSIF v_action = 'DEACTIVATE_BANK_ACCOUNT' THEN
    v_ref := p_params->>'account_ref';
    SELECT to_jsonb(a.*) INTO v_old FROM public.akun_bank_koperasi a
      WHERE a.akun_bank_ref=v_ref AND a.koperasi_ref=v_actor.koperasi_ref FOR UPDATE;
    IF v_old IS NULL THEN RETURN jsonb_build_object('ok',false,'code','NOT_FOUND','message','Akun bank tidak ditemukan.'); END IF;
    UPDATE public.akun_bank_koperasi a SET status_akun='NONAKTIF', dinonaktifkan_pada=now(), diperbarui_pada=now()
      WHERE a.akun_bank_ref=v_ref RETURNING to_jsonb(a.*) INTO v_new;
    PERFORM public.wa_audit(v_actor.koperasi_ref,v_actor.actor_type,v_actor.actor_ref,p_phone,v_action,'akun_bank_koperasi',v_ref,v_old,v_new);

  ELSIF v_action = 'ADD_MEMBER' THEN
    IF COALESCE(btrim(p_params->>'name'),'')='' THEN
      RETURN jsonb_build_object('ok',false,'code','VALIDATION','message','Nama anggota wajib diisi.');
    END IF;
    v_ref := public.wa_make_ref('AGT');
    INSERT INTO public.anggota_koperasi
      (anggota_ref,koperasi_ref,nama,nik,kode_wilayah,jenis_kelamin,status_keanggotaan,
       tanggal_terdaftar,dibuat_pada,diperbarui_pada,status_akun,pekerjaan,nomor_hp)
    VALUES
      (v_ref,v_actor.koperasi_ref,p_params->>'name',NULLIF(p_params->>'nik',''),
       NULLIF(p_params->>'region_code',''),NULLIF(p_params->>'gender',''),'Approved',
       current_date,now(),now(),'Punya Akun',NULLIF(p_params->>'occupation',''),
       NULLIF(public.wa_norm_phone(p_params->>'phone'),''))
    RETURNING to_jsonb(anggota_koperasi.*) INTO v_new;
    PERFORM public.wa_audit(v_actor.koperasi_ref,v_actor.actor_type,v_actor.actor_ref,p_phone,v_action,'anggota_koperasi',v_ref,NULL,v_new);
    PERFORM public.wa_add_points(v_actor.koperasi_ref,v_actor.identitas_ref,v_actor.actor_ref,'ADD_MEMBER',10,v_ref,'Menambahkan anggota');

  ELSIF v_action = 'UPDATE_MEMBER' THEN
    v_ref := p_params->>'member_ref';
    SELECT to_jsonb(a.*) INTO v_old FROM public.anggota_koperasi a
      WHERE a.anggota_ref=v_ref AND a.koperasi_ref=v_actor.koperasi_ref FOR UPDATE;
    IF v_old IS NULL THEN RETURN jsonb_build_object('ok',false,'code','NOT_FOUND','message','Anggota tidak ditemukan.'); END IF;
    UPDATE public.anggota_koperasi a SET
      nama=COALESCE(NULLIF(p_params->>'name',''),a.nama),
      nik=COALESCE(NULLIF(p_params->>'nik',''),a.nik),
      jenis_kelamin=COALESCE(NULLIF(p_params->>'gender',''),a.jenis_kelamin),
      pekerjaan=COALESCE(NULLIF(p_params->>'occupation',''),a.pekerjaan),
      nomor_hp=COALESCE(NULLIF(public.wa_norm_phone(p_params->>'phone'),''),a.nomor_hp),
      status_keanggotaan=COALESCE(NULLIF(p_params->>'membership_status',''),a.status_keanggotaan),
      status_akun=COALESCE(NULLIF(p_params->>'account_status',''),a.status_akun),
      diperbarui_pada=now()
    WHERE a.anggota_ref=v_ref RETURNING to_jsonb(a.*) INTO v_new;
    PERFORM public.wa_audit(v_actor.koperasi_ref,v_actor.actor_type,v_actor.actor_ref,p_phone,v_action,'anggota_koperasi',v_ref,v_old,v_new);
    PERFORM public.wa_add_points(v_actor.koperasi_ref,v_actor.identitas_ref,v_actor.actor_ref,'UPDATE_MEMBER',2,v_ref,'Memperbarui anggota');

  ELSIF v_action = 'DEACTIVATE_MEMBER' THEN
    v_ref := p_params->>'member_ref';
    SELECT to_jsonb(a.*) INTO v_old FROM public.anggota_koperasi a
      WHERE a.anggota_ref=v_ref AND a.koperasi_ref=v_actor.koperasi_ref FOR UPDATE;
    IF v_old IS NULL THEN RETURN jsonb_build_object('ok',false,'code','NOT_FOUND','message','Anggota tidak ditemukan.'); END IF;
    UPDATE public.anggota_koperasi a SET status_akun='NONAKTIF', status_keanggotaan='NONAKTIF', diperbarui_pada=now()
      WHERE a.anggota_ref=v_ref RETURNING to_jsonb(a.*) INTO v_new;
    PERFORM public.wa_audit(v_actor.koperasi_ref,v_actor.actor_type,v_actor.actor_ref,p_phone,v_action,'anggota_koperasi',v_ref,v_old,v_new);

  ELSIF v_action = 'ADD_ASSET' THEN
    IF COALESCE(btrim(p_params->>'asset_name'),'')='' THEN
      RETURN jsonb_build_object('ok',false,'code','VALIDATION','message','asset_name wajib diisi.');
    END IF;
    v_ref := public.wa_make_ref('ASET');
    INSERT INTO public.aset_koperasi
      (aset_ref,koperasi_ref,nama_aset,tipe_aset,status,progres_pembangunan,
       luas_lahan,panjang_lahan,lebar_lahan,akses_jalan,koordinat_dibulatkan,
       dibuat_pada,diperbarui_pada)
    VALUES
      (v_ref,v_actor.koperasi_ref,p_params->>'asset_name',NULLIF(p_params->>'asset_type',''),
       COALESCE(NULLIF(p_params->>'status',''),'AKTIF'),
       public.wa_safe_numeric(p_params->>'progress',0),
       public.wa_safe_numeric(p_params->>'area',NULL),
       public.wa_safe_numeric(p_params->>'length',NULL),
       public.wa_safe_numeric(p_params->>'width',NULL),
       NULLIF(p_params->>'road_access',''),NULLIF(p_params->>'coordinates',''),now(),now())
    RETURNING to_jsonb(aset_koperasi.*) INTO v_new;
    PERFORM public.wa_audit(v_actor.koperasi_ref,v_actor.actor_type,v_actor.actor_ref,p_phone,v_action,'aset_koperasi',v_ref,NULL,v_new);
    PERFORM public.wa_add_points(v_actor.koperasi_ref,v_actor.identitas_ref,v_actor.actor_ref,'ADD_ASSET',8,v_ref,'Menambahkan aset');

  ELSIF v_action = 'UPDATE_ASSET' THEN
    v_ref := p_params->>'asset_ref';
    SELECT to_jsonb(a.*) INTO v_old FROM public.aset_koperasi a
      WHERE a.aset_ref=v_ref AND a.koperasi_ref=v_actor.koperasi_ref FOR UPDATE;
    IF v_old IS NULL THEN RETURN jsonb_build_object('ok',false,'code','NOT_FOUND','message','Aset tidak ditemukan.'); END IF;
    UPDATE public.aset_koperasi a SET
      nama_aset=COALESCE(NULLIF(p_params->>'asset_name',''),a.nama_aset),
      tipe_aset=COALESCE(NULLIF(p_params->>'asset_type',''),a.tipe_aset),
      status=COALESCE(NULLIF(p_params->>'status',''),a.status),
      progres_pembangunan=COALESCE(public.wa_safe_numeric(p_params->>'progress',NULL),a.progres_pembangunan),
      luas_lahan=COALESCE(public.wa_safe_numeric(p_params->>'area',NULL),a.luas_lahan),
      panjang_lahan=COALESCE(public.wa_safe_numeric(p_params->>'length',NULL),a.panjang_lahan),
      lebar_lahan=COALESCE(public.wa_safe_numeric(p_params->>'width',NULL),a.lebar_lahan),
      akses_jalan=COALESCE(NULLIF(p_params->>'road_access',''),a.akses_jalan),
      koordinat_dibulatkan=COALESCE(NULLIF(p_params->>'coordinates',''),a.koordinat_dibulatkan),
      diperbarui_pada=now()
    WHERE a.aset_ref=v_ref RETURNING to_jsonb(a.*) INTO v_new;
    PERFORM public.wa_audit(v_actor.koperasi_ref,v_actor.actor_type,v_actor.actor_ref,p_phone,v_action,'aset_koperasi',v_ref,v_old,v_new);
    PERFORM public.wa_add_points(v_actor.koperasi_ref,v_actor.identitas_ref,v_actor.actor_ref,'UPDATE_ASSET',3,v_ref,'Memperbarui aset');

  ELSIF v_action = 'DEACTIVATE_ASSET' THEN
    v_ref := p_params->>'asset_ref';
    SELECT to_jsonb(a.*) INTO v_old FROM public.aset_koperasi a
      WHERE a.aset_ref=v_ref AND a.koperasi_ref=v_actor.koperasi_ref FOR UPDATE;
    IF v_old IS NULL THEN RETURN jsonb_build_object('ok',false,'code','NOT_FOUND','message','Aset tidak ditemukan.'); END IF;
    UPDATE public.aset_koperasi a SET status='NONAKTIF', diperbarui_pada=now()
      WHERE a.aset_ref=v_ref RETURNING to_jsonb(a.*) INTO v_new;
    PERFORM public.wa_audit(v_actor.koperasi_ref,v_actor.actor_type,v_actor.actor_ref,p_phone,v_action,'aset_koperasi',v_ref,v_old,v_new);

  ELSIF v_action = 'ADD_PRODUCT' THEN
    IF COALESCE(btrim(p_params->>'product_name'),'')='' THEN
      RETURN jsonb_build_object('ok',false,'code','VALIDATION','message','product_name wajib diisi.');
    END IF;
    v_ref := public.wa_make_ref('PROD');
    INSERT INTO public.produk_koperasi
      (produk_sample_id,koperasi_ref,kode_barcode,nama_produk,unit,dibuat_pada,diperbarui_pada,status_produk)
    VALUES
      (v_ref,v_actor.koperasi_ref,NULLIF(p_params->>'barcode',''),p_params->>'product_name',
       NULLIF(p_params->>'unit',''),now(),now(),'AKTIF')
    RETURNING to_jsonb(produk_koperasi.*) INTO v_new;
    v_ref2 := public.wa_make_ref('INV');
    INSERT INTO public.inventaris_produk
      (inventaris_ref,produk_sample_id,koperasi_ref,nama_produk,stok,dibuat_pada,diperbarui_pada,kode_barcode,status_inventaris)
    VALUES
      (v_ref2,v_ref,v_actor.koperasi_ref,p_params->>'product_name',0,now(),now(),NULLIF(p_params->>'barcode',''),'AKTIF');
    PERFORM public.wa_audit(v_actor.koperasi_ref,v_actor.actor_type,v_actor.actor_ref,p_phone,v_action,'produk_koperasi',v_ref,NULL,v_new);
    PERFORM public.wa_add_points(v_actor.koperasi_ref,v_actor.identitas_ref,v_actor.actor_ref,'ADD_PRODUCT',5,v_ref,'Menambahkan produk');

  ELSIF v_action = 'UPDATE_PRODUCT' THEN
    v_ref := p_params->>'product_id';
    SELECT to_jsonb(p.*) INTO v_old FROM public.produk_koperasi p
      WHERE p.produk_sample_id=v_ref AND p.koperasi_ref=v_actor.koperasi_ref FOR UPDATE;
    IF v_old IS NULL THEN RETURN jsonb_build_object('ok',false,'code','NOT_FOUND','message','Produk tidak ditemukan.'); END IF;
    UPDATE public.produk_koperasi p SET
      nama_produk=COALESCE(NULLIF(p_params->>'product_name',''),p.nama_produk),
      kode_barcode=COALESCE(NULLIF(p_params->>'barcode',''),p.kode_barcode),
      unit=COALESCE(NULLIF(p_params->>'unit',''),p.unit),
      diperbarui_pada=now()
    WHERE p.produk_sample_id=v_ref RETURNING to_jsonb(p.*) INTO v_new;
    UPDATE public.inventaris_produk i SET
      nama_produk=COALESCE(NULLIF(p_params->>'product_name',''),i.nama_produk),
      kode_barcode=COALESCE(NULLIF(p_params->>'barcode',''),i.kode_barcode),
      diperbarui_pada=now()
    WHERE i.koperasi_ref=v_actor.koperasi_ref AND i.produk_sample_id=v_ref;
    PERFORM public.wa_audit(v_actor.koperasi_ref,v_actor.actor_type,v_actor.actor_ref,p_phone,v_action,'produk_koperasi',v_ref,v_old,v_new);
    PERFORM public.wa_add_points(v_actor.koperasi_ref,v_actor.identitas_ref,v_actor.actor_ref,'UPDATE_PRODUCT',2,v_ref,'Memperbarui produk');

  ELSIF v_action = 'DEACTIVATE_PRODUCT' THEN
    v_ref := p_params->>'product_id';
    SELECT to_jsonb(p.*) INTO v_old FROM public.produk_koperasi p
      WHERE p.produk_sample_id=v_ref AND p.koperasi_ref=v_actor.koperasi_ref FOR UPDATE;
    IF v_old IS NULL THEN RETURN jsonb_build_object('ok',false,'code','NOT_FOUND','message','Produk tidak ditemukan.'); END IF;
    UPDATE public.produk_koperasi p SET status_produk='NONAKTIF', diperbarui_pada=now()
      WHERE p.produk_sample_id=v_ref RETURNING to_jsonb(p.*) INTO v_new;
    UPDATE public.inventaris_produk i SET status_inventaris='NONAKTIF', diperbarui_pada=now()
      WHERE i.koperasi_ref=v_actor.koperasi_ref AND i.produk_sample_id=v_ref;
    PERFORM public.wa_audit(v_actor.koperasi_ref,v_actor.actor_type,v_actor.actor_ref,p_phone,v_action,'produk_koperasi',v_ref,v_old,v_new);

  ELSIF v_action = 'RECORD_INBOUND' THEN
    v_qty := public.wa_safe_numeric(p_params->>'quantity',NULL);
    v_buy := public.wa_safe_numeric(p_params->>'purchase_price',NULL);
    v_sell := public.wa_safe_numeric(p_params->>'sale_price',NULL);
    IF COALESCE(p_params->>'product_id','')='' OR v_qty IS NULL OR v_qty<=0 OR v_buy IS NULL OR v_buy<0 OR v_sell IS NULL OR v_sell<0 THEN
      RETURN jsonb_build_object('ok',false,'code','VALIDATION','message','product_id, quantity > 0, purchase_price, dan sale_price wajib valid.');
    END IF;
    SELECT * INTO v_product FROM public.produk_koperasi p
      WHERE p.produk_sample_id=p_params->>'product_id' AND p.koperasi_ref=v_actor.koperasi_ref
        AND upper(COALESCE(p.status_produk,'AKTIF'))='AKTIF';
    IF NOT FOUND THEN RETURN jsonb_build_object('ok',false,'code','NOT_FOUND','message','Produk aktif tidak ditemukan.'); END IF;
    v_ref := public.wa_make_ref('INB');
    v_total := v_qty * v_buy;
    INSERT INTO public.barang_masuk_produk
      (barang_masuk_ref,produk_sample_id,koperasi_ref,kode_barcode,nama_produk,nama_tampilan,
       jumlah_masuk,jumlah_tersedia,harga_beli,harga_jual,total_biaya,keterangan,status,
       tanggal_masuk,dibuat_pada,diperbarui_pada)
    VALUES
      (v_ref,v_product.produk_sample_id,v_actor.koperasi_ref,v_product.kode_barcode,
       v_product.nama_produk,v_product.nama_produk,v_qty,v_qty,v_buy,v_sell,v_total,
       NULLIF(p_params->>'note',''),'Approved',now(),now(),now())
    RETURNING to_jsonb(barang_masuk_produk.*) INTO v_new;
    SELECT * INTO v_inventory FROM public.inventaris_produk i
      WHERE i.koperasi_ref=v_actor.koperasi_ref AND i.produk_sample_id=v_product.produk_sample_id
      ORDER BY i.dibuat_pada LIMIT 1 FOR UPDATE;
    IF NOT FOUND THEN
      INSERT INTO public.inventaris_produk
        (inventaris_ref,produk_sample_id,koperasi_ref,nama_produk,stok,dibuat_pada,diperbarui_pada,kode_barcode,status_inventaris)
      VALUES
        (public.wa_make_ref('INV'),v_product.produk_sample_id,v_actor.koperasi_ref,
         v_product.nama_produk,v_qty,now(),now(),v_product.kode_barcode,'AKTIF');
    ELSE
      UPDATE public.inventaris_produk SET stok=COALESCE(stok,0)+v_qty,
        status_inventaris='AKTIF', diperbarui_pada=now()
      WHERE inventaris_ref=v_inventory.inventaris_ref;
    END IF;
    PERFORM public.wa_audit(v_actor.koperasi_ref,v_actor.actor_type,v_actor.actor_ref,p_phone,v_action,'barang_masuk_produk',v_ref,NULL,v_new);
    PERFORM public.wa_add_points(v_actor.koperasi_ref,v_actor.identitas_ref,v_actor.actor_ref,'RECORD_INBOUND',3,v_ref,'Mencatat barang masuk');

  ELSIF v_action = 'RECORD_OUTBOUND' THEN
    v_qty := public.wa_safe_numeric(p_params->>'quantity',NULL);
    v_sell := public.wa_safe_numeric(p_params->>'price',NULL);
    IF COALESCE(p_params->>'product_id','')='' OR v_qty IS NULL OR v_qty<=0 OR v_sell IS NULL OR v_sell<0 THEN
      RETURN jsonb_build_object('ok',false,'code','VALIDATION','message','product_id, quantity > 0, dan price wajib valid.');
    END IF;
    SELECT * INTO v_product FROM public.produk_koperasi p
      WHERE p.produk_sample_id=p_params->>'product_id' AND p.koperasi_ref=v_actor.koperasi_ref
        AND upper(COALESCE(p.status_produk,'AKTIF'))='AKTIF';
    IF NOT FOUND THEN RETURN jsonb_build_object('ok',false,'code','NOT_FOUND','message','Produk aktif tidak ditemukan.'); END IF;
    SELECT * INTO v_inventory FROM public.inventaris_produk i
      WHERE i.koperasi_ref=v_actor.koperasi_ref AND i.produk_sample_id=v_product.produk_sample_id
      ORDER BY i.dibuat_pada LIMIT 1 FOR UPDATE;
    IF NOT FOUND OR COALESCE(v_inventory.stok,0) < v_qty THEN
      RETURN jsonb_build_object('ok',false,'code','INSUFFICIENT_STOCK','message','Stok tidak mencukupi.',
        'available_stock',COALESCE(v_inventory.stok,0));
    END IF;
    v_ref := public.wa_make_ref('TRX');
    v_total := v_qty * v_sell;
    INSERT INTO public.transaksi_penjualan
      (transaksi_sample_id,koperasi_ref,nama_pelanggan,tanggal_dibuat,total_pembayaran,
       status_transaksi,metode_pembayaran,dibuat_pada,diperbarui_pada)
    VALUES
      (v_ref,v_actor.koperasi_ref,COALESCE(NULLIF(p_params->>'customer_name',''),'Pelanggan WhatsApp'),
       now(),v_total,COALESCE(NULLIF(p_params->>'transaction_status',''),'Paid'),
       COALESCE(NULLIF(p_params->>'payment_method',''),'Cash'),now(),now());
    INSERT INTO public.barang_keluar_produk
      (transaksi_sample_id,produk_sample_id,koperasi_ref,kode_barcode,tanggal_keluar,status,
       nama_produk,nama_tampilan,jumlah_keluar,harga,total_nilai,status_transaksi,dibuat_pada,diperbarui_pada)
    VALUES
      (v_ref,v_product.produk_sample_id,v_actor.koperasi_ref,v_product.kode_barcode,now(),
       COALESCE(NULLIF(p_params->>'outbound_type',''),'Sales'),v_product.nama_produk,v_product.nama_produk,
       v_qty,v_sell,v_total,COALESCE(NULLIF(p_params->>'transaction_status',''),'Paid'),now(),now())
    RETURNING to_jsonb(barang_keluar_produk.*) INTO v_new;
    UPDATE public.inventaris_produk SET stok=COALESCE(stok,0)-v_qty, diperbarui_pada=now()
      WHERE inventaris_ref=v_inventory.inventaris_ref;
    PERFORM public.wa_audit(v_actor.koperasi_ref,v_actor.actor_type,v_actor.actor_ref,p_phone,v_action,'transaksi_penjualan',v_ref,NULL,v_new);
    PERFORM public.wa_add_points(v_actor.koperasi_ref,v_actor.identitas_ref,v_actor.actor_ref,'RECORD_OUTBOUND',5,v_ref,'Mencatat barang keluar/penjualan');

  ELSIF v_action = 'ADD_SAVINGS' THEN
    v_ref2 := p_params->>'member_ref';
    IF NOT EXISTS (SELECT 1 FROM public.anggota_koperasi a WHERE a.anggota_ref=v_ref2 AND a.koperasi_ref=v_actor.koperasi_ref) THEN
      RETURN jsonb_build_object('ok',false,'code','NOT_FOUND','message','Anggota tidak ditemukan.');
    END IF;
    v_total := public.wa_safe_numeric(p_params->>'amount',NULL);
    IF v_total IS NULL OR v_total < 0 OR COALESCE(p_params->>'period','')='' THEN
      RETURN jsonb_build_object('ok',false,'code','VALIDATION','message','period dan amount wajib valid.');
    END IF;
    v_ref := public.wa_make_ref('SIMPAN');
    INSERT INTO public.simpanan_anggota
      (simpanan_ref,koperasi_ref,anggota_ref,periode_pembayaran,jumlah_simpanan,status,dibuat_pada,dibayar_pada)
    VALUES
      (v_ref,v_actor.koperasi_ref,v_ref2,p_params->>'period',v_total,
       COALESCE(NULLIF(p_params->>'status',''),'PAID'),now(),
       CASE WHEN upper(COALESCE(NULLIF(p_params->>'status',''),'PAID'))='PAID' THEN now() ELSE NULL END)
    RETURNING to_jsonb(simpanan_anggota.*) INTO v_new;
    PERFORM public.wa_audit(v_actor.koperasi_ref,v_actor.actor_type,v_actor.actor_ref,p_phone,v_action,'simpanan_anggota',v_ref,NULL,v_new);
    PERFORM public.wa_add_points(v_actor.koperasi_ref,v_actor.identitas_ref,v_actor.actor_ref,'ADD_SAVINGS',5,v_ref,'Mencatat simpanan anggota');

  ELSE
    RETURN jsonb_build_object('ok',false,'code','UNKNOWN_WRITE_ACTION','message','Aksi perubahan tidak dikenali.');
  END IF;

  RETURN jsonb_build_object('ok',true,'action',v_action,'record_ref',v_ref,
    'message','Perubahan berhasil disimpan.','data',COALESCE(v_new,'{}'::jsonb));
END;
$$;

-- Restrict direct execution from PUBLIC. Grant execution only to the database role used by n8n.
-- Replace n8n_kopdes with your real PostgreSQL role before running these GRANT statements.
REVOKE ALL ON FUNCTION public.wa_koperasi_read(text,text,jsonb) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.wa_koperasi_write(text,text,boolean,jsonb) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.wa_resolve_identity(text) FROM PUBLIC;
-- GRANT EXECUTE ON FUNCTION public.wa_koperasi_read(text,text,jsonb) TO n8n_kopdes;
-- GRANT EXECUTE ON FUNCTION public.wa_koperasi_write(text,text,boolean,jsonb) TO n8n_kopdes;
-- GRANT EXECUTE ON FUNCTION public.wa_resolve_identity(text) TO n8n_kopdes;

COMMIT;

-- ---------------------------------------------------------------------------
-- Bootstrap example: register the WhatsApp number used for testing.
-- Replace all values, then execute separately after the migration.
-- ---------------------------------------------------------------------------
-- INSERT INTO public.identitas_whatsapp
--   (identitas_ref,koperasi_ref,actor_type,actor_ref,nama,nomor_hp,role,can_read,can_write,status)
-- VALUES
--   (public.wa_make_ref('WID'),'KOP-REPLACE','ADMIN',NULL,'Admin Koperasi','62812XXXXXXXX','ADMIN',true,true,'AKTIF')
-- ON CONFLICT (nomor_hp) DO UPDATE SET
--   koperasi_ref=excluded.koperasi_ref,
--   nama=excluded.nama,
--   role='ADMIN', can_read=true, can_write=true, status='AKTIF';
