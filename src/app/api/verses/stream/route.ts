import { NextResponse } from "next/server";
import { BOOKS } from "@/lib/books/canon";
import { query } from "@/lib/db/client";

export const dynamic = "force-dynamic";

/**
 * Return verse texts from a starting ref through end of book (or whole book).
 * Query: book, chapter?, verse?, translation?
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const book = (searchParams.get("book") || "").toUpperCase();
  const chapter = Number(searchParams.get("chapter") || "1");
  const verse = Number(searchParams.get("verse") || "1");
  const translation = searchParams.get("translation") || process.env.NEXT_PUBLIC_DEFAULT_TRANSLATION || "WEB";

  if (!BOOKS.some((b) => b.id === book)) {
    return NextResponse.json({ error: "Unknown book" }, { status: 400 });
  }

  const { rows } = await query<{
    book: string;
    chapter: number;
    verse: number;
    text: string;
  }>(
    `SELECT book, chapter, verse, text
     FROM verses
     WHERE translation = $1
       AND book = $2
       AND (
         chapter > $3
         OR (chapter = $3 AND verse >= $4)
       )
     ORDER BY chapter, verse`,
    [translation, book, chapter, verse],
  );

  return NextResponse.json({
    translation,
    book,
    start: { chapter, verse },
    verses: rows.map((r) => ({
      chapter: r.chapter,
      verse: r.verse,
      text: r.text,
    })),
  });
}
