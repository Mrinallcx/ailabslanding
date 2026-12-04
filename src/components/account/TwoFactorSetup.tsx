"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import {
  confirmTotpSetup,
  disableTotp,
  startTotpSetup,
} from "@/app/actions/two-factor";

type TwoFactorSetupProps = {
  initiallyEnabled: boolean;
};

export function TwoFactorSetup({ initiallyEnabled }: TwoFactorSetupProps) {
  const router = useRouter();
  const [enabled, setEnabled] = useState(initiallyEnabled);
  const [setupOpen, setSetupOpen] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);
  const [manualSecret, setManualSecret] = useState<string | null>(null);
  const [code, setCode] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function beginSetup() {
    setError(null);
    setMessage(null);
    startTransition(async () => {
      const result = await startTotpSetup();
      if (!result.ok) {
        setError(result.message ?? "Could not start 2FA setup.");
        return;
      }
      setQrDataUrl(result.qrDataUrl ?? null);
      setManualSecret(result.manualSecret ?? null);
      setSetupOpen(true);
      setMessage(result.message ?? null);
    });
  }

  function confirmSetup() {
    setError(null);
    startTransition(async () => {
      const result = await confirmTotpSetup(code);
      if (!result.ok) {
        setError(result.message ?? "Invalid code.");
        return;
      }
      setEnabled(true);
      setSetupOpen(false);
      setCode("");
      setQrDataUrl(null);
      setManualSecret(null);
      setMessage(result.message ?? "2FA enabled.");
      router.refresh();
    });
  }

  function turnOff() {
    setError(null);
    startTransition(async () => {
      const result = await disableTotp(code);
      if (!result.ok) {
        setError(result.message ?? "Could not disable 2FA.");
        return;
      }
      setEnabled(false);
      setSetupOpen(false);
      setCode("");
      setMessage(result.message ?? "2FA disabled.");
      router.refresh();
    });
  }

  return (
    <div className="account-2fa">
      {message ? (
        <p className="auth-alert auth-alert--success" role="status">
          {message}
        </p>
      ) : null}
      {error ? (
        <p className="auth-alert auth-alert--error" role="alert">
          {error}
        </p>
      ) : null}

      {enabled && !setupOpen ? (
        <div className="account-2fa__panel">
          <p className="account-2fa__hint">
            Google Authenticator (or any TOTP app) is required when you sign in.
          </p>
          <div className="auth-field">
            <label htmlFor="disable-totp-code">Code to turn off 2FA</label>
            <input
              id="disable-totp-code"
              inputMode="numeric"
              autoComplete="one-time-code"
              placeholder="6-digit code"
              value={code}
              onChange={(e) => setCode(e.target.value)}
            />
          </div>
          <button
            type="button"
            className="cta cta-secondary"
            disabled={pending || code.length < 6}
            onClick={turnOff}
          >
            Disable 2FA
          </button>
        </div>
      ) : null}

      {!enabled && !setupOpen ? (
        <button
          type="button"
          className="cta cta-secondary"
          disabled={pending}
          onClick={beginSetup}
        >
          Enable 2FA
        </button>
      ) : null}

      {!enabled && setupOpen ? (
        <div className="account-2fa__panel">
          <p className="account-2fa__hint">
            In <strong>Google Authenticator</strong>: tap <strong>+</strong> →{" "}
            <strong>Scan a QR code</strong>, then enter the rotating 6-digit code
            below.
          </p>
          {qrDataUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={qrDataUrl}
              alt="QR code for Google Authenticator"
              className="account-2fa__qr"
            />
          ) : null}
          {manualSecret ? (
            <p className="account-2fa__secret">
              Manual key: <code>{manualSecret}</code>
            </p>
          ) : null}
          <div className="auth-field">
            <label htmlFor="confirm-totp-code">Verification code</label>
            <input
              id="confirm-totp-code"
              inputMode="numeric"
              autoComplete="one-time-code"
              placeholder="6-digit code"
              value={code}
              onChange={(e) => setCode(e.target.value)}
            />
          </div>
          <div className="account-actions">
            <button
              type="button"
              className="cta cta-primary"
              disabled={pending || code.length < 6}
              onClick={confirmSetup}
            >
              Confirm &amp; enable
            </button>
            <button
              type="button"
              className="cta cta-secondary"
              disabled={pending}
              onClick={() => {
                setSetupOpen(false);
                setCode("");
                setQrDataUrl(null);
              }}
            >
              Cancel
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}