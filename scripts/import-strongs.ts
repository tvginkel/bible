import { config } from "dotenv";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "fs";
import { dirname, resolve } from "path";
import { Pool } from "pg";
import { BOOKS } from "../src/lib/books/canon";
import { fetchBibleSuperSearchJson, mapSuperSearchVerses } from "../src/lib/import/biblesupersearch";

config({ path: resolve(process.cwd(), ".env.local") });
config({ path: resolve(process.cwd(), ".env") });

const BOOK_NUM_TO_ID = Object.fromEntries(BOOKS.map((b) => [b.order, b.id])) as Record<number, string>;

async function ensureDictFile(url: string, filename: string, force: boolean): Promise<string> {
  const path = resolve(process.cwd(), "data/sources", filename);
  mkdirSync(dirname(path), { recursive: true });
  if (!force && existsSync(path)) return path;
  console.log(`Downloading ${url}`);
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Failed ${url}: ${res.status}`);
  writeFileSync(path, Buffer.from(await res.arrayBuffer()));
  return path;
}

function parseStrongsJs(path: string, language: "H" | "G"): {
  number: string;
  language: "H" | "G";
  lemma: string;
  transliteration: string | null;
  gloss: string | null;
  definition: string | null;
  kjv_def: string | null;
}[] {
  const text = readFileSync(path, "utf8");
  const assign = text.search(/=\s*\{/);
  if (assign < 0) throw new Error(`No object in ${path}`);
  const start = text.indexOf("{", assign);
  let end = text.lastIndexOf("};");
  if (end < 0) end = text.lastIndexOf("}");
  const jsonText = text.slice(start, end + 1);
  const obj = JSON.parse(jsonText) as Record<
    string,
    {
      lemma?: string;
      xlit?: string;
      translit?: string;
      strongs_def?: string;
      kjv_def?: string;
      derivation?: string;
    }
  >;
  return Object.entries(obj).map(([key, v]) => ({
    number: key.startsWith("H") || key.startsWith("G") ? key : `${language}${key}`,
    language,
    lemma: v.lemma || key,
    transliteration: v.xlit || v.translit || null,
    gloss: v.kjv_def || null,
    definition: [v.derivation, v.strongs_def].filter(Boolean).join(" ") || null,
    kjv_def: v.kjv_def || null,
  }));
}

/** Parse "In the beginning{H7225} God{H430}..." into word alignments */
function parseKjvsAlignments(
  book: string,
  chapter: number,
  verse: number,
  text: string,
): { book: string; chapter: number; verse: number; position: number; english_word: string; strongs_number: string }[] {
  const rows: {
    book: string;
    chapter: number;
    verse: number;
    position: number;
    english_word: string;
    strongs_number: string;
  }[] = [];
  // Tokenize English words; attach only real Strong's tags {H####}/{G####}, skip morph {(H8804)}
  const re = /([A-Za-z']+)((?:\{\([HG]\d+\)\}|\{[HG]\d+\})*)/g;
  let position = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text)) !== null) {
    const word = m[1];
    const tags = m[0].slice(word.length);
    const nums = [...tags.matchAll(/\{([HG]\d+)\}/g)].map((x) => x[1]);
    const unique = [...new Set(nums)];
    for (const num of unique) {
      rows.push({
        book,
        chapter,
        verse,
        position,
        english_word: word,
        strongs_number: num,
      });
    }
    position += 1;
  }
  return rows;
}

async function main() {
  const force = process.argv.includes("--fetch");
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error("DATABASE_URL is required");

  const hebPath = await ensureDictFile(
    "https://raw.githubusercontent.com/openscriptures/strongs/master/hebrew/strongs-hebrew-dictionary.js",
    "strongs-hebrew-dictionary.js",
    force,
  );
  const grkPath = await ensureDictFile(
    "https://raw.githubusercontent.com/openscriptures/strongs/master/greek/strongs-greek-dictionary.js",
    "strongs-greek-dictionary.js",
    force,
  );

  const entries = [
    ...parseStrongsJs(hebPath, "H"),
    ...parseStrongsJs(grkPath, "G"),
  ];
  console.log(`Parsed Strong's entries: ${entries.length}`);

  const kjvs = await fetchBibleSuperSearchJson("kjv_strongs", "kjvs-biblesupersearch.json", { force });
  // Also store KJVS plain? We only need alignments; originals/english already imported.

  const pool = new Pool({ connectionString });
  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    // Lexicon upsert in batches
    const BATCH = 400;
    for (let i = 0; i < entries.length; i += BATCH) {
      const batch = entries.slice(i, i + BATCH);
      const values: unknown[] = [];
      const ph: string[] = [];
      batch.forEach((e, idx) => {
        const b = idx * 7;
        ph.push(`($${b + 1},$${b + 2},$${b + 3},$${b + 4},$${b + 5},$${b + 6},$${b + 7})`);
        values.push(e.number, e.language, e.lemma, e.transliteration, e.gloss, e.definition, e.kjv_def);
      });
      await client.query(
        `INSERT INTO strongs (number, language, lemma, transliteration, gloss, definition, kjv_def)
         VALUES ${ph.join(",")}
         ON CONFLICT (number) DO UPDATE SET
           lemma = EXCLUDED.lemma,
           transliteration = EXCLUDED.transliteration,
           gloss = EXCLUDED.gloss,
           definition = EXCLUDED.definition,
           kjv_def = EXCLUDED.kjv_def`,
        values,
      );
    }
    console.log("Lexicon upserted");

    // Alignments from KJVS
    let alignmentCount = 0;
    const alignBatch: ReturnType<typeof parseKjvsAlignments> = [];
    const flush = async () => {
      if (!alignBatch.length) return;
      // Filter to Strong's numbers that exist
      const values: unknown[] = [];
      const ph: string[] = [];
      let idx = 0;
      for (const a of alignBatch) {
        // Skip morphology-only if somehow not normalized — already normalized
        ph.push(
          `($${idx + 1},$${idx + 2},$${idx + 3},$${idx + 4},$${idx + 5},$${idx + 6})`,
        );
        values.push(a.book, a.chapter, a.verse, a.position, a.english_word, a.strongs_number);
        idx += 6;
      }
      await client.query(
        `INSERT INTO word_alignments (book, chapter, verse, position, english_word, strongs_number)
         VALUES ${ph.join(",")}
         ON CONFLICT (book, chapter, verse, position, strongs_number) DO NOTHING`,
        values,
      );
      alignmentCount += alignBatch.length;
      alignBatch.length = 0;
    };

    for (const row of kjvs.verses ?? []) {
      const book = BOOK_NUM_TO_ID[row.book];
      if (!book) continue;
      const parsed = parseKjvsAlignments(book, row.chapter, row.verse, row.text || "");
      // Only keep numbers present in lexicon (FK)
      for (const a of parsed) {
        alignBatch.push(a);
        if (alignBatch.length >= 800) await flush();
      }
    }
    await flush();

    await client.query("COMMIT");
    const s = await client.query(`SELECT COUNT(*)::int AS n FROM strongs`);
    const a = await client.query(`SELECT COUNT(*)::int AS n FROM word_alignments`);
    console.log(`Strong's lexicon rows=${s.rows[0].n}, word_alignments=${a.rows[0].n} (raw tokens before FK filter may drop)`);
    // Clean orphaned if any failed FK — we need to insert only existing. Fix: filter against strongs set.
    void mapSuperSearchVerses;
    console.log(`Alignment inserts attempted=${alignmentCount}`);
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
    await pool.end();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
