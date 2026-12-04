import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { AuthShell } from "@/components/AuthShell";
import { SignUpForm } from "@/components/auth/SignUpForm";
import { isGoogleAuthEnabled } from "@/lib/auth/config";

export const metadata: Metadata = {
  title: "Sign up",
  description: "Create your LCX AI Labs account.",
  alternates: { canonical: "/sign-up" },
  robots: { index: false, follow: true },
};

export default async function SignUpPage() {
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
            <section className="auth-panel auth-panel--visual">
              <div className="auth-panel__mesh" aria-hidden />
              <p className="auth-kicker">LCX AI Labs · Account</p>
              <h1 className="auth-title">Build with intelligent finance</h1>
              <p className="auth-lead">
                Register for dashboards, credits, and agent tooling as LCX AI
                Labs rolls out account features.
              </p>
              <div className="auth-stat-row">
                <div className="auth-stat">
                  <strong>Free tier</strong>
                  <span>Sandbox</span>
                </div>
                <div className="auth-stat">
                  <strong>EU-first</strong>
                  <span>Compliance</span>
                </div>
              </div>
            </section>

            <section className="auth-panel auth-panel--form">
              <h2 className="auth-card-title">Create account</h2>
              <p className="auth-card-sub">
                Email and password, or continue with Google.
              </p>

              <SignUpForm googleEnabled={googleEnabled} />

              <p className="auth-footnote">
                Already have an account?{" "}
                <Link href="/sign-in" className="auth-link">
                  Sign in
                </Link>
              </p>
            </section>
          </div>
        </div>
      </div>
    </AuthShell>
  );
}