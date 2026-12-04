import {
  isPixelAvatarUrl,
  pickPixelAvatarUrlForSeed,
  pickRandomPixelAvatarUrl,
} from "@/lib/auth/pixel-avatars";
import { getSql } from "@/lib/db";

export type AccountRow = {
  id: string;
  email: string;
  display_name: string | null;
  password_hash: string | null;
  google_id: string | null;
  image_url: string | null;
  totp_secret: string | null;
  totp_pending_secret: string | null;
  totp_enabled: boolean;
  created_at: Date;
  updated_at: Date;
};

export function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

export async function findAccountByEmail(email: string) {
  const sql = getSql();
  const normalized = normalizeEmail(email);
  const rows = (await sql`
    SELECT id, email, display_name, password_hash, google_id, image_url,
      totp_secret, totp_pending_secret, totp_enabled, created_at, updated_at
    FROM accounts
    WHERE email = ${normalized}
    LIMIT 1
  `) as AccountRow[];
  return rows[0] ?? null;
}

export async function findAccountById(id: string) {
  const sql = getSql();
  const rows = (await sql`
    SELECT id, email, display_name, password_hash, google_id, image_url,
      totp_secret, totp_pending_secret, totp_enabled, created_at, updated_at
    FROM accounts
    WHERE id = ${id}
    LIMIT 1
  `) as AccountRow[];
  return rows[0] ?? null;
}

export async function createPasswordAccount(input: {
  email: string;
  displayName: string;
  passwordHash: string;
}) {
  const sql = getSql();
  const email = normalizeEmail(input.email);
  const avatarUrl = pickRandomPixelAvatarUrl();
  const rows = (await sql`
    INSERT INTO accounts (email, display_name, password_hash, image_url)
    VALUES (${email}, ${input.displayName.trim()}, ${input.passwordHash}, ${avatarUrl})
    RETURNING id, email, display_name, password_hash, google_id, image_url,
      totp_secret, totp_pending_secret, totp_enabled, created_at, updated_at
  `) as AccountRow[];
  return rows[0];
}

export async function upsertGoogleAccount(input: {
  email: string;
  googleId: string;
  displayName: string | null;
}) {
  const sql = getSql();
  const email = normalizeEmail(input.email);

  const existing = await findAccountByEmail(email);
  if (existing) {
    const backfillAvatar = existing.image_url
      ? null
      : pickPixelAvatarUrlForSeed(existing.id);
    const rows = (await sql`
      UPDATE accounts
      SET
        google_id = ${input.googleId},
        display_name = COALESCE(display_name, ${input.displayName}),
        image_url = COALESCE(image_url, ${backfillAvatar}),
        updated_at = now()
      WHERE id = ${existing.id}
      RETURNING id, email, display_name, password_hash, google_id, image_url,
        totp_secret, totp_pending_secret, totp_enabled, created_at, updated_at
    `) as AccountRow[];
    return rows[0];
  }

  const avatarUrl = pickRandomPixelAvatarUrl();
  const rows = (await sql`
    INSERT INTO accounts (email, display_name, google_id, image_url)
    VALUES (${email}, ${input.displayName}, ${input.googleId}, ${avatarUrl})
    RETURNING id, email, display_name, password_hash, google_id, image_url,
      totp_secret, totp_pending_secret, totp_enabled, created_at, updated_at
  `) as AccountRow[];
  return rows[0];
}

export async function setTotpPendingSecret(accountId: string, encrypted: string) {
  const sql = getSql();
  await sql`
    UPDATE accounts
    SET totp_pending_secret = ${encrypted}, updated_at = now()
    WHERE id = ${accountId}
  `;
}

export async function enableTotpForAccount(accountId: string, encryptedSecret: string) {
  const sql = getSql();
  await sql`
    UPDATE accounts
    SET
      totp_secret = ${encryptedSecret},
      totp_pending_secret = NULL,
      totp_enabled = true,
      updated_at = now()
    WHERE id = ${accountId}
  `;
}

export async function deleteAccountById(accountId: string) {
  const sql = getSql();
  await sql`DELETE FROM accounts WHERE id = ${accountId}`;
}

export async function ensureAccountPixelAvatar(accountId: string) {
  const existing = await findAccountById(accountId);
  if (!existing) return null;
  if (existing.image_url && isPixelAvatarUrl(existing.image_url)) {
    return existing.image_url;
  }

  const avatarUrl = pickPixelAvatarUrlForSeed(accountId);
  const sql = getSql();
  const rows = (await sql`
    UPDATE accounts
    SET image_url = ${avatarUrl}, updated_at = now()
    WHERE id = ${accountId}
      AND (
        image_url IS NULL
        OR image_url NOT LIKE '/assets/pixel-avatars/%'
      )
    RETURNING image_url
  `) as { image_url: string }[];
  if (rows[0]?.image_url) return rows[0].image_url;
  if (existing.image_url && isPixelAvatarUrl(existing.image_url)) {
    return existing.image_url;
  }
  return avatarUrl;
}

export async function disableTotpForAccount(accountId: string) {
  const sql = getSql();
  await sql`
    UPDATE accounts
    SET
      totp_secret = NULL,
      totp_pending_secret = NULL,
      totp_enabled = false,
      updated_at = now()
    WHERE id = ${accountId}
  `;
}