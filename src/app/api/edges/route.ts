import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { query } from "@/lib/db/client";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const nodeId = searchParams.get("node");
  if (nodeId) {
    const { rows } = await query(
      `SELECT * FROM edges WHERE from_id = $1 OR to_id = $1 ORDER BY created_at DESC`,
      [nodeId],
    );
    return NextResponse.json({ edges: rows });
  }
  const { rows } = await query(`SELECT * FROM edges ORDER BY created_at DESC LIMIT 200`);
  return NextResponse.json({ edges: rows });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { from_id, to_id, type, meta } = body as {
      from_id?: string;
      to_id?: string;
      type?: string;
      meta?: Record<string, unknown>;
    };
    if (!from_id || !to_id || !type) {
      return NextResponse.json({ error: "from_id, to_id, and type are required" }, { status: 400 });
    }
    const id = body.id || `edge:${randomUUID()}`;
    await query(
      `INSERT INTO edges (id, from_id, to_id, type, meta)
       VALUES ($1, $2, $3, $4, $5::jsonb)
       ON CONFLICT (id) DO UPDATE SET meta = EXCLUDED.meta, type = EXCLUDED.type`,
      [id, from_id, to_id, type, JSON.stringify(meta ?? {})],
    );
    return NextResponse.json({ id, from_id, to_id, type, meta: meta ?? {} });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to create edge" },
      { status: 500 },
    );
  }
}
