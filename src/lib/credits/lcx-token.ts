import { parseUnits } from "viem";

/** LCX ERC-20 on Ethereum mainnet */
export const LCX_TOKEN_ADDRESS =
  "0x8cd41041505885ef0ad3858181d66f17be8aae7e" as const;

export const LCX_CHAIN_ID = 1;

export const ERC20_TRANSFER_ABI = [
  {
    type: "function",
    name: "transfer",
    stateMutability: "nonpayable",
    inputs: [
      { name: "to", type: "address" },
      { name: "amount", type: "uint256" },
    ],
    outputs: [{ name: "", type: "bool" }],
  },
  {
    type: "function",
    name: "decimals",
    stateMutability: "view",
    inputs: [],
    outputs: [{ name: "", type: "uint8" }],
  },
  {
    type: "function",
    name: "balanceOf",
    stateMutability: "view",
    inputs: [{ name: "account", type: "address" }],
    outputs: [{ name: "", type: "uint256" }],
  },
  {
    type: "event",
    name: "Transfer",
    inputs: [
      { indexed: true, name: "from", type: "address" },
      { indexed: true, name: "to", type: "address" },
      { indexed: false, name: "value", type: "uint256" },
    ],
  },
] as const;

export function lcxAmountToWei(humanAmount: string) {
  return parseUnits(humanAmount, 18);
}

export function getTreasuryAddress() {
  const address =
    process.env.LCX_TREASURY_ADDRESS?.trim() ||
    process.env.NEXT_PUBLIC_LCX_TREASURY_ADDRESS?.trim();
  if (!address) {
    throw new Error("LCX_TREASURY_ADDRESS is not configured.");
  }
  return address as `0x${string}`;
}

export function getRpcUrl() {
  return (
    process.env.ETHEREUM_RPC_URL?.trim() ||
    process.env.NEXT_PUBLIC_ETHEREUM_RPC_URL?.trim() ||
    "https://eth.llamarpc.com"
  );
}