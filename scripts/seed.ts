import { config } from "dotenv";
import { resolve } from "path";
import { Pool } from "pg";
import { nodeVerseId } from "../src/lib/books/canon";

config({ path: resolve(process.cwd(), ".env.local") });
config({ path: resolve(process.cwd(), ".env") });

async function ensureNode(pool: Pool, id: string, kind: string) {
  await pool.query(
    `INSERT INTO nodes (id, kind) VALUES ($1, $2) ON CONFLICT (id) DO NOTHING`,
    [id, kind],
  );
}

async function main() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error("DATABASE_URL is required");
  const pool = new Pool({ connectionString });

  const stubs = [
    { book: "GEN", chapter: 1, verse: 1, text: "In the beginning, God created the heavens and the earth." },
    {
      book: "GEN",
      chapter: 1,
      verse: 2,
      text: "The earth was formless and empty. Darkness was on the surface of the deep and God’s Spirit was hovering over the surface of the waters.",
    },
    { book: "GEN", chapter: 1, verse: 3, text: "God said, “Let there be light,” and there was light." },
  ];

  for (const v of stubs) {
    const id = nodeVerseId("WEB", v.book, v.chapter, v.verse);
    await ensureNode(pool, id, "verse");
    await pool.query(
      `INSERT INTO verses (id, translation, book, chapter, verse, text)
       VALUES ($1, 'WEB', $2, $3, $4, $5)
       ON CONFLICT (id) DO UPDATE SET text = EXCLUDED.text`,
      [id, v.book, v.chapter, v.verse, v.text],
    );
  }

  const personId = "person:god";
  await ensureNode(pool, personId, "person");
  await pool.query(
    `INSERT INTO people (id, name, aliases, summary)
     VALUES ($1, 'God', ARRAY['YHWH','LORD'], 'The Creator')
     ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name`,
    [personId],
  );

  const edgeId = "edge:mentions:gen1.1-god";
  await pool.query(
    `INSERT INTO edges (id, from_id, to_id, type, meta)
     VALUES ($1, $2, $3, 'MENTIONS', $4::jsonb)
     ON CONFLICT (id) DO NOTHING`,
    [
      edgeId,
      nodeVerseId("WEB", "GEN", 1, 1),
      personId,
      JSON.stringify({ certainty: "certain", source: "seed" }),
    ],
  );

  console.log("Seeded GEN 1:1–3 (WEB stub) + person:god MENTIONS edge");
  await pool.end();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
