import { query } from "./client";
import type { Verse } from "./types";

const DEFAULT_TRANSLATION = process.env.NEXT_PUBLIC_DEFAULT_TRANSLATION || "WEB";

export async function listBooksWithCounts(translation = DEFAULT_TRANSLATION): Promise<
  { book: string; chapters: number; verses: number }[]
> {
  const { rows } = await query<{ book: string; chapters: string; verses: string }>(
    `SELECT book,
            COUNT(DISTINCT chapter)::text AS chapters,
            COUNT(*)::text AS verses
     FROM verses
     WHERE translation = $1
     GROUP BY book`,
    [translation],
  );
  return rows.map((r) => ({
    book: r.book,
    chapters: Number(r.chapters),
    verses: Number(r.verses),
  }));
}

export async function listChapters(book: string, translation = DEFAULT_TRANSLATION): Promise<number[]> {
  const { rows } = await query<{ chapter: number }>(
    `SELECT DISTINCT chapter FROM verses WHERE translation = $1 AND book = $2 ORDER BY chapter`,
    [translation, book.toUpperCase()],
  );
  return rows.map((r) => r.chapter);
}

export async function getChapterVerses(
  book: string,
  chapter: number,
  translation = DEFAULT_TRANSLATION,
): Promise<Verse[]> {
  const { rows } = await query<Verse>(
    `SELECT id, translation, book, chapter, verse, text
     FROM verses
     WHERE translation = $1 AND book = $2 AND chapter = $3
     ORDER BY verse`,
    [translation, book.toUpperCase(), chapter],
  );
  return rows;
}

export async function getVerseText(
  book: string,
  chapter: number,
  verse: number,
  translation: string,
): Promise<string | null> {
  const { rows } = await query<{ text: string }>(
    `SELECT text FROM verses WHERE translation = $1 AND book = $2 AND chapter = $3 AND verse = $4`,
    [translation, book.toUpperCase(), chapter, verse],
  );
  return rows[0]?.text ?? null;
}

export async function getParallelVerses(
  book: string,
  chapter: number,
  verse: number,
  translations: string[] = ["WEB", "KJV", "ASV"],
): Promise<{ translation: string; text: string }[]> {
  const { rows } = await query<{ translation: string; text: string }>(
    `SELECT translation, text FROM verses
     WHERE book = $1 AND chapter = $2 AND verse = $3 AND translation = ANY($4::text[])
     ORDER BY array_position($4::text[], translation)`,
    [book.toUpperCase(), chapter, verse, translations],
  );
  return rows;
}
