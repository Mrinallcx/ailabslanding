import { PageEffects } from "@/components/PageEffects";
import { SiteNav } from "@/components/SiteNav";

type AuthShellProps = {
  children: React.ReactNode;
};

/** Minimal shell for auth flows (nav only — no marketing CTA band). */
export function AuthShell({ children }: AuthShellProps) {
  return (
    <>
      <div id="plank-page">
        <SiteNav />
        <main className="plank-blur-target">{children}</main>
      </div>
      <PageEffects />
    </>
  );
}