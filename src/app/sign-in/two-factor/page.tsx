import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { AuthShell } from "@/components/AuthShell";
import { TwoFactorLoginForm } from "@/components/auth/TwoFactorLoginForm";

export const metadata: Metadata = {
  title: "Two-factor authentication",
  robots: { index: false, follow: false },
};

export default async function TwoFactorSignInPage() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/sign-in");
  }
  if (!session.twoFactorRequired) {
    redirect("/account");
  }

  return (
    <AuthShell>
      <div className="auth-page">
        <div className="auth-shell">
          <div className="auth-grid auth-grid--narrow">
            <section className="auth-panel auth-panel--form">
              <h2 className="auth-card-title">Two-factor authentication</h2>
              <TwoFactorLoginForm />
            </section>
          </div>
        </div>
      </div>
    </AuthShell>
  );
}