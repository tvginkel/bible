import { createWriteStream, existsSync, mkdirSync, readFileSync } from "fs";
import { dirname, resolve } from "path";
import { pipeline } from "stream/promises";
import { Readable } from "stream";
import { BOOKS, BOOK_NAME_TO_ID } from "../books/canon";
import type { VerseInput } from "./hook";

export type SuperSearchVerse = {
  book_name: string;
  book: number;
  chapter: number;
  verse: number;
  text: string;
};

export type SuperSearchFile = {
  metadata?: Record<string, unknown>;
  verses: SuperSearchVerse[];
};

/** Protestant order book number (1–66) → our id */
const BOOK_NUM_TO_ID = Object.fromEntries(BOOKS.map((b) => [b.order, b.id])) as Record<
  number,
  string
>;

export function cachePath(filename: string): string {
  return resolve(process.cwd(), "data/sources", filename);
}

export async function fetchBibleSuperSearchJson(
  bible: string,
  filename: string,
  opts: { force?: boolean } = {},
): Promise<SuperSearchFile> {
  const path = cachePath(filename);
  mkdirSync(dirname(path), { recursive: true });
  if (!opts.force && existsSync(path)) {
    return JSON.parse(readFileSync(path, "utf8")) as SuperSearchFile;
  }
  const url = `https://api.biblesupersearch.com/api/download?bible=${encodeURIComponent(bible)}&format=json`;
  console.log(`Downloading ${url}`);
  const res = await fetch(url);
  if (!res.ok || !res.body) {
    throw new Error(`Download failed: ${res.status} ${res.statusText}`);
  }
  const fileStream = createWriteStream(path);
  // @ts-expect-error Node Readable.fromWeb typing
  await pipeline(Readable.fromWeb(res.body), fileStream);
  return JSON.parse(readFileSync(path, "utf8")) as SuperSearchFile;
}

export function mapSuperSearchVerses(
  data: SuperSearchFile,
  translation: string,
): { verses: VerseInput[]; unknownBooks: string[] } {
  const unknownBooks = new Set<string>();
  const verses: VerseInput[] = [];
  for (const row of data.verses ?? []) {
    const book =
      BOOK_NAME_TO_ID[row.book_name] ||
      BOOK_NUM_TO_ID[row.book] ||
      undefined;
    if (!book) {
      unknownBooks.add(row.book_name || String(row.book));
      continue;
    }
    verses.push({
      translation,
      book,
      chapter: row.chapter,
      verse: row.verse,
      text: row.text ?? "",
    });
  }
  return { verses, unknownBooks: [...unknownBooks] };
}
