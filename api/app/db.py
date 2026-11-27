import json
from datetime import date

from sqlalchemy import text

DAY = date(2026, 11, 9)


def execute(db, sql, **params):
    return db.execute(text(sql), params)


def rows(db, sql, **params):
    return [dict(row) for row in execute(db, sql, **params).mappings()]


def scalar(db, sql, **params):
    return execute(db, sql, **params).scalar()


def pack(value):
    return json.dumps(value, ensure_ascii=False, sort_keys=True, separators=(",", ":"))


def minute(time):
    hour, minutes = map(int, time.split("."))
    return hour * 60 + minutes


def clock(value):
    hour, minutes = divmod(round(value) % 1440, 60)
    return f"{hour:02}.{minutes:02}"


def lock_workspace(db):
    # Serialise commands (including reset) so committed SSE IDs are strictly ordered.
    execute(db, "SELECT pg_advisory_xact_lock(482612)")
