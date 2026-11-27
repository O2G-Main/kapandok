# KapanDok mockup

Enam layar statis dengan data simulasi dari dokumen proyek. Jalankan `pnpm install` lalu `pnpm dev`.

Rute: `/app/dashboard`, `/app`, `/app/sesi/s-pd-rina`, `/jadwal`, `/k/KD-4812`, `/admin/laporan`.

Pemeriksaan: `pnpm test`, `pnpm build`, `pnpm typecheck`, `pnpm lint`, `pnpm dlx knip`, `pnpm shots`. Screenshot tersimpan di `docs/mockup`. Gunakan `BASE_URL` bila server bukan port 3000 serta `BROWSER_PATH` jika Chrome/Edge terpasang di lokasi lain.

`pnpm data:sync` menyinkronkan seed dan tabel hasil simulasi dari dokumen. Tidak ada backend, autentikasi, atau pengiriman WhatsApp nyata.

## Katalog React Bits di Codex

Registry `@react-bits` terdaftar di `web/components.json`. Untuk menghubungkan Codex pada mesin Linux lain, jalankan dari akar repo:

```sh
codex mcp add react-bits -- env -C "$PWD/web" npx --yes shadcn@4.23.1 mcp
```

Buka sesi Codex baru. Gunakan `get_project_registries` untuk memeriksa registry lalu `search_items_in_registries` dengan registry `@react-bits` untuk mencari komponen.
