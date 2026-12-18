# DO AI OS — Backend Aman (Tahap 5)

Backend ini berjalan di Cloudflare Workers (paket gratis, tanpa kartu kredit untuk kuota gratis).

## Keamanan
- API key HANYA disimpan di Cloudflare Secret: `AI_API_KEY`.
- Frontend DO AI OS tidak pernah menyimpan API key.
- Jangan pernah screenshot atau membagikan API key.
- Semua transaksi/pesan/pembelian memerlukan persetujuan pemilik; AI hanya memberi analisis & draf.

## Variabel Lingkungan (Cloudflare -> Settings -> Variables and Secrets)
Wajib (Secret):
- `AI_API_KEY` = API key penyedia AI Anda.

Opsional (Text/Variable):
- `AI_PROVIDER` = `gemini` (default) atau `openai`
- `AI_MODEL` = `gemini-1.5-flash` (default) / `gemini-2.0-flash` / `gpt-4o-mini`
- `AI_BASE_URL` = `https://api.openai.com/v1` (jika provider openai-compatible)
- `ALLOWED_ORIGIN` = `https://speciesreptile-dot.github.io` (disarankan setelah uji coba awal; default `*`)

## Endpoint
- `GET /health` -> status konfigurasi backend (tanpa menampilkan API key).
- `POST /api/chat` -> body JSON `{ divisionId, divisionName, message, history }` -> respons `{ reply, provider, model, divisionId }`.

## Kode
Salin isi `backend/cloudflare-worker.js` ke editor Worker di dashboard Cloudflare.
