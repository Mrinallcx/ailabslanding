"use server";

import { auth, unstable_update } from "@/auth";
import {
  createTotpForEmail,
  decryptSecretFromStorage,
  encryptSecretForStorage,
  totpQrDataUrl,
  verifyTotpCode,
} from "@/lib/auth/totp";
import {
  disableTotpForAccount,
  enableTotpForAccount,
  findAccountById,
  setTotpPendingSecret,
} from "@/lib/auth/users";

export type TotpActionState = {
  ok: boolean;
  message?: string;
  qrDataUrl?: string;
  manualSecret?: string;
};

export async function startTotpSetup(): Promise<TotpActionState> {
  const session = await auth();
  if (!session?.user?.id) {
    return { ok: false, message: "Sign in to enable 2FA." };
  }

  const account = await findAccountById(session.user.id);
  if (!account) {
    return { ok: false, message: "Account not found." };
  }
  if (account.totp_enabled) {
    return { ok: false, message: "2FA is already enabled." };
  }

  const { secretBase32, otpauthUrl } = createTotpForEmail(account.email);
  const encrypted = encryptSecretForStorage(secretBase32);
  await setTotpPendingSecret(account.id, encrypted);
  const qrDataUrl = await totpQrDataUrl(otpauthUrl);

  return {
    ok: true,
    qrDataUrl,
    manualSecret: secretBase32,
    message:
      "Scan the QR code in Google Authenticator, then enter the 6-digit code.",
  };
}

export async function confirmTotpSetup(code: string): Promise<TotpActionState> {
  const session = await auth();
  if (!session?.user?.id) {
    return { ok: false, message: "Sign in to enable 2FA." };
  }

  const account = await findAccountById(session.user.id);
  if (!account?.totp_pending_secret) {
    return { ok: false, message: "Start setup again to get a new QR code." };
  }

  const pendingSecret = decryptSecretFromStorage(account.totp_pending_secret);
  if (!verifyTotpCode(pendingSecret, code)) {
    return { ok: false, message: "Invalid code. Check time sync and try again." };
  }

  const encrypted = encryptSecretForStorage(pendingSecret);
  await enableTotpForAccount(account.id, encrypted);

  return { ok: true, message: "Two-factor authentication is on." };
}

export async function disableTotp(code: string): Promise<TotpActionState> {
  const session = await auth();
  if (!session?.user?.id) {
    return { ok: false, message: "Sign in first." };
  }

  const account = await findAccountById(session.user.id);
  if (!account?.totp_enabled || !account.totp_secret) {
    return { ok: false, message: "2FA is not enabled." };
  }

  const secret = decryptSecretFromStorage(account.totp_secret);
  if (!verifyTotpCode(secret, code)) {
    return { ok: false, message: "Invalid code." };
  }

  await disableTotpForAccount(account.id);
  await unstable_update({ twoFactorPassed: true, twoFactorRequired: false });

  return { ok: true, message: "2FA disabled." };
}

export async function verifyLoginTotp(code: string): Promise<TotpActionState> {
  const session = await auth();
  if (!session?.user?.id) {
    return { ok: false, message: "Session expired. Sign in again." };
  }

  const account = await findAccountById(session.user.id);
  if (!account?.totp_enabled || !account.totp_secret) {
    await unstable_update({ twoFactorPassed: true, twoFactorRequired: false });
    return { ok: true, message: "No 2FA required." };
  }

  const secret = decryptSecretFromStorage(account.totp_secret);
  if (!verifyTotpCode(secret, code)) {
    return { ok: false, message: "Invalid code. Try again." };
  }

  await unstable_update({ twoFactorPassed: true, twoFactorRequired: false });
  return { ok: true };
}