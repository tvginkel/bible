# Deploy & environment

## Environment variables

| Variable | Required | Notes |
|----------|----------|-------|
| `DATABASE_URL` | Yes | Postgres connection string. On Vercel, use a Neon (or other) **pooled** URL. Example: `postgresql://user:pass@host/db?sslmode=require` |
| `NEXT_PUBLIC_DEFAULT_TRANSLATION` | No | Defaults to `WEB` |

Do not commit secrets. Use `.env.local` locally; set vars in the Vercel project dashboard for production.

## Local Postgres

```bash
# Example with system Postgres
createuser bible
createdb -O bible bible
# connection:
# DATABASE_URL=postgresql://bible:bible@127.0.0.1:5432/bible
```

Or Docker:

```bash
docker run --name bible-pg -e POSTGRES_USER=bible -e POSTGRES_PASSWORD=bible -e POSTGRES_DB=bible -p 5432:5432 -d postgres:16
```

## Setup order

1. **Schema migration** — creates graph tables, Strong’s, alignments:

```bash
npm run db:migrate
```

2. **Optional seed** — tiny WEB stub for smoke tests:

```bash
npm run seed
```

3. **Data imports** (idempotent; run after migrate):

```bash
npm run import:web        # primary reading text
npm run import:english    # KJV + ASV parallels
npm run import:originals  # WLC Hebrew + TR Greek
npm run import:strongs    # lexicon + word alignment
npm run import:arabic     # Smith Van Dyke
```

4. **App**:

```bash
npm run build
npm start
# or
npm run dev
```

## Vercel notes

- No runtime filesystem writes; downloads for imports are **CLI/scripts**, not request handlers.
- Point `DATABASE_URL` at hosted Postgres before first migrate.
- Run migrate + imports from a laptop/CI job against the production DB (or a one-off admin script), not from serverless request paths.
- `npm run build` must pass without a live DB for page compilation; pages that query DB use `force-dynamic`.

## Graph backup

- `GET /api/graph/export` — download authored entities + edges JSON
- `POST /api/graph/import` — upsert the same shape (does not wipe verses)
