"use client";

import { useActionState } from "react";
import { registerUser, type RegisterState } from "@/app/actions/auth";
import { GoogleButton } from "./GoogleButton";

const initialState: RegisterState = { ok: false };

type SignUpFormProps = {
  googleEnabled: boolean;
};

export function SignUpForm({ googleEnabled }: SignUpFormProps) {
  const [state, formAction, pending] = useActionState(
    registerUser,
    initialState,
  );

  return (
    <>
      {state.message && !state.ok ? (
        <p className="auth-alert auth-alert--error" role="alert">
          {state.message}
        </p>
      ) : null}

      <form className="auth-form" action={formAction} noValidate>
        <div className="auth-field">
          <label htmlFor="sign-up-name">Full name</label>
          <input
            id="sign-up-name"
            name="name"
            type="text"
            autoComplete="name"
            placeholder="Alex Morgan"
            required
          />
          {state.fieldErrors?.name ? (
            <p className="auth-field-error">{state.fieldErrors.name[0]}</p>
          ) : null}
        </div>
        <div className="auth-field">
          <label htmlFor="sign-up-email">Work email</label>
          <input
            id="sign-up-email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="you@company.com"
            required
          />
          {state.fieldErrors?.email ? (
            <p className="auth-field-error">{state.fieldErrors.email[0]}</p>
          ) : null}
        </div>
        <div className="auth-field">
          <label htmlFor="sign-up-password">Password</label>
          <input
            id="sign-up-password"
            name="password"
            type="password"
            autoComplete="new-password"
            placeholder="Min. 12 characters"
            minLength={12}
            required
          />
          {state.fieldErrors?.password ? (
            <p className="auth-field-error">{state.fieldErrors.password[0]}</p>
          ) : null}
        </div>
        <div className="auth-field">
          <label htmlFor="sign-up-confirm">Confirm password</label>
          <input
            id="sign-up-confirm"
            name="confirm"
            type="password"
            autoComplete="new-password"
            placeholder="Repeat password"
            required
          />
          {state.fieldErrors?.confirm ? (
            <p className="auth-field-error">{state.fieldErrors.confirm[0]}</p>
          ) : null}
        </div>

        <label className="auth-checkbox">
          <input type="checkbox" name="terms" required />
          I agree to the LCX Terms and Privacy Policy
        </label>
        {state.fieldErrors?.terms ? (
          <p className="auth-field-error">{state.fieldErrors.terms[0]}</p>
        ) : null}

        <button
          type="submit"
          className="cta cta-primary auth-submit"
          disabled={pending}
        >
          {pending ? "Creating account…" : "Create account"}
        </button>
      </form>

      <p className="auth-divider">or</p>

      <div className="auth-oauth">
        <GoogleButton enabled={googleEnabled} />
      </div>
    </>
  );
}