import { NextResponse } from "next/server";
import { getSql } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const sql = getSql();
    const [versionRow] = await sql`SELECT version() AS version`;
    const migrationRows = await sql`
      SELECT count(*)::int AS count FROM app_schema_migrations
    `;
    const accountRows = await sql`
      SELECT count(*)::int AS count FROM accounts
    `;
    return NextResponse.json({
      ok: true,
      postgres: {
        version: versionRow?.version ?? null,
        migrationsApplied: migrationRows[0]?.count ?? 0,
        accounts: accountRows[0]?.count ?? 0,
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Database error";
    return NextResponse.json({ ok: false, error: message }, { status: 503 });
  }
}