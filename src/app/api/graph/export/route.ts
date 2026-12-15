import { NextResponse } from "next/server";
import { query } from "@/lib/db/client";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const [people, places, events, themes, media, notes, sources, edges] = await Promise.all([
      query(`SELECT * FROM people ORDER BY name`),
      query(`SELECT * FROM places ORDER BY name`),
      query(`SELECT * FROM events ORDER BY name`),
      query(`SELECT * FROM themes ORDER BY name`),
      query(`SELECT * FROM media ORDER BY title`),
      query(`SELECT * FROM notes ORDER BY id`),
      query(`SELECT * FROM sources ORDER BY title`),
      query(
        `SELECT id, from_id, to_id, type, meta, created_at FROM edges
         WHERE type IN ('REFERS_TO','MENTIONS','PARTICIPATES','LOCATED_AT','ILLUSTRATES','ANNOTATES','FOLLOWS','CONTEMPORANEOUS')
         ORDER BY created_at`,
      ),
    ]);

    const payload = {
      version: 1 as const,
      exported_at: new Date().toISOString(),
      people: people.rows,
      places: places.rows,
      events: events.rows,
      themes: themes.rows,
      media: media.rows,
      notes: notes.rows,
      sources: sources.rows,
      edges: edges.rows,
    };

    return new NextResponse(JSON.stringify(payload, null, 2), {
      headers: {
        "Content-Type": "application/json",
        "Content-Disposition": 'attachment; filename="bible-graph.json"',
      },
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Export failed" },
      { status: 500 },
    );
  }
}
