import fs from "fs";
import path from "path";
import { HeroGridBackground } from "@/components/HeroGridBackground";
import { PageEffects } from "@/components/PageEffects";
import { SiteNav } from "@/components/SiteNav";

export default function Home() {
  const html = fs.readFileSync(
    path.join(process.cwd(), "src/app/page-content.html"),
    "utf-8",
  );

  return (
    <>
      <div id="plank-page">
        <SiteNav />
        <div dangerouslySetInnerHTML={{ __html: html }} />
      </div>
      <HeroGridBackground />
      <PageEffects />
    </>
  );
}
