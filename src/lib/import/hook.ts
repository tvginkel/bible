import type { PoolClient } from "pg";
import { nodeVerseId } from "../books/canon";

export type VerseInput = {
  translation: string;
  book: string;
  chapter: number;
  verse: number;
  text: string;
};

export async function importVerses(
  client: PoolClient,
  verses: VerseInput[],
): Promise<{ upserted: number; skippedEmpty: number }> {
  let upserted = 0;
  let skippedEmpty = 0;

  for (const v of verses) {
    const text = (v.text ?? "").trim();
    if (!text) {
      skippedEmpty += 1;
      continue;
    }
    const id = nodeVerseId(v.translation, v.book, v.chapter, v.verse);
    await client.query(`INSERT INTO nodes (id, kind) VALUES ($1, 'verse') ON CONFLICT (id) DO NOTHING`, [
      id,
    ]);
    await client.query(
      `INSERT INTO verses (id, translation, book, chapter, verse, text)
       VALUES ($1, $2, $3, $4, $5, $6)
       ON CONFLICT (id) DO UPDATE SET text = EXCLUDED.text`,
      [id, v.translation, v.book, v.chapter, v.verse, text],
    );
    upserted += 1;
  }

  return { upserted, skippedEmpty };
}

/** BP-3 hook: full WEB import lives in scripts/import-web.ts */
export async function importPublicDomainTranslation(
  client: PoolClient,
  translation: string,
  verses: VerseInput[],
): Promise<{ upserted: number; skippedEmpty: number }> {
  return importVerses(
    client,
    verses.map((v) => ({ ...v, translation })),
  );
}
