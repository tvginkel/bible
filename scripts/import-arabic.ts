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

  const data = await fetchBibleSuperSearchJson("svd", "svd-biblesupersearch.json", { force });
  const { verses, unknownBooks } = mapSuperSearchVerses(data, "SVD");
  if (unknownBooks.length) console.warn("Unknown books:", unknownBooks.join(", "));

  const pool = new Pool({ connectionString });
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const result = await importVerses(client, verses);
    await client.query("COMMIT");
    const total = await client.query(`SELECT COUNT(*)::int AS n FROM verses WHERE translation = 'SVD'`);
    console.log(
      `SVD Arabic: upserted=${result.upserted}, skippedEmpty=${result.skippedEmpty}, verses=${total.rows[0].n}`,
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
