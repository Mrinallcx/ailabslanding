import { readFileSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { neon } from "@neondatabase/serverless";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");
const migrationsDir = join(root, "sql", "migrations");

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  console.error("DATABASE_URL is required");
  process.exit(1);
}

const sql = neon(databaseUrl);

function splitStatements(body) {
  return body
    .split(";")
    .map((s) => s.trim())
    .filter((s) => s.length > 0 && !s.startsWith("--"));
}

async function main() {
  await sql`
    CREATE TABLE IF NOT EXISTS app_schema_migrations (
      id SERIAL PRIMARY KEY,
      name TEXT NOT NULL UNIQUE,
      applied_at TIMESTAMPTZ NOT NULL DEFAULT now()
    )
  `;

  const files = readdirSync(migrationsDir)
    .filter((f) => f.endsWith(".sql"))
    .sort();

  for (const file of files) {
    const name = file;
    const existing = await sql`
      SELECT 1 AS ok FROM app_schema_migrations WHERE name = ${name} LIMIT 1
    `;
    if (existing.length > 0) {
      console.log(`skip ${name} (already applied)`);
      continue;
    }

    const body = readFileSync(join(migrationsDir, file), "utf8");
    const statements = splitStatements(body);
    if (statements.length === 0) {
      console.error(`skip ${name}: no SQL statements parsed (fix migration file)`);
      process.exit(1);
    }
    console.log(`apply ${name}...`);
    for (const statement of statements) {
      const result = await sql.query(`${statement};`);
      if (result instanceof Error) {
        throw result;
      }
    }
    await sql`INSERT INTO app_schema_migrations (name) VALUES (${name})`;
    console.log(`applied ${name} (${statements.length} statement(s))`);
  }

  console.log("migrations complete");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});