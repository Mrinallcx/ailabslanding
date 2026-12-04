import fs from "fs";
import path from "path";
import { PageEffects } from "@/components/PageEffects";
import { SiteNav } from "@/components/SiteNav";

function readSharedFragment(name: "cta" | "footer") {
  return fs.readFileSync(
    path.join(process.cwd(), `src/content/shared-${name}.html`),
    "utf-8",
  );
}

type SiteLayoutProps = {
  children: React.ReactNode;
  /** Marketing “Finance built for humans…” band before the footer. */
  includeCtaBand?: boolean;
};

/**
 * Shared shell for marketing subpages: same navbar, CTA band, and footer as the home page.
 * Add new routes by wrapping page content in `<SiteLayout>`.
 */
export function SiteLayout({
  children,
  includeCtaBand = true,
}: SiteLayoutProps) {
  return (
    <>
      <div id="plank-page">
        <SiteNav />
        <main className="plank-blur-target">{children}</main>
        {includeCtaBand ? (
          <div
            className="plank-blur-target"
            dangerouslySetInnerHTML={{ __html: readSharedFragment("cta") }}
          />
        ) : null}
        <div
          className="plank-blur-target"
          dangerouslySetInnerHTML={{ __html: readSharedFragment("footer") }}
        />
      </div>
      <PageEffects />
    </>
  );
}