import { NextResponse } from "next/server";
import { query } from "@/lib/db/client";
import { nodeVerseId } from "@/lib/books/canon";

export const dynamic = "force-dynamic";

/** Lookup verses by id list or by book/chapter/verse + translation. */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const ids = (searchParams.get("ids") || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  if (ids.length) {
    const { rows } = await query(
      `SELECT id, translation, book, chapter, verse, text FROM verses WHERE id = ANY($1::text[])`,
      [ids],
    );
    return NextResponse.json({ verses: rows });
  }

  const book = (searchParams.get("book") || "").toUpperCase();
  const chapter = Number(searchParams.get("chapter") || "0");
  const verse = Number(searchParams.get("verse") || "0");
  const translation = searchParams.get("translation") || process.env.NEXT_PUBLIC_DEFAULT_TRANSLATION || "WEB";
  if (book && chapter && verse) {
    const id = nodeVerseId(translation, book, chapter, verse);
    const { rows } = await query(
      `SELECT id, translation, book, chapter, verse, text FROM verses WHERE id = $1`,
      [id],
    );
    return NextResponse.json({ verses: rows });
  }

  const q = searchParams.get("q");
  if (q) {
    const { rows } = await query(
      `SELECT id, translation, book, chapter, verse, text FROM verses
       WHERE translation = $1 AND text ILIKE $2
       ORDER BY book, chapter, verse
       LIMIT 30`,
      [translation, `%${q}%`],
    );
    return NextResponse.json({ verses: rows });
  }

  return NextResponse.json({ error: "Provide ids, book/chapter/verse, or q" }, { status: 400 });
}
