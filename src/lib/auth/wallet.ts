import { getSql } from "@/lib/db";
import { getAddress, verifyMessage } from "viem";

export function normalizeWallet(address: string) {
  return getAddress(address);
}

export async function setWalletVerifyNonce(
  accountId: string,
  nonce: string,
  expiresAt: Date,
) {
  const sql = getSql();
  await sql`
    UPDATE accounts
    SET
      wallet_verify_nonce = ${nonce},
      wallet_verify_nonce_expires_at = ${expiresAt.toISOString()},
      updated_at = now()
    WHERE id = ${accountId}
  `;
}

export async function verifyAndLinkWallet(input: {
  accountId: string;
  address: string;
  signature: `0x${string}`;
  message: string;
}) {
  const sql = getSql();
  const rows = (await sql`
    SELECT
      id,
      wallet_address,
      wallet_verify_nonce,
      wallet_verify_nonce_expires_at
    FROM accounts
    WHERE id = ${input.accountId}
    LIMIT 1
  `) as {
    id: string;
    wallet_address: string | null;
    wallet_verify_nonce: string | null;
    wallet_verify_nonce_expires_at: Date | null;
  }[];

  const account = rows[0];
  if (!account?.wallet_verify_nonce) {
    return { ok: false as const, message: "Request a new verification message." };
  }

  const expires = account.wallet_verify_nonce_expires_at;
  if (!expires || new Date(expires) < new Date()) {
    return { ok: false as const, message: "Verification message expired." };
  }

  if (input.message !== account.wallet_verify_nonce) {
    return { ok: false as const, message: "Invalid verification message." };
  }

  const address = normalizeWallet(input.address);
  const valid = await verifyMessage({
    address,
    message: input.message,
    signature: input.signature,
  });

  if (!valid) {
    return { ok: false as const, message: "Signature did not match." };
  }

  const taken = (await sql`
    SELECT id FROM accounts
    WHERE wallet_address = ${address} AND id <> ${input.accountId}
    LIMIT 1
  `) as { id: string }[];

  if (taken[0]) {
    return {
      ok: false as const,
      message: "This wallet is linked to another account.",
    };
  }

  await sql`
    UPDATE accounts
    SET
      wallet_address = ${address},
      wallet_verified_at = now(),
      wallet_verify_nonce = NULL,
      wallet_verify_nonce_expires_at = NULL,
      updated_at = now()
    WHERE id = ${input.accountId}
  `;

  return { ok: true as const, address };
}

export async function getWalletForAccount(accountId: string) {
  const sql = getSql();
  const rows = (await sql`
    SELECT wallet_address, wallet_verified_at
    FROM accounts
    WHERE id = ${accountId}
    LIMIT 1
  `) as {
    wallet_address: string | null;
    wallet_verified_at: Date | null;
  }[];
  return rows[0] ?? null;
}