"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { formatUnits } from "viem";
import {
  useAccount,
  useConnect,
  useDisconnect,
  useReadContract,
  useSignMessage,
  useWaitForTransactionReceipt,
  useWriteContract,
} from "wagmi";
import {
  formatCredits,
  planDisplayName,
  plansToUpgrade,
  type CreditPlan,
} from "@/lib/credits/plans";
import {
  ERC20_TRANSFER_ABI,
  LCX_TOKEN_ADDRESS,
  lcxAmountToWei,
} from "@/lib/credits/lcx-token";
import { Web3Provider } from "./Web3Provider";

type AccountCreditsSectionProps = {
  balance: number;
  planTier: string;
  verifiedWallet: string | null;
  walletVerified: boolean;
};

function shortenAddress(address: string) {
  return `${address.slice(0, 6)}…${address.slice(-4)}`;
}

function WalletConnectControl({ verified }: { verified: boolean }) {
  const { address, isConnected, chain, isConnecting, isReconnecting } =
    useAccount();
  const { connect, connectors, isPending: connectPending } = useConnect();
  const { disconnect } = useDisconnect();

  const connector = connectors[0];
  const pending = connectPending || isConnecting || isReconnecting;
  const wrongNetwork = isConnected && chain && chain.id !== 1;

  if (!isConnected || !address) {
    return (
      <button
        type="button"
        className="cta cta-primary account-billing__wallet-cta"
        disabled={!connector || pending}
        onClick={() => {
          if (connector) connect({ connector });
        }}
      >
        {pending ? "Connecting…" : "Connect MetaMask"}
      </button>
    );
  }

  if (wrongNetwork) {
    return (
      <button
        type="button"
        className="cta cta-secondary cta-secondary--ghost cta-secondary--danger account-billing__wallet-cta"
        onClick={() => disconnect()}
        title="Disconnect and switch to Ethereum mainnet in MetaMask"
      >
        Wrong network
      </button>
    );
  }

  return (
    <button
      type="button"
      className="cta cta-secondary account-billing__wallet-cta"
      onClick={() => disconnect()}
      title={`${address} — click to disconnect`}
    >
      {verified ? "Verified" : "Connected"} · {shortenAddress(address)}
    </button>
  );
}

function AccountCreditsInner({
  balance: initialBalance,
  planTier: initialPlanTier,
  verifiedWallet,
  walletVerified,
}: AccountCreditsSectionProps) {
  const router = useRouter();
  const { address, isConnected, chain } = useAccount();
  const { signMessageAsync } = useSignMessage();
  const { writeContractAsync } = useWriteContract();

  const [balance, setBalance] = useState(initialBalance);
  const [planTier, setPlanTier] = useState(initialPlanTier);
  const [verified, setVerified] = useState(walletVerified);
  const [linkedWallet, setLinkedWallet] = useState(verifiedWallet);
  const [verifyPending, setVerifyPending] = useState(false);
  const [verifyError, setVerifyError] = useState<string | null>(null);
  const [buyPlan, setBuyPlan] = useState<CreditPlan | null>(null);
  const [buyError, setBuyError] = useState<string | null>(null);
  const [buyStep, setBuyStep] = useState<"idle" | "paying" | "confirming">(
    "idle",
  );
  const [pendingTxHash, setPendingTxHash] = useState<`0x${string}` | undefined>();
  const [confirmingOnChain, setConfirmingOnChain] = useState(false);
  const [portalReady, setPortalReady] = useState(false);

  useEffect(() => {
    setPortalReady(true);
  }, []);

  useEffect(() => {
    setBalance(initialBalance);
    setPlanTier(initialPlanTier);
    setVerified(walletVerified);
    setLinkedWallet(verifiedWallet);
  }, [initialBalance, initialPlanTier, walletVerified, verifiedWallet]);

  const upgradePlans = useMemo(
    () => plansToUpgrade(planTier),
    [planTier],
  );

  const { data: lcxBalance } = useReadContract({
    address: LCX_TOKEN_ADDRESS,
    abi: ERC20_TRANSFER_ABI,
    functionName: "balanceOf",
    args: address ? [address] : undefined,
    query: { enabled: Boolean(address && verified) },
  });

  const { isSuccess: txSuccess } = useWaitForTransactionReceipt({
    hash: pendingTxHash,
  });

  const wrongNetwork = Boolean(isConnected && chain && chain.id !== 1);
  const walletMismatch =
    verified &&
    linkedWallet &&
    address &&
    address.toLowerCase() !== linkedWallet.toLowerCase();

  const lcxDisplay =
    lcxBalance !== undefined ? formatUnits(lcxBalance, 18) : null;

  const verifyWallet = useCallback(async () => {
    if (!address) {
      setVerifyError("Connect MetaMask first.");
      return;
    }
    setVerifyPending(true);
    setVerifyError(null);
    try {
      const nonceRes = await fetch("/api/wallet/nonce", { method: "POST" });
      const nonceJson = (await nonceRes.json()) as {
        message?: string;
        error?: string;
      };
      if (!nonceRes.ok || !nonceJson.message) {
        throw new Error(nonceJson.error ?? "Could not start verification.");
      }

      const signature = await signMessageAsync({
        message: nonceJson.message,
      });

      const verifyRes = await fetch("/api/wallet/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          address,
          signature,
          message: nonceJson.message,
        }),
      });
      const verifyJson = (await verifyRes.json()) as {
        ok?: boolean;
        error?: string;
      };
      if (!verifyRes.ok) {
        throw new Error(verifyJson.error ?? "Verification failed.");
      }

      setVerified(true);
      setLinkedWallet(address);
      router.refresh();
    } catch (error) {
      setVerifyError(
        error instanceof Error ? error.message : "Verification failed.",
      );
    } finally {
      setVerifyPending(false);
    }
  }, [address, router, signMessageAsync]);

  const confirmPurchase = useCallback(
    async (plan: CreditPlan, txHash: `0x${string}`) => {
      const res = await fetch("/api/credits/confirm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ planId: plan.id, txHash }),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        balance?: number;
        planTier?: string;
        error?: string;
      };
      if (!res.ok) {
        throw new Error(json.error ?? "Could not confirm payment.");
      }
      if (typeof json.balance === "number") {
        setBalance(json.balance);
      }
      if (json.planTier) {
        setPlanTier(json.planTier);
      }
      setBuyPlan(null);
      setBuyStep("idle");
      setPendingTxHash(undefined);
      setConfirmingOnChain(false);
      router.refresh();
    },
    [router],
  );

  useEffect(() => {
    if (!txSuccess || !buyPlan || !pendingTxHash || confirmingOnChain) {
      return;
    }
    setConfirmingOnChain(true);
    void confirmPurchase(buyPlan, pendingTxHash).catch((error) => {
      setBuyError(
        error instanceof Error ? error.message : "Confirmation failed.",
      );
      setBuyStep("idle");
      setConfirmingOnChain(false);
    });
  }, [
    txSuccess,
    buyPlan,
    pendingTxHash,
    confirmingOnChain,
    confirmPurchase,
  ]);

  const payWithLcx = async () => {
    if (!buyPlan || !address) {
      return;
    }
    if (chain?.id !== 1) {
      setBuyError("Switch MetaMask to Ethereum mainnet.");
      return;
    }

    setBuyError(null);
    setBuyStep("paying");

    try {
      const treasury = process.env.NEXT_PUBLIC_LCX_TREASURY_ADDRESS as
        | `0x${string}`
        | undefined;
      if (!treasury) {
        throw new Error("Treasury address is not configured.");
      }

      const amount = lcxAmountToWei(buyPlan.lcxPrice);
      const hash = await writeContractAsync({
        address: LCX_TOKEN_ADDRESS,
        abi: ERC20_TRANSFER_ABI,
        functionName: "transfer",
        args: [treasury, amount],
      });
      setPendingTxHash(hash);
      setBuyStep("confirming");
    } catch (error) {
      setBuyStep("idle");
      setBuyError(
        error instanceof Error ? error.message : "Transaction cancelled.",
      );
    }
  };

  if (!verified) {
    return (
      <div className="account-billing">
        <ol className="account-billing__steps">
          <li className={isConnected ? "is-done" : "is-active"}>
            <span className="account-billing__step-num">1</span>
            <div>
              <strong>
                {isConnected && address
                  ? `Connected · ${shortenAddress(address)}`
                  : "Connect MetaMask"}
              </strong>
              {!isConnected ? (
                <WalletConnectControl verified={false} />
              ) : (
                <p className="account-billing__step-done">
                  MetaMask is linked in this browser. Continue to verification
                  below.
                </p>
              )}
            </div>
          </li>
          <li className={isConnected ? "is-active" : ""}>
            <span className="account-billing__step-num">2</span>
            <div>
              <strong>Verify ownership</strong>
              <p>Sign a message — no gas fee.</p>
              <button
                type="button"
                className="cta cta-primary"
                disabled={!isConnected || verifyPending || wrongNetwork}
                onClick={() => void verifyWallet()}
              >
                {verifyPending ? "Verifying…" : "Verify wallet"}
              </button>
            </div>
          </li>
        </ol>

        {wrongNetwork ? (
          <p className="auth-alert auth-alert--error">
            Switch to Ethereum mainnet in MetaMask.
          </p>
        ) : null}
        {verifyError ? (
          <p className="auth-alert auth-alert--error">{verifyError}</p>
        ) : null}
        <p className="account-billing__fine">
          LCX token on Ethereum ·{" "}
          <code>0x8cd4…aae7e</code>
        </p>
      </div>
    );
  }

  const maxPlanCredits =
    planTier === "scale" ? 50_000 : planTier === "builder" ? 10_000 : 500;
  const usagePct = Math.min(100, Math.round((balance / maxPlanCredits) * 100));

  return (
    <div className="account-billing">
      <div className="account-billing__toolbar">
        <WalletConnectControl verified />
      </div>

      <div className="account-billing__summary">
        <div className="account-billing__usage">
          <p className="auth-kicker">Available</p>
          <p className="account-billing__balance">{formatCredits(balance)}</p>
          <p className="account-billing__balance-label">credits</p>
          <div className="account-billing__meter" aria-hidden>
            <span style={{ width: `${usagePct}%` }} />
          </div>
          <p className="account-billing__meter-caption">
            {planDisplayName(planTier)} tier · {formatCredits(maxPlanCredits)}{" "}
            included
          </p>
        </div>

        <dl className="account-billing__facts">
          <div>
            <dt>Plan</dt>
            <dd>{planDisplayName(planTier)}</dd>
          </div>
          <div>
            <dt>Wallet</dt>
            <dd>
              <code>{linkedWallet ? shortenAddress(linkedWallet) : "—"}</code>
            </dd>
          </div>
          <div>
            <dt>LCX balance</dt>
            <dd>{lcxDisplay !== null ? `${lcxDisplay} LCX` : "—"}</dd>
          </div>
          <div>
            <dt>Payment</dt>
            <dd>LCX (ERC‑20)</dd>
          </div>
        </dl>
      </div>

      {walletMismatch ? (
        <p className="auth-alert auth-alert--error">
          MetaMask is on a different address than your verified wallet. Switch
          accounts to pay or upgrade.
        </p>
      ) : null}

      {upgradePlans.length > 0 ? (
        <>
          <h3 className="account-billing__plans-title">
            {planTier === "scale"
              ? "Your plans"
              : planTier === "welcome" || planTier === "none"
                ? "Upgrade with LCX"
                : "Upgrade your pack"}
          </h3>
          {(planTier === "welcome" || planTier === "none") && (
            <p className="account-billing__hint">
              Welcome credits are for exploration. Upgrade when you need
              production limits.
            </p>
          )}
          <div className="account-billing__plans">
            {upgradePlans.map((plan) => (
              <article
                key={plan.id}
                className={`account-billing__plan${plan.featured ? " account-billing__plan--featured" : ""}`}
              >
                <div className="account-billing__plan-head">
                  <h4 className="account-billing__plan-name">{plan.name}</h4>
                  {plan.badge ? (
                    <span className="account-billing__badge">{plan.badge}</span>
                  ) : null}
                </div>
                <p className="account-billing__plan-tag">{plan.tagline}</p>
                <p className="account-billing__plan-credits">
                  {formatCredits(plan.credits)} credits
                </p>
                <div className="account-billing__price-block">
                  <p className="account-billing__price-row">
                    <span className="account-billing__price">
                      {plan.lcxPrice}
                    </span>
                    <span className="account-billing__price-unit">LCX</span>
                  </p>
                  <p className="account-billing__price-equiv">{plan.usdLabel}</p>
                </div>
                <button
                  type="button"
                  className={`cta account-cta-block ${plan.featured ? "cta-primary" : "cta-secondary"}`}
                  onClick={() => {
                    setBuyError(null);
                    setBuyPlan(plan);
                  }}
                >
                  {planTier === "welcome" || planTier === "none"
                    ? "Buy now"
                    : "Upgrade"}
                </button>
              </article>
            ))}
          </div>
        </>
      ) : (
        <p className="account-billing__hint account-billing__hint--center">
          You&apos;re on Scale — the highest pack. Top-ups coming soon.
        </p>
      )}

      {portalReady && buyPlan
        ? createPortal(
            <div className="account-billing__checkout-backdrop" role="presentation">
              <div
                className="account-billing__checkout plank-cta-root"
                role="dialog"
                aria-modal
                aria-labelledby="lcx-checkout-title"
              >
                <h3 id="lcx-checkout-title">Complete payment</h3>
                <p className="account-billing__checkout-lead">
                  Send <strong>{buyPlan.lcxPrice} LCX</strong> for{" "}
                  <strong>{formatCredits(buyPlan.credits)} credits</strong> (
                  {buyPlan.name}).
                </p>
                <ul className="account-billing__checkout-list">
                  <li>Network: Ethereum mainnet</li>
                  <li>Token: LCX (ERC‑20)</li>
                  <li>MetaMask will open to approve the transfer</li>
                </ul>
                {buyError ? (
                  <p className="auth-alert auth-alert--error">{buyError}</p>
                ) : null}
                <div className="account-billing__checkout-actions">
                  <button
                    type="button"
                    className="cta cta-secondary"
                    disabled={buyStep === "confirming"}
                    onClick={() => {
                      setBuyPlan(null);
                      setBuyError(null);
                      setBuyStep("idle");
                      setPendingTxHash(undefined);
                    }}
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    className="cta cta-primary"
                    disabled={
                      buyStep !== "idle" ||
                      walletMismatch ||
                      wrongNetwork ||
                      confirmingOnChain
                    }
                    onClick={() => void payWithLcx()}
                  >
                    {buyStep === "paying"
                      ? "Confirm in MetaMask…"
                      : buyStep === "confirming"
                        ? "Confirming…"
                        : "Pay with LCX"}
                  </button>
                </div>
              </div>
            </div>,
            document.body,
          )
        : null}

      <p className="account-billing__fine">
        Contract{" "}
        <code>0x8cd41041505885ef0ad3858181d66f17be8aae7e</code>
      </p>
    </div>
  );
}

export function AccountCreditsSection(props: AccountCreditsSectionProps) {
  return (
    <Web3Provider>
      <AccountCreditsInner {...props} />
    </Web3Provider>
  );
}