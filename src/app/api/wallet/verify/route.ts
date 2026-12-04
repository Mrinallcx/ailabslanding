import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/auth";
import { verifyAndLinkWallet } from "@/lib/auth/wallet";
import { grantWelcomeCredits } from "@/lib/credits/db";

const bodySchema = z.object({
  address: z.string().min(1),
  signature: z.string().regex(/^0x[a-fA-F0-9]+$/),
  message: z.string().min(1),
});

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const json = await request.json();
  const parsed = bodySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const result = await verifyAndLinkWallet({
    accountId: session.user.id,
    address: parsed.data.address,
    signature: parsed.data.signature as `0x${string}`,
    message: parsed.data.message,
  });

  if (!result.ok) {
    return NextResponse.json({ error: result.message }, { status: 400 });
  }

  await grantWelcomeCredits(session.user.id);

  return NextResponse.json({
    ok: true,
    address: result.address,
  });
}