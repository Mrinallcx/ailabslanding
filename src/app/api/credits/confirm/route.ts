import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/auth";
import { getWalletForAccount } from "@/lib/auth/wallet";
import {
  addCreditsFromPurchase,
  findPurchaseByTxHash,
  recordCreditPurchase,
} from "@/lib/credits/db";
import { lcxAmountToWei } from "@/lib/credits/lcx-token";
import { getCreditPlan } from "@/lib/credits/plans";
import { verifyLcxTransfer } from "@/lib/credits/verify-transfer";

const bodySchema = z.object({
  planId: z.enum(["builder", "scale"]),
  txHash: z.string().regex(/^0x[a-fA-F0-9]{64}$/),
});

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let treasuryConfigured = true;
  try {
    const { getTreasuryAddress } = await import("@/lib/credits/lcx-token");
    getTreasuryAddress();
  } catch {
    treasuryConfigured = false;
  }

  if (!treasuryConfigured) {
    return NextResponse.json(
      { error: "Payments are not configured yet." },
      { status: 503 },
    );
  }

  const json = await request.json();
  const parsed = bodySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const plan = getCreditPlan(parsed.data.planId);
  if (!plan) {
    return NextResponse.json({ error: "Unknown plan" }, { status: 400 });
  }

  const wallet = await getWalletForAccount(session.user.id);
  if (!wallet?.wallet_address || !wallet.wallet_verified_at) {
    return NextResponse.json(
      { error: "Verify your wallet first." },
      { status: 400 },
    );
  }

  const existing = await findPurchaseByTxHash(parsed.data.txHash);
  if (existing) {
    return NextResponse.json(
      { error: "This transaction was already processed." },
      { status: 409 },
    );
  }

  const minimumWei = lcxAmountToWei(plan.lcxPrice);

  const verified = await verifyLcxTransfer({
    txHash: parsed.data.txHash,
    expectedFrom: wallet.wallet_address,
    minimumAmountWei: minimumWei,
  });

  if (!verified.ok) {
    return NextResponse.json({ error: verified.reason }, { status: 400 });
  }

  await recordCreditPurchase({
    accountId: session.user.id,
    planId: plan.id,
    creditsAdded: plan.credits,
    lcxAmount: verified.amountWei.toString(),
    txHash: parsed.data.txHash,
    chainId: 1,
    walletAddress: wallet.wallet_address,
  });

  const updated = await addCreditsFromPurchase({
    accountId: session.user.id,
    planId: plan.id,
    credits: plan.credits,
  });

  return NextResponse.json({
    ok: true,
    balance: updated?.balance ?? 0,
    planTier: updated?.plan_tier ?? plan.id,
    creditsAdded: plan.credits,
  });
}