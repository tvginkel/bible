import { config } from "dotenv";
import { resolve } from "path";
import { Pool } from "pg";
import { fetchBibleSuperSearchJson, mapSuperSearchVerses } from "../src/lib/import/biblesupersearch";
import { importVerses } from "../src/lib/import/hook";

config({ path: resolve(process.cwd(), ".env.local") });
config({ path: resolve(process.cwd(), ".env") });

async function importModule(
  pool: Pool,
  code: string,
  translation: string,
  filename: string,
  force: boolean,
) {
  const data = await fetchBibleSuperSearchJson(code, filename, { force });
  const { verses, unknownBooks } = mapSuperSearchVerses(data, translation);
  if (unknownBooks.length) console.warn(`${translation} unknown:`, unknownBooks.slice(0, 10).join(", "));
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const result = await importVerses(client, verses);
    await client.query("COMMIT");
    const total = await client.query(`SELECT COUNT(*)::int AS n FROM verses WHERE translation = $1`, [
      translation,
    ]);
    console.log(
      `${translation}: upserted=${result.upserted}, skippedEmpty=${result.skippedEmpty}, verses=${total.rows[0].n}`,
    );
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
}

async function main() {
  const force = process.argv.includes("--fetch");
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error("DATABASE_URL is required");
  const pool = new Pool({ connectionString });
  // WLC OT (Hebrew) + Textus Receptus NT (Greek)
  await importModule(pool, "wlc", "WLC", "wlc-biblesupersearch.json", force);
  await importModule(pool, "tr", "TR", "tr-biblesupersearch.json", force);
  await pool.end();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
