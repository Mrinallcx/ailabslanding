import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { AccountCreditsSectionClient } from "@/components/account/AccountCreditsSectionClient";
import { DeleteAccountDialog } from "@/components/account/DeleteAccountDialog";
import { TwoFactorSetup } from "@/components/account/TwoFactorSetup";
import { getWalletForAccount } from "@/lib/auth/wallet";
import { ensureAccountPixelAvatar, findAccountById } from "@/lib/auth/users";
import { formatCredits, planDisplayName } from "@/lib/credits/plans";
import { getOrCreateAccountCredits } from "@/lib/credits/db";
import { AccountAvatar } from "@/components/account/AccountAvatar";
import { AccountJumpNav } from "@/components/account/AccountJumpNav";
import { SignOutButton } from "@/components/auth/SignOutButton";
import { SiteLayout } from "@/components/SiteLayout";

export const metadata: Metadata = {
  title: "Account",
  description: "Manage your LCX AI Labs account, profile, and security settings.",
  alternates: { canonical: "/account" },
  robots: { index: false, follow: true },
};

function initialsFromName(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
}

function formatMemberSince(date: Date) {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    year: "numeric",
  }).format(date);
}

function shortenWallet(address: string | null) {
  if (!address) return "Not linked";
  return `${address.slice(0, 6)}…${address.slice(-4)}`;
}

export default async function AccountPage() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/sign-in?callbackUrl=/account");
  }

  const account = await findAccountById(session.user.id);
  const avatarUrl = await ensureAccountPixelAvatar(session.user.id);
  const displayName =
    account?.display_name ?? session.user.name ?? session.user.email ?? "Account";
  const email = account?.email ?? session.user.email ?? "";
  const memberSince = account?.created_at
    ? formatMemberSince(account.created_at)
    : "—";
  const initials = initialsFromName(displayName);
  const hasPassword = Boolean(account?.password_hash);
  const linkedGoogle = Boolean(account?.google_id);
  const totpEnabled = Boolean(account?.totp_enabled);
  const wallet = await getWalletForAccount(session.user.id);
  const credits = await getOrCreateAccountCredits(session.user.id);
  const walletVerified = Boolean(wallet?.wallet_verified_at);
  const creditBalance = Number(credits?.balance ?? 0);
  const planTier = credits?.plan_tier ?? "none";

  return (
    <SiteLayout includeCtaBand={false}>
      <div className="account-page account-page--clean">
        <div className="account-shell account-shell--dashboard">
          <header className="account-hero">
            <div className="account-hero__identity">
              <AccountAvatar
                src={avatarUrl ?? account?.image_url ?? session.user.image}
                initials={initials}
                className="account-avatar account-avatar--soft"
                imageClassName="account-avatar-img"
              />
              <div>
                <h1 className="account-name">{displayName}</h1>
                <p className="account-meta">{email}</p>
              </div>
            </div>
          </header>

          <div
            className="account-metrics"
            role="list"
            aria-label="Account overview"
          >
            <div className="account-metrics__item" role="listitem">
              <span className="account-metrics__value">
                {formatCredits(creditBalance)}
              </span>
              <span className="account-metrics__label">Credits</span>
            </div>
            <div className="account-metrics__item" role="listitem">
              <span className="account-metrics__value">
                {planDisplayName(planTier)}
              </span>
              <span className="account-metrics__label">Plan</span>
            </div>
            <div className="account-metrics__item" role="listitem">
              <span className="account-metrics__value account-metrics__value--mono">
                {walletVerified
                  ? shortenWallet(wallet?.wallet_address ?? null)
                  : "Verify"}
              </span>
              <span className="account-metrics__label">Wallet</span>
            </div>
            <div className="account-metrics__item" role="listitem">
              <span className="account-metrics__value">
                {totpEnabled ? "On" : "Off"}
              </span>
              <span className="account-metrics__label">2FA</span>
            </div>
          </div>

          <div className="account-layout">
            <aside className="account-aside">
              <section
                className="account-panel account-panel--aside"
                aria-labelledby="profile-title"
              >
                <header className="account-panel__header account-panel__header--compact">
                  <h2 id="profile-title">Profile</h2>
                  <p className="account-panel__aside-lede">
                    Member since {memberSince}
                  </p>
                </header>
                <div className="account-panel__body account-panel__body--compact">
                  <p className="account-aside-email" title={email}>
                    {email}
                  </p>
                  <ul className="account-signin-badges" aria-label="Sign-in methods">
                    {linkedGoogle ? (
                      <li className="account-signin-badges__item account-signin-badges__item--google">
                        Google connected
                      </li>
                    ) : null}
                    {hasPassword ? (
                      <li className="account-signin-badges__item">
                        Email &amp; password
                      </li>
                    ) : linkedGoogle ? null : (
                      <li className="account-signin-badges__item">Email sign-in</li>
                    )}
                  </ul>
                </div>
                <AccountJumpNav />
                <div className="account-aside__footer">
                  <SignOutButton className="account-aside-signout">
                    Sign out
                  </SignOutButton>
                </div>
              </section>
            </aside>

            <div className="account-main account-main--sheet">
              <section
                className="account-panel"
                id="billing"
                aria-labelledby="billing-title"
              >
                <header className="account-panel__header">
                  <h2 id="billing-title">Credits &amp; LCX</h2>
                  <p className="account-panel__lede">
                    Usage for LCX Chat, agents, and APIs. Pay with LCX on
                    Ethereum mainnet.
                  </p>
                </header>
                <div className="account-panel__body account-panel__body--flush">
                  <AccountCreditsSectionClient
                    balance={creditBalance}
                    planTier={planTier}
                    verifiedWallet={wallet?.wallet_address ?? null}
                    walletVerified={walletVerified}
                  />
                </div>
              </section>

              <section
                className="account-panel"
                id="security"
                aria-labelledby="security-title"
              >
                <header className="account-panel__header">
                  <h2 id="security-title">Security</h2>
                  <p className="account-panel__lede">
                    Sign-in methods and two-factor authentication.
                  </p>
                </header>
                <div className="account-panel__body">
                  <dl className="account-kv account-kv--grid">
                    <div>
                      <dt>Password</dt>
                      <dd>{hasPassword ? "Set" : "Google only"}</dd>
                    </div>
                    <div>
                      <dt>Google</dt>
                      <dd>{linkedGoogle ? "Connected" : "Not connected"}</dd>
                    </div>
                    <div>
                      <dt>Authenticator</dt>
                      <dd>{totpEnabled ? "Enabled" : "Disabled"}</dd>
                    </div>
                    <div>
                      <dt>Wallet</dt>
                      <dd>
                        {walletVerified
                          ? shortenWallet(wallet?.wallet_address ?? null)
                          : "Not verified"}
                      </dd>
                    </div>
                  </dl>

                  <div className="account-subsection">
                    <h3 className="account-subsection__title">
                      Two-factor authentication
                    </h3>
                    <p className="account-subsection__lede">
                      Use Google Authenticator or any TOTP app at sign-in.
                    </p>
                    <TwoFactorSetup initiallyEnabled={totpEnabled} />
                  </div>

                  <div className="account-subsection">
                    <button
                      type="button"
                      className="cta cta-secondary"
                      disabled
                    >
                      Change password
                    </button>
                  </div>
                </div>
              </section>

              <section
                className="account-panel account-panel--risk"
                id="danger"
                aria-labelledby="danger-title"
              >
                <header className="account-panel__header">
                  <h2 id="danger-title">Delete account</h2>
                  <p className="account-panel__lede">
                    Permanently remove your account. This email cannot be reused
                    for 12 months.
                  </p>
                </header>
                <div className="account-panel__body">
                  <DeleteAccountDialog email={email} />
                </div>
              </section>
            </div>
          </div>
        </div>
      </div>
    </SiteLayout>
  );
}