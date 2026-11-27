from datetime import datetime, timedelta, timezone

import jwt
from argon2 import PasswordHasher
from argon2.exceptions import VerificationError
from fastapi import HTTPException, Request

from app.db import rows

hasher = PasswordHasher()


def identity(request: Request, db):
    settings = request.app.state.settings
    role = request.headers.get("x-demo-role")
    if role is not None and settings.mode == "live":
        raise HTTPException(400, "Header demo hanya berlaku dalam mode demo")
    if settings.mode == "demo" and role in ("admin", "petugas"):
        return {"user": role, "role": role, "permissions": [role]}
    token = request.headers.get("authorization", "").removeprefix("Bearer ")
    try:
        claims = (
            jwt.decode(
                token,
                settings.auth_secret,
                algorithms=["HS256"],
                options={"require": ["exp", "sub"]},
            )
            if settings.auth_secret
            else {}
        )
    except jwt.InvalidTokenError:
        claims = {}
    users = rows(
        db,
        "SELECT email,peran,nama FROM pengguna WHERE aktif AND email=:email",
        email=claims.get("sub"),
    )
    if not users:
        raise HTTPException(401, "Peran atau token diperlukan")
    user = users[0]
    return {
        "user": user["email"],
        "role": user["peran"],
        "name": user["nama"],
        "permissions": [user["peran"]],
    }


def issue(settings, db, email, password):
    users = rows(db, "SELECT * FROM pengguna WHERE aktif AND email=:email", email=email)
    if users:
        u = users[0]
        try:
            hasher.verify(u["hash_password"], password)
        except VerificationError:
            pass
        else:
            if not settings.auth_secret:
                raise HTTPException(400, "AUTH_SECRET belum dikonfigurasi")
            return jwt.encode(
                {
                    "sub": email,
                    "role": u["peran"],
                    "name": u["nama"],
                    "exp": datetime.now(timezone.utc) + timedelta(hours=8),
                },
                settings.auth_secret,
                algorithm="HS256",
            )
    raise HTTPException(401, "Email atau sandi salah")
