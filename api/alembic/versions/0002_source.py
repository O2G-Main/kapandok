from alembic import op

revision = "0002"
down_revision = "0001"


def upgrade():
    op.execute("""CREATE TABLE sumber_resource(adapter text REFERENCES integrasi,id text,jenis text,payload jsonb NOT NULL,
        PRIMARY KEY(adapter,id,jenis))""")


def downgrade():
    op.drop_table("sumber_resource")
