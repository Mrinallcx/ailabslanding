"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { verifyLoginTotp } from "@/app/actions/two-factor";

export function TwoFactorLoginForm() {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    startTransition(async () => {
      const result = await verifyLoginTotp(code);
      if (!result.ok) {
        setError(result.message ?? "Invalid code.");
        return;
      }
      router.push("/account");
      router.refresh();
    });
  }

  return (
  <>
      <p className="auth-card-sub">
        Open Google Authenticator and enter the code for LCX AI Labs.
      </p>
      {error ? (
        <p className="auth-alert auth-alert--error" role="alert">
          {error}
        </p>
      ) : null}
      <form className="auth-form" onSubmit={onSubmit}>
        <div className="auth-field">
          <label htmlFor="login-totp-code">Authentication code</label>
          <input
            id="login-totp-code"
            name="code"
            inputMode="numeric"
            autoComplete="one-time-code"
            placeholder="000000"
            maxLength={8}
            required
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
          />
        </div>
        <button
          type="submit"
          className="cta cta-primary auth-submit"
          disabled={pending || code.length < 6}
        >
          {pending ? "Verifying…" : "Continue"}
        </button>
      </form>
    </>
  );
}