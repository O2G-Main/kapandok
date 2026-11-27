from sqlalchemy import create_engine

from alembic import context
from app.config import Settings

engine = create_engine(Settings().database_url)
with engine.begin() as connection:
    context.configure(connection=connection)
    context.run_migrations()
engine.dispose()
