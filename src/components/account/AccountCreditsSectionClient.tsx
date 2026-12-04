"use client";

import dynamic from "next/dynamic";
import type { ComponentProps } from "react";

const AccountCreditsSection = dynamic(
  () =>
    import("./AccountCreditsSection").then((mod) => mod.AccountCreditsSection),
  {
    ssr: false,
    loading: () => (
      <div className="account-billing account-panel__body" aria-busy="true">
        <p className="account-muted">Loading billing…</p>
      </div>
    ),
  },
);

type AccountCreditsSectionClientProps = ComponentProps<
  typeof AccountCreditsSection
>;

export function AccountCreditsSectionClient(
  props: AccountCreditsSectionClientProps,
) {
  return <AccountCreditsSection {...props} />;
}