import type { AccountRow } from "@/lib/auth/users";

export function applyTwoFactorFlags(
  token: Record<string, unknown>,
  account: AccountRow | null | undefined,
) {
  if (account?.totp_enabled) {
    token.twoFactorRequired = true;
    if (token.twoFactorPassed !== true) {
      token.twoFactorPassed = false;
    }
  } else {
    token.twoFactorRequired = false;
    token.twoFactorPassed = true;
  }
}