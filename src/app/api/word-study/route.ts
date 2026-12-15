import { NextResponse } from "next/server";
import { isOt } from "@/lib/books/canon";
import { query } from "@/lib/db/client";
import { culturalNotesForText, culturalNotesForWord } from "@/lib/cultural/notes";
import { buildStudySummary } from "@/lib/study/summary";

export const dynamic = "force-dynamic";

function normalizeWord(word: string): string {
  return word.toLowerCase().replace(/[^a-z']/g, "");
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const wordRaw = searchParams.get("word") || "";
    const book = (searchParams.get("book") || "").toUpperCase();
    const chapter = Number(searchParams.get("chapter") || "0");
    const verse = Number(searchParams.get("verse") || "0");
    const word = normalizeWord(wordRaw);

    if (!book || !chapter || !verse) {
      return NextResponse.json({ error: "book, chapter, verse required" }, { status: 400 });
    }

    const originalTranslation = isOt(book) ? "WLC" : "TR";
    const originalLang = isOt(book) ? "hebrew" : "greek";

    const parallels = await query<{ translation: string; text: string }>(
      `SELECT translation, text FROM verses
       WHERE book = $1 AND chapter = $2 AND verse = $3
         AND translation = ANY($4::text[])
       ORDER BY array_position($4::text[], translation)`,
      [book, chapter, verse, ["WEB", "KJV", "ASV", originalTranslation]],
    );

    const webText = parallels.rows.find((r) => r.translation === "WEB")?.text
      || parallels.rows.find((r) => r.translation === "KJV")?.text
      || "";
    const originalText =
      parallels.rows.find((r) => r.translation === originalTranslation)?.text || "";

    let alignments: {
      position: number;
      english_word: string;
      strongs_number: string;
      lemma: string | null;
      transliteration: string | null;
      gloss: string | null;
      definition: string | null;
      kjv_def: string | null;
      language: string | null;
    }[] = [];

    if (word) {
      const { rows } = await query(
        `SELECT wa.position, wa.english_word, wa.strongs_number,
                s.lemma, s.transliteration, s.gloss, s.definition, s.kjv_def, s.language
         FROM word_alignments wa
         LEFT JOIN strongs s ON s.number = wa.strongs_number
         WHERE wa.book = $1 AND wa.chapter = $2 AND wa.verse = $3
           AND lower(wa.english_word) = $4
         ORDER BY wa.position, wa.strongs_number`,
        [book, chapter, verse, word],
      );
      alignments = rows as typeof alignments;

      // Fallback: any alignment in verse whose english word contains the query
      if (!alignments.length) {
        const { rows: fuzzy } = await query(
          `SELECT wa.position, wa.english_word, wa.strongs_number,
                  s.lemma, s.transliteration, s.gloss, s.definition, s.kjv_def, s.language
           FROM word_alignments wa
           LEFT JOIN strongs s ON s.number = wa.strongs_number
           WHERE wa.book = $1 AND wa.chapter = $2 AND wa.verse = $3
             AND lower(wa.english_word) LIKE $4
           ORDER BY wa.position
           LIMIT 12`,
          [book, chapter, verse, `%${word}%`],
        );
        alignments = fuzzy as typeof alignments;
      }
    } else {
      const { rows } = await query(
        `SELECT wa.position, wa.english_word, wa.strongs_number,
                s.lemma, s.transliteration, s.gloss, s.definition, s.kjv_def, s.language
         FROM word_alignments wa
         LEFT JOIN strongs s ON s.number = wa.strongs_number
         WHERE wa.book = $1 AND wa.chapter = $2 AND wa.verse = $3
         ORDER BY wa.position, wa.strongs_number
         LIMIT 80`,
        [book, chapter, verse],
      );
      alignments = rows as typeof alignments;
    }

    const primary = alignments[0];
    let similar: {
      number: string;
      lemma: string;
      gloss: string | null;
      language: string;
    }[] = [];

    if (word) {
      const lang = primary?.language || (isOt(book) ? "H" : "G");
      const { rows } = await query(
        `SELECT number, lemma, gloss, language
         FROM strongs
         WHERE language = $1
           AND (
             lower(coalesce(gloss,'')) LIKE $2
             OR lower(coalesce(kjv_def,'')) LIKE $2
           )
         ORDER BY number
         LIMIT 20`,
        [lang, `%${word}%`],
      );
      similar = rows as typeof similar;
    }

    const cultural = [
      ...culturalNotesForWord(word),
      ...culturalNotesForText(webText),
    ].filter((n, i, arr) => arr.findIndex((x) => x.id === n.id) === i);

    const summary = buildStudySummary({
      book,
      chapter,
      verse,
      verseText: webText,
      word: word || undefined,
    });

    return NextResponse.json({
      book,
      chapter,
      verse,
      word: word || null,
      originalLanguage: originalLang,
      originalTranslation,
      originalText,
      parallels: parallels.rows.filter((r) => ["WEB", "KJV", "ASV"].includes(r.translation)),
      alignments,
      primaryLemma: primary
        ? {
            number: primary.strongs_number,
            lemma: primary.lemma,
            transliteration: primary.transliteration,
            gloss: primary.gloss || primary.kjv_def,
            definition: primary.definition,
            language: primary.language,
          }
        : null,
      similarLemmas: similar,
      summary,
      cultural,
      wordBreakdown: alignments.map((a) => ({
        english: a.english_word,
        strongs: a.strongs_number,
        lemma: a.lemma,
        gloss: a.gloss || a.kjv_def,
      })),
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "word-study failed" },
      { status: 500 },
    );
  }
}
