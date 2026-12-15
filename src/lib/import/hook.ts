import type { PoolClient } from "pg";
import { nodeVerseId } from "../books/canon";

export type VerseInput = {
  translation: string;
  book: string;
  chapter: number;
  verse: number;
  text: string;
};

const BATCH = 500;

export async function importVerses(
  client: PoolClient,
  verses: VerseInput[],
): Promise<{ upserted: number; skippedEmpty: number }> {
  let upserted = 0;
  let skippedEmpty = 0;
  const nonempty: VerseInput[] = [];
  for (const v of verses) {
    const text = (v.text ?? "").trim();
    if (!text) {
      skippedEmpty += 1;
      continue;
    }
    nonempty.push({ ...v, text });
  }

  for (let i = 0; i < nonempty.length; i += BATCH) {
    const batch = nonempty.slice(i, i + BATCH);
    const nodeValues: unknown[] = [];
    const nodePlaceholders: string[] = [];
    const verseValues: unknown[] = [];
    const versePlaceholders: string[] = [];

    batch.forEach((v, idx) => {
      const id = nodeVerseId(v.translation, v.book, v.chapter, v.verse);
      const n = idx * 2;
      nodePlaceholders.push(`($${n + 1}, $${n + 2})`);
      nodeValues.push(id, "verse");

      const b = idx * 6;
      versePlaceholders.push(
        `($${b + 1}, $${b + 2}, $${b + 3}, $${b + 4}, $${b + 5}, $${b + 6})`,
      );
      verseValues.push(id, v.translation, v.book, v.chapter, v.verse, v.text);
    });

    await client.query(
      `INSERT INTO nodes (id, kind) VALUES ${nodePlaceholders.join(",")}
       ON CONFLICT (id) DO NOTHING`,
      nodeValues,
    );
    await client.query(
      `INSERT INTO verses (id, translation, book, chapter, verse, text)
       VALUES ${versePlaceholders.join(",")}
       ON CONFLICT (id) DO UPDATE SET text = EXCLUDED.text`,
      verseValues,
    );
    upserted += batch.length;
    if ((i / BATCH) % 10 === 0) {
      console.log(`  … ${Math.min(i + BATCH, nonempty.length)} / ${nonempty.length}`);
    }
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
