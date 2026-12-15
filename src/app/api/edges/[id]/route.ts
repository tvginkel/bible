import { NextResponse } from "next/server";
import { query } from "@/lib/db/client";

export const dynamic = "force-dynamic";

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  await query(`DELETE FROM edges WHERE id = $1`, [id]);
  return NextResponse.json({ ok: true, id });
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const body = await request.json();
  if (body.meta) {
    await query(`UPDATE edges SET meta = $2::jsonb WHERE id = $1`, [id, JSON.stringify(body.meta)]);
  }
  if (body.type) {
    await query(`UPDATE edges SET type = $2 WHERE id = $1`, [id, body.type]);
  }
  const { rows } = await query(`SELECT * FROM edges WHERE id = $1`, [id]);
  return NextResponse.json(rows[0] || { error: "not found" });
}
