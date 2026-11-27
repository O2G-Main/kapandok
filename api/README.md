# KapanDok API

Fondasi lokal M0. Jalankan dari folder `api/` dengan Python 3.12 dan uv.

```sh
uv run uvicorn app.main:app --host 127.0.0.1 --port 8000
uv run pytest
uv run ruff check .
```

Kontrak awal tersedia di `GET /api/v1/meta`, `/openapi.json`, dan `/docs`.
Snapshot metadata berasal dari skenario simulasi. Atur `FRONTEND_ORIGINS`
sebagai array JSON untuk menambahkan origin pengembangan yang diizinkan.

Rujukan desain backend adalah [PRD Full Spek](../prd.md), terutama §6.1 dan §8.1.
