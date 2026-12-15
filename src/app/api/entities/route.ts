import { NextResponse } from "next/server";
import { query, withTransaction } from "@/lib/db/client";

export const dynamic = "force-dynamic";

function slugify(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 48);
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const kind = body.kind as string;
    if (!kind) return NextResponse.json({ error: "kind required" }, { status: 400 });

    const result = await withTransaction(async (client) => {
      if (kind === "person" || kind === "place" || kind === "event") {
        const name = String(body.name || "").trim();
        if (!name) throw new Error("name required");
        const id = body.id || `${kind}:${slugify(name)}`;
        await client.query(`INSERT INTO nodes (id, kind) VALUES ($1, $2) ON CONFLICT (id) DO NOTHING`, [
          id,
          kind,
        ]);
        if (kind === "person") {
          await client.query(
            `INSERT INTO people (id, name, aliases, summary)
             VALUES ($1, $2, $3, $4)
             ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, summary = COALESCE(EXCLUDED.summary, people.summary)`,
            [id, name, body.aliases ?? [], body.summary ?? null],
          );
        } else if (kind === "place") {
          await client.query(
            `INSERT INTO places (id, name, aliases, lat, lng, summary)
             VALUES ($1, $2, $3, $4, $5, $6)
             ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, summary = COALESCE(EXCLUDED.summary, places.summary)`,
            [id, name, body.aliases ?? [], body.lat ?? null, body.lng ?? null, body.summary ?? null],
          );
        } else {
          await client.query(
            `INSERT INTO events (id, name, date_start, date_end, summary)
             VALUES ($1, $2, $3, $4, $5)
             ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, summary = COALESCE(EXCLUDED.summary, events.summary)`,
            [id, name, body.date_start ?? null, body.date_end ?? null, body.summary ?? null],
          );
        }
        return { id, kind, name };
      }

      if (kind === "note") {
        const id = body.id || `note:${crypto.randomUUID()}`;
        await client.query(`INSERT INTO nodes (id, kind) VALUES ($1, 'note') ON CONFLICT (id) DO NOTHING`, [
          id,
        ]);
        await client.query(
          `INSERT INTO notes (id, title, body, provenance)
           VALUES ($1, $2, $3, $4)
           ON CONFLICT (id) DO UPDATE SET body = EXCLUDED.body, title = EXCLUDED.title`,
          [id, body.title ?? null, body.body ?? "", body.provenance ?? null],
        );
        return { id, kind };
      }

      if (kind === "media") {
        const id = body.id || `media:${crypto.randomUUID()}`;
        await client.query(`INSERT INTO nodes (id, kind) VALUES ($1, 'media') ON CONFLICT (id) DO NOTHING`, [
          id,
        ]);
        await client.query(
          `INSERT INTO media (id, title, url, media_type, summary)
           VALUES ($1, $2, $3, $4, $5)
           ON CONFLICT (id) DO UPDATE SET url = EXCLUDED.url, title = EXCLUDED.title`,
          [id, body.title ?? "Media", body.url ?? "", body.media_type ?? "image", body.summary ?? null],
        );
        return { id, kind };
      }

      throw new Error(`Unsupported kind: ${kind}`);
    });

    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed" },
      { status: 500 },
    );
  }
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const kind = searchParams.get("kind");
  if (kind === "person") {
    const { rows } = await query(`SELECT * FROM people ORDER BY name LIMIT 200`);
    return NextResponse.json({ entities: rows });
  }
  if (kind === "place") {
    const { rows } = await query(`SELECT * FROM places ORDER BY name LIMIT 200`);
    return NextResponse.json({ entities: rows });
  }
  if (kind === "event") {
    const { rows } = await query(`SELECT * FROM events ORDER BY name LIMIT 200`);
    return NextResponse.json({ entities: rows });
  }
  return NextResponse.json({ error: "kind=person|place|event required" }, { status: 400 });
}
