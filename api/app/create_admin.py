"""Bootstrap the first live administrator on the local database console."""

from getpass import getpass

from sqlalchemy import create_engine

from app.auth import hasher
from app.config import Settings
from app.db import execute, lock_workspace, scalar


def main():
    settings = Settings()
    if not settings.database_url or not settings.auth_secret:
        raise SystemExit("Atur DATABASE_URL dan AUTH_SECRET dahulu.")
    email = input("Email admin: ").strip()
    name = input("Nama admin: ").strip()
    password = getpass("Sandi admin: ")
    if not email or not name or len(password) < 12:
        raise SystemExit("Isi email, nama, dan sandi minimal 12 karakter.")
    with create_engine(settings.database_url).begin() as db:
        lock_workspace(db)
        if scalar(db, "SELECT count(*) FROM pengguna WHERE aktif AND peran='admin'"):
            raise SystemExit("Admin aktif sudah tersedia. Gunakan akun tersebut.")
        execute(
            db,
            "INSERT INTO pengguna VALUES (:email,:name,'admin',:hash,true)",
            email=email,
            name=name,
            hash=hasher.hash(password),
        )
        execute(
            db,
            "INSERT INTO audit_log(kind,title,actor,role) VALUES ('pengguna.dibuat','Admin awal dibuat',:email,'admin')",
            email=email,
        )


if __name__ == "__main__":
    main()
