"""Relational demo workspace, transactional outbox and immutable activity history."""

from alembic import op

revision = "0001"
down_revision = None


def upgrade():
    op.execute("""
    CREATE TABLE demo_run (id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY, started_at timestamptz NOT NULL DEFAULT now());
    CREATE TABLE poli (id text PRIMARY KEY, nama text NOT NULL);
    CREATE TABLE dokter (id text PRIMARY KEY, poli_id text NOT NULL REFERENCES poli, nama text NOT NULL);
    CREATE TABLE jadwal_praktik (id text PRIMARY KEY, dokter_id text NOT NULL REFERENCES dokter, jadwal text NOT NULL);
    CREATE TABLE sesi_praktik (id text PRIMARY KEY, jadwal_id text NOT NULL REFERENCES jadwal_praktik, tanggal date NOT NULL, payload jsonb NOT NULL, versi int NOT NULL DEFAULT 0);
    CREATE INDEX sesi_tanggal ON sesi_praktik(tanggal);
    CREATE TABLE pasien (id text PRIMARY KEY, nama text NOT NULL, kontak_sintesis text NOT NULL);
    CREATE TABLE kunjungan (kode text PRIMARY KEY, pasien_id text NOT NULL REFERENCES pasien, sesi_id text NOT NULL REFERENCES sesi_praktik, antrean int NOT NULL, payload jsonb NOT NULL, UNIQUE(sesi_id, antrean));
    CREATE TABLE prediksi (id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY, sesi_id text NOT NULL REFERENCES sesi_praktik, model_versi text NOT NULL, masukan jsonb NOT NULL, hasil jsonb NOT NULL, UNIQUE(sesi_id,model_versi,masukan));
    CREATE TABLE sinyal (id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY, sesi_id text NOT NULL REFERENCES sesi_praktik, jenis text NOT NULL, nilai jsonb NOT NULL);
    CREATE TABLE pesan (id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY, sesi_id text NOT NULL REFERENCES sesi_praktik, kode text REFERENCES kunjungan, prediksi_id bigint REFERENCES prediksi, template text NOT NULL, status text NOT NULL, balasan text, variabel jsonb NOT NULL, tersedia_pada timestamptz NOT NULL DEFAULT now(), UNIQUE(kode,prediksi_id));
    CREATE INDEX pesan_sesi ON pesan(sesi_id);
    CREATE TABLE tindak_lanjut (kode text PRIMARY KEY REFERENCES kunjungan, alasan text NOT NULL, status text NOT NULL, jatuh_tempo timestamptz NOT NULL DEFAULT now());
    CREATE TABLE slot (id text PRIMARY KEY, sesi_id text NOT NULL REFERENCES sesi_praktik, jam text NOT NULL, dipesan_oleh text UNIQUE REFERENCES kunjungan);
    CREATE TABLE rencana_sesi (id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY, sesi_id text NOT NULL REFERENCES sesi_praktik, versi int NOT NULL, prediksi_id bigint REFERENCES prediksi, hasil jsonb NOT NULL, UNIQUE(sesi_id,versi));
    CREATE TABLE keputusan_rencana (plan_id bigint PRIMARY KEY REFERENCES rencana_sesi, status text NOT NULL, note text NOT NULL);
    CREATE TABLE instruksi (id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY, plan_id bigint NOT NULL REFERENCES rencana_sesi, kode text NOT NULL REFERENCES kunjungan, peran text NOT NULL, teks text NOT NULL, acked_at timestamptz);
    CREATE TABLE pengaturan (id int PRIMARY KEY, nilai jsonb NOT NULL);
    CREATE TABLE integrasi (id text PRIMARY KEY, status text NOT NULL, last_sync timestamptz, latency_ms int, galat text);
    CREATE TABLE pengguna (email text PRIMARY KEY, nama text NOT NULL, peran text NOT NULL, hash_password text NOT NULL, aktif boolean NOT NULL DEFAULT true);
    CREATE TABLE usulan_aksi (id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY, pemilik text NOT NULL, jenis text NOT NULL, data jsonb NOT NULL, kedaluwarsa timestamptz NOT NULL, status text NOT NULL);
    CREATE TABLE notifikasi (id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY, sesi_id text REFERENCES sesi_praktik, subtitle text NOT NULL, created_at timestamptz NOT NULL DEFAULT now());
    CREATE TABLE audit_log (id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY, run_id bigint REFERENCES demo_run, kind text NOT NULL, title text NOT NULL, actor text NOT NULL, role text NOT NULL, at timestamptz NOT NULL DEFAULT now(), request_id uuid, fingerprint text, result jsonb, UNIQUE(run_id,actor,request_id));
    CREATE FUNCTION refuse_audit_change() RETURNS trigger LANGUAGE plpgsql AS $$
    BEGIN RAISE EXCEPTION 'audit_log bersifat append-only'; END; $$;
    CREATE TRIGGER audit_immutable BEFORE UPDATE OR DELETE OR TRUNCATE ON audit_log FOR EACH STATEMENT EXECUTE FUNCTION refuse_audit_change();
    """)


def downgrade():
    raise RuntimeError("Migrasi menyimpan riwayat audit permanen.")
