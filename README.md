# Bible Study

Public-domain Bible reading, original-language word study, and a knowledge-graph link editor.

## Stack

- Next.js App Router + TypeScript + Tailwind
- Postgres via `DATABASE_URL` (`pg`)
- Deployable on Vercel (no runtime filesystem writes)

## Quick start (local)

1. Install Postgres and create a database (or use Docker).
2. Copy `.env.example` → `.env.local` and set `DATABASE_URL`.
3. Install and migrate:

```bash
npm install
npm run db:migrate
npm run seed          # optional stub GEN 1:1–3
npm run import:web    # full WEB (~31,098 verses)
npm run dev
```

Open http://127.0.0.1:3000

## Import commands

| Script | What | Expected scale (observed) |
|--------|------|---------------------------|
| `npm run import:web` | World English Bible (Bible SuperSearch JSON) | 66 books, **31,098** verses (5 empty skipped) |
| `npm run import:english` | KJV + ASV | KJV **31,102**; ASV **31,101** |
| `npm run import:originals` | Hebrew WLC (OT) + Greek TR (NT) | WLC **23,213**; TR **7,957** |
| `npm run import:strongs` | Strong’s lexicon + KJV word alignments | lexicon **14,197**; alignments **~351,098** |
| `npm run import:arabic` | Smith Van Dyke Arabic (`svd`) | **31,102** verses |

All imports are idempotent upserts. Source caches live in `data/sources/` (gitignored).

See [DEPLOY.md](./DEPLOY.md) for env vars and production setup order.

## Features

- Reader: `/reader/[book]/[chapter]`
- Voice reader (Web Speech API)
- Right-click study panel (originals, Strong’s, parallels, cultural notes)
- Book backgrounds + chapter analysis (Ezekiel 21 curated)
- Link editor + entity pages + graph export/import
- Appearance settings (theme / font / size in localStorage)

## License / text

Application code: see repository license. Bible texts used are public domain only — no licensed APIs.
