import fs from "fs";
import path from "path";
import { PageEffects } from "@/components/PageEffects";

export default function Home() {
  const html = fs.readFileSync(
    path.join(process.cwd(), "src/app/page-content.html"),
    "utf-8",
  );

  return (
    <>
      <div id="plank-page" dangerouslySetInnerHTML={{ __html: html }} />
      <PageEffects />
    </>
  );
}
