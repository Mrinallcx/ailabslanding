import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { auth } from "@/auth";
import { AuthShell } from "@/components/AuthShell";
import { SignInForm } from "@/components/auth/SignInForm";
import { isGoogleAuthEnabled } from "@/lib/auth/config";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to your LCX AI Labs account.",
  alternates: { canonical: "/sign-in" },
  robots: { index: false, follow: true },
};

export default async function SignInPage() {
  const session = await auth();
  if (session?.user?.id) {
    redirect("/account");
  }

  const googleEnabled = isGoogleAuthEnabled();

  return (
    <AuthShell>
      <div className="auth-page">
        <div className="auth-shell">
          <div className="auth-grid">
            <section className="auth-panel auth-panel--visual" aria-hidden={false}>
              <div className="auth-panel__mesh" aria-hidden />
              <p className="auth-kicker">LCX AI Labs · Account</p>
              <h1 className="auth-title">Welcome back</h1>
              <p className="auth-lead">
                One place for API keys, agent policies, and product access across
                LCX Liberty, PayAgent, and AI trading tools.
              </p>
              <div className="auth-stat-row">
                <div className="auth-stat">
                  <strong>Email &amp; Google</strong>
                  <span>Sign in securely</span>
                </div>
                <div className="auth-stat">
                  <strong>Agent-ready</strong>
                  <span>APIs &amp; MCP</span>
                </div>
              </div>
            </section>

            <section className="auth-panel auth-panel--form">
              <h2 className="auth-card-title">Sign in</h2>
              <p className="auth-card-sub">Use your work email or Google.</p>

              <Suspense fallback={<p className="auth-card-sub">Loading…</p>}>
                <SignInForm googleEnabled={googleEnabled} />
              </Suspense>

              <p className="auth-footnote">
                New here?{" "}
                <Link href="/sign-up" className="auth-link">
                  Create an account
                </Link>
              </p>
            </section>
          </div>
        </div>
      </div>
    </AuthShell>
  );
}