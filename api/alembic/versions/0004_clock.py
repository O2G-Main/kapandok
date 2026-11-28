"""Resume the forecast cadence and keep the request time for each doctor."""

from alembic import op

revision = "0004"
down_revision = "0003"


def upgrade():
    op.execute(
        "ALTER TABLE demo_run ADD COLUMN periode_prediksi int NOT NULL DEFAULT 0"
    )
    op.execute("ALTER TABLE sesi_praktik ADD COLUMN konfirmasi_diminta timestamptz")


def downgrade():
    op.drop_column("sesi_praktik", "konfirmasi_diminta")
    op.drop_column("demo_run", "periode_prediksi")
