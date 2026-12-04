import { getSql } from "@/lib/db";
import { WELCOME_CREDITS } from "@/lib/credits/plans";

export type AccountCreditsRow = {
  account_id: string;
  balance: number;
  plan_tier: string;
  welcome_granted: boolean;
  updated_at: Date;
};

export async function getOrCreateAccountCredits(accountId: string) {
  const sql = getSql();
  const existing = (await sql`
  SELECT account_id, balance, plan_tier, welcome_granted, updated_at
  FROM account_credits
  WHERE account_id = ${accountId}
  LIMIT 1
`) as AccountCreditsRow[];

  if (existing[0]) {
    return existing[0];
  }

  const rows = (await sql`
    INSERT INTO account_credits (account_id, balance, plan_tier)
    VALUES (${accountId}, 0, 'none')
    ON CONFLICT (account_id) DO NOTHING
    RETURNING account_id, balance, plan_tier, welcome_granted, updated_at
  `) as AccountCreditsRow[];

  if (rows[0]) {
    return rows[0];
  }

  const fallback = (await sql`
    SELECT account_id, balance, plan_tier, welcome_granted, updated_at
    FROM account_credits
    WHERE account_id = ${accountId}
    LIMIT 1
  `) as AccountCreditsRow[];
  return fallback[0];
}

export async function grantWelcomeCredits(accountId: string) {
  const sql = getSql();
  const rows = (await sql`
    UPDATE account_credits
    SET
      balance = balance + ${WELCOME_CREDITS},
      welcome_granted = true,
      plan_tier = CASE
        WHEN plan_tier IN ('none', 'welcome') THEN 'welcome'
        ELSE plan_tier
      END,
      updated_at = now()
    WHERE account_id = ${accountId}
      AND welcome_granted = false
    RETURNING account_id, balance, plan_tier, welcome_granted, updated_at
  `) as AccountCreditsRow[];
  return rows[0] ?? null;
}

export async function addCreditsFromPurchase(input: {
  accountId: string;
  planId: string;
  credits: number;
}) {
  const sql = getSql();
  const rows = (await sql`
    UPDATE account_credits
    SET
      balance = balance + ${input.credits},
      plan_tier = ${input.planId},
      updated_at = now()
    WHERE account_id = ${input.accountId}
    RETURNING account_id, balance, plan_tier, welcome_granted, updated_at
  `) as AccountCreditsRow[];
  return rows[0];
}

export async function findPurchaseByTxHash(txHash: string) {
  const sql = getSql();
  const normalized = txHash.toLowerCase();
  const rows = await sql`
    SELECT id FROM credit_purchases WHERE tx_hash = ${normalized} LIMIT 1
  `;
  return rows[0] ?? null;
}

export async function recordCreditPurchase(input: {
  accountId: string;
  planId: string;
  creditsAdded: number;
  lcxAmount: string;
  txHash: string;
  chainId: number;
  walletAddress: string;
}) {
  const sql = getSql();
  await sql`
    INSERT INTO credit_purchases (
      account_id, plan_id, credits_added, lcx_amount, tx_hash, chain_id, wallet_address
    )
    VALUES (
      ${input.accountId},
      ${input.planId},
      ${input.creditsAdded},
      ${input.lcxAmount},
      ${input.txHash.toLowerCase()},
      ${input.chainId},
      ${input.walletAddress.toLowerCase()}
    )
  `;
}