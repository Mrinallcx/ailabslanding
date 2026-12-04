import * as OTPAuth from "otpauth";
import QRCode from "qrcode";
import { decryptTotpSecret, encryptTotpSecret } from "@/lib/auth/totp-crypto";

const ISSUER = "LCX AI Labs";

export function createTotpForEmail(email: string) {
  const secret = new OTPAuth.Secret({ size: 20 });
  const totp = new OTPAuth.TOTP({
    issuer: ISSUER,
    label: email,
    secret,
    algorithm: "SHA1",
    digits: 6,
    period: 30,
  });
  return {
    secretBase32: secret.base32,
    otpauthUrl: totp.toString(),
  };
}

export async function totpQrDataUrl(otpauthUrl: string) {
  return QRCode.toDataURL(otpauthUrl, { margin: 1, width: 220 });
}

export function verifyTotpCode(secretBase32: string, code: string) {
  const normalized = code.replace(/\s/g, "");
  if (!/^\d{6}$/.test(normalized)) {
    return false;
  }
  const totp = new OTPAuth.TOTP({
    secret: OTPAuth.Secret.fromBase32(secretBase32),
    algorithm: "SHA1",
    digits: 6,
    period: 30,
  });
  const delta = totp.validate({ token: normalized, window: 1 });
  return delta !== null;
}

export function encryptSecretForStorage(secretBase32: string) {
  return encryptTotpSecret(secretBase32);
}

export function decryptSecretFromStorage(encrypted: string) {
  return decryptTotpSecret(encrypted);
}