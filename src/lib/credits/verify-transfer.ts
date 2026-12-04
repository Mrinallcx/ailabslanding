import {
  createPublicClient,
  decodeEventLog,
  getAddress,
  http,
  type Hash,
} from "viem";
import { mainnet } from "viem/chains";
import {
  ERC20_TRANSFER_ABI,
  getRpcUrl,
  getTreasuryAddress,
  LCX_CHAIN_ID,
  LCX_TOKEN_ADDRESS,
} from "@/lib/credits/lcx-token";

export async function verifyLcxTransfer(input: {
  txHash: string;
  expectedFrom: string;
  minimumAmountWei: bigint;
}) {
  const client = createPublicClient({
    chain: mainnet,
    transport: http(getRpcUrl()),
  });

  const receipt = await client.getTransactionReceipt({
    hash: input.txHash as Hash,
  });

  if (!receipt || receipt.status !== "success") {
    return { ok: false as const, reason: "Transaction not successful." };
  }

  const treasury = getTreasuryAddress();
  const from = getAddress(input.expectedFrom);
  const token = getAddress(LCX_TOKEN_ADDRESS);

  let totalToTreasury = BigInt(0);

  for (const log of receipt.logs) {
    if (getAddress(log.address) !== token) {
      continue;
    }
    try {
      const decoded = decodeEventLog({
        abi: ERC20_TRANSFER_ABI,
        data: log.data,
        topics: log.topics,
      });
      if (decoded.eventName !== "Transfer") {
        continue;
      }
      const args = decoded.args as {
        from: string;
        to: string;
        value: bigint;
      };
      if (
        getAddress(args.from) === from &&
        getAddress(args.to) === treasury
      ) {
        totalToTreasury += args.value;
      }
    } catch {
      continue;
    }
  }

  if (totalToTreasury < input.minimumAmountWei) {
    return {
      ok: false as const,
      reason: "LCX transfer amount is below the plan price.",
    };
  }

  return { ok: true as const, amountWei: totalToTreasury };
}