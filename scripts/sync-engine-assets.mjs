import { cp, mkdir } from "node:fs/promises";
const root = new URL("../", import.meta.resolve("pmd-converter"));
for (const name of ["pdfjs", "templates"]) {
  const source = new URL(`public/assets/${name}/`, root),
    target = new URL(`../public/assets/${name}/`, import.meta.url);
  await mkdir(target, { recursive: true });
  await cp(source, target, { recursive: true });
}
const notices = new URL("../public/licenses/pagemaker/", import.meta.url);
await mkdir(notices, { recursive: true });
await cp(new URL("scripts/native-pmd/licenses/", root), new URL("licenses/", notices), { recursive: true });
await cp(new URL("scripts/native-pmd/README.md", root), new URL("source-and-build.md", notices));
console.log("Synced verified PDF.js, templates and PageMaker importer notices from pmd-converter.");
