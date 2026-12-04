import { getSql } from "@/lib/db";
import { normalizeEmail } from "@/lib/auth/users";

const BLOCK_MONTHS = 12;

export type EmailBlockRow = {
  email: string;
  deleted_at: Date;
  blocked_until: Date;
};

export async function getActiveEmailBlock(email: string) {
  const sql = getSql();
  const normalized = normalizeEmail(email);
  const rows = (await sql`
    SELECT email, deleted_at, blocked_until
    FROM deleted_email_blocks
    WHERE email = ${normalized}
      AND blocked_until > now()
    LIMIT 1
  `) as EmailBlockRow[];
  return rows[0] ?? null;
}

export async function isEmailBlocked(email: string) {
  const row = await getActiveEmailBlock(email);
  return Boolean(row);
}

export async function blockDeletedEmail(email: string) {
  const sql = getSql();
  const normalized = normalizeEmail(email);
  await sql`
    INSERT INTO deleted_email_blocks (email, blocked_until)
    VALUES (
      ${normalized},
      now() + interval '12 months'
    )
    ON CONFLICT (email) DO UPDATE
    SET
      deleted_at = now(),
      blocked_until = now() + interval '12 months'
  `;
}

export function formatBlockUntil(date: Date) {
  return new Intl.DateTimeFormat("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

export { BLOCK_MONTHS };