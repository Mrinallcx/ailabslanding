"use client";

import Link from "next/link";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { GoogleButton } from "./GoogleButton";

type SignInFormProps = {
  googleEnabled: boolean;
};

export function SignInForm({ googleEnabled }: SignInFormProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const registered = searchParams.get("registered") === "1";
  const emailBlocked = searchParams.get("error") === "EmailBlocked";
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setPending(true);

    const form = event.currentTarget;
    const formData = new FormData(form);
    const email = String(formData.get("email") ?? "");
    const password = String(formData.get("password") ?? "");

    const result = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });

    setPending(false);

    const callbackUrl = searchParams.get("callbackUrl");
    const destination =
      callbackUrl?.startsWith("/") && !callbackUrl.startsWith("//")
        ? callbackUrl
        : "/account";

    if (result?.ok) {
      router.push(destination);
      router.refresh();
      return;
    }

    setError("Invalid email or password.");
  }

  return (
    <>
      {registered ? (
        <p className="auth-alert auth-alert--success" role="status">
          Account created. Sign in with your email and password.
        </p>
      ) : null}
      {emailBlocked ? (
        <p className="auth-alert auth-alert--error" role="alert">
          This email was recently deleted. Sign-in and new registrations are
          blocked for 12 months from the deletion date.
        </p>
      ) : null}
      {error ? (
        <p className="auth-alert auth-alert--error" role="alert">
          {error}
        </p>
      ) : null}

      <form className="auth-form" onSubmit={onSubmit} noValidate>
        <div className="auth-field">
          <label htmlFor="sign-in-email">Email</label>
          <input
            id="sign-in-email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="you@company.com"
            required
          />
        </div>
        <div className="auth-field">
          <label htmlFor="sign-in-password">Password</label>
          <input
            id="sign-in-password"
            name="password"
            type="password"
            autoComplete="current-password"
            placeholder="••••••••"
            required
          />
        </div>

        <div className="auth-row">
          <label className="auth-checkbox">
            <input type="checkbox" name="remember" />
            Remember me
          </label>
          <Link href="#" className="auth-link">
            Forgot password?
          </Link>
        </div>

        <button
          type="submit"
          className="cta cta-primary auth-submit"
          disabled={pending}
        >
          {pending ? "Signing in…" : "Sign in"}
        </button>
      </form>

      <p className="auth-divider">or</p>

      <div className="auth-oauth">
        <GoogleButton enabled={googleEnabled} />
      </div>
    </>
  );
}