import { NextResponse } from "next/server";
import { withTransaction } from "@/lib/db/client";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const counts = await withTransaction(async (client) => {
      let people = 0,
        places = 0,
        events = 0,
        themes = 0,
        media = 0,
        notes = 0,
        sources = 0,
        edges = 0;

      for (const p of body.people ?? []) {
        await client.query(`INSERT INTO nodes (id, kind) VALUES ($1, 'person') ON CONFLICT DO NOTHING`, [
          p.id,
        ]);
        await client.query(
          `INSERT INTO people (id, name, aliases, summary) VALUES ($1,$2,$3,$4)
           ON CONFLICT (id) DO UPDATE SET name=EXCLUDED.name, aliases=EXCLUDED.aliases, summary=EXCLUDED.summary`,
          [p.id, p.name, p.aliases ?? [], p.summary ?? null],
        );
        people += 1;
      }
      for (const p of body.places ?? []) {
        await client.query(`INSERT INTO nodes (id, kind) VALUES ($1, 'place') ON CONFLICT DO NOTHING`, [
          p.id,
        ]);
        await client.query(
          `INSERT INTO places (id, name, aliases, lat, lng, summary) VALUES ($1,$2,$3,$4,$5,$6)
           ON CONFLICT (id) DO UPDATE SET name=EXCLUDED.name, aliases=EXCLUDED.aliases, lat=EXCLUDED.lat, lng=EXCLUDED.lng, summary=EXCLUDED.summary`,
          [p.id, p.name, p.aliases ?? [], p.lat ?? null, p.lng ?? null, p.summary ?? null],
        );
        places += 1;
      }
      for (const e of body.events ?? []) {
        await client.query(`INSERT INTO nodes (id, kind) VALUES ($1, 'event') ON CONFLICT DO NOTHING`, [
          e.id,
        ]);
        await client.query(
          `INSERT INTO events (id, name, date_start, date_end, summary) VALUES ($1,$2,$3,$4,$5)
           ON CONFLICT (id) DO UPDATE SET name=EXCLUDED.name, date_start=EXCLUDED.date_start, date_end=EXCLUDED.date_end, summary=EXCLUDED.summary`,
          [e.id, e.name, e.date_start ?? null, e.date_end ?? null, e.summary ?? null],
        );
        events += 1;
      }
      for (const t of body.themes ?? []) {
        await client.query(`INSERT INTO nodes (id, kind) VALUES ($1, 'theme') ON CONFLICT DO NOTHING`, [
          t.id,
        ]);
        await client.query(
          `INSERT INTO themes (id, name, summary) VALUES ($1,$2,$3)
           ON CONFLICT (id) DO UPDATE SET name=EXCLUDED.name, summary=EXCLUDED.summary`,
          [t.id, t.name, t.summary ?? null],
        );
        themes += 1;
      }
      for (const m of body.media ?? []) {
        await client.query(`INSERT INTO nodes (id, kind) VALUES ($1, 'media') ON CONFLICT DO NOTHING`, [
          m.id,
        ]);
        await client.query(
          `INSERT INTO media (id, title, url, media_type, summary) VALUES ($1,$2,$3,$4,$5)
           ON CONFLICT (id) DO UPDATE SET title=EXCLUDED.title, url=EXCLUDED.url, media_type=EXCLUDED.media_type, summary=EXCLUDED.summary`,
          [m.id, m.title, m.url, m.media_type ?? "image", m.summary ?? null],
        );
        media += 1;
      }
      for (const n of body.notes ?? []) {
        await client.query(`INSERT INTO nodes (id, kind) VALUES ($1, 'note') ON CONFLICT DO NOTHING`, [
          n.id,
        ]);
        await client.query(
          `INSERT INTO notes (id, title, body, provenance) VALUES ($1,$2,$3,$4)
           ON CONFLICT (id) DO UPDATE SET title=EXCLUDED.title, body=EXCLUDED.body, provenance=EXCLUDED.provenance`,
          [n.id, n.title ?? null, n.body, n.provenance ?? null],
        );
        notes += 1;
      }
      for (const s of body.sources ?? []) {
        await client.query(`INSERT INTO nodes (id, kind) VALUES ($1, 'source') ON CONFLICT DO NOTHING`, [
          s.id,
        ]);
        await client.query(
          `INSERT INTO sources (id, title, citation, url) VALUES ($1,$2,$3,$4)
           ON CONFLICT (id) DO UPDATE SET title=EXCLUDED.title, citation=EXCLUDED.citation, url=EXCLUDED.url`,
          [s.id, s.title, s.citation ?? null, s.url ?? null],
        );
        sources += 1;
      }
      for (const e of body.edges ?? []) {
        await client.query(
          `INSERT INTO edges (id, from_id, to_id, type, meta) VALUES ($1,$2,$3,$4,$5::jsonb)
           ON CONFLICT (id) DO UPDATE SET from_id=EXCLUDED.from_id, to_id=EXCLUDED.to_id, type=EXCLUDED.type, meta=EXCLUDED.meta`,
          [e.id, e.from_id, e.to_id, e.type, JSON.stringify(e.meta ?? {})],
        );
        edges += 1;
      }

      return { people, places, events, themes, media, notes, sources, edges };
    });

    return NextResponse.json({ ok: true, upserted: counts });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Import failed" },
      { status: 500 },
    );
  }
}
