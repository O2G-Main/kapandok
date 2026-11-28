"""Synthetic historical observations for the daily quality report."""

from alembic import op

revision = "0003"
down_revision = "0002"


def upgrade():
    op.execute("""CREATE TABLE hasil_kunjungan (
        kode text PRIMARY KEY REFERENCES kunjungan, hadir boolean NOT NULL,
        waktu_tunggu int CHECK(waktu_tunggu>=0), waktu_tunggu_awal int CHECK(waktu_tunggu_awal>=0)
    )""")


def downgrade():
    op.drop_table("hasil_kunjungan")
