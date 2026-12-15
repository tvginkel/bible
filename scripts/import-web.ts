import { config } from "dotenv";
import { resolve } from "path";
import { Pool } from "pg";
import { fetchBibleSuperSearchJson, mapSuperSearchVerses } from "../src/lib/import/biblesupersearch";
import { importVerses } from "../src/lib/import/hook";

config({ path: resolve(process.cwd(), ".env.local") });
config({ path: resolve(process.cwd(), ".env") });

async function main() {
  const force = process.argv.includes("--fetch");
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error("DATABASE_URL is required");

  const data = await fetchBibleSuperSearchJson("web", "web-biblesupersearch.json", { force });
  const { verses, unknownBooks } = mapSuperSearchVerses(data, "WEB");
  if (unknownBooks.length) {
    console.warn("Unknown books skipped:", unknownBooks.join(", "));
  }

  const pool = new Pool({ connectionString });
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const result = await importVerses(client, verses);
    await client.query("COMMIT");
    const books = await client.query(
      `SELECT COUNT(DISTINCT book)::int AS books FROM verses WHERE translation = 'WEB'`,
    );
    const total = await client.query(`SELECT COUNT(*)::int AS n FROM verses WHERE translation = 'WEB'`);
    console.log(
      `WEB import done: upserted=${result.upserted}, skippedEmpty=${result.skippedEmpty}, books=${books.rows[0].books}, verses=${total.rows[0].n}`,
    );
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
