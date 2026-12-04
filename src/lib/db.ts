import { neon } from "@neondatabase/serverless";

/**
 * Serverless HTTP SQL client for Neon (Next.js / Vercel).
 * Requires DATABASE_URL in the environment (see .env.example).
 */
export function getSql() {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    throw new Error(
      "DATABASE_URL is not set. Run `neon env pull` after `neon login`, or add it to .env.local.",
    );
  }
  return neon(databaseUrl);
}

export type Sql = ReturnType<typeof getSql>;