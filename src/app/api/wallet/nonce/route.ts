import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { setWalletVerifyNonce } from "@/lib/auth/wallet";

export async function POST() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const nonce = randomUUID();
  const message = `LCX AI Labs — verify wallet ownership

Account: ${session.user.id}
Nonce: ${nonce}

This does not trigger a blockchain transaction.`;

  const expiresAt = new Date(Date.now() + 10 * 60 * 1000);
  await setWalletVerifyNonce(session.user.id, message, expiresAt);

  return NextResponse.json({ message, expiresAt: expiresAt.toISOString() });
}