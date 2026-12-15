import { config } from "dotenv";
import { readFileSync } from "fs";
import { resolve } from "path";
import { Pool } from "pg";

config({ path: resolve(process.cwd(), ".env.local") });
config({ path: resolve(process.cwd(), ".env") });

async function main() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DATABASE_URL is required");
  }
  const pool = new Pool({ connectionString });
  const schemaPath = resolve(process.cwd(), "src/lib/db/schema.sql");
  const sql = readFileSync(schemaPath, "utf8");
  await pool.query(sql);
  console.log("Schema applied from src/lib/db/schema.sql");
  await pool.end();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
