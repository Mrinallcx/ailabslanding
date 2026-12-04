"use client";

import { signIn } from "next-auth/react";

type GoogleButtonProps = {
  label?: string;
  enabled: boolean;
};

export function GoogleButton({
  label = "Continue with Google",
  enabled,
}: GoogleButtonProps) {
  if (!enabled) {
    return (
      <button type="button" disabled title="Google sign-in not configured">
        {label}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={() => signIn("google", { callbackUrl: "/account" })}
    >
      {label}
    </button>
  );
}