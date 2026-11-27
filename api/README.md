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

M1 menyediakan GET §8.1 dalam mode demo, dengan nama field snake_case.
`GET /snapshot` menyajikan fixture web sintetis utuh untuk paritas tampilan.
Mode live tidak memasang rute fixture. SSE M1 hanya mengirim komentar pembuka.

Untuk preview frontend mode API, jalankan dari `web/`:

```sh
NEXT_PUBLIC_DATA_MODE=api NEXT_PUBLIC_API_URL=http://127.0.0.1:8000 pnpm dev --port 3001
```

Mode mock adalah default. Dengan mock di port 3000 dan API di port 3001,
`pnpm test:parity` membandingkan teks dan tautan halaman. Set `BROWSER_PATH`
untuk memakai Chromium yang tersedia secara lokal.
