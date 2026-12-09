import { cp, mkdir } from "node:fs/promises";
const root = new URL("../", import.meta.resolve("pmd-converter"));
for (const name of ["pdfjs", "templates"]) {
  const source = new URL(`public/assets/${name}/`, root),
    target = new URL(`../public/assets/${name}/`, import.meta.url);
  await mkdir(target, { recursive: true });
  await cp(source, target, { recursive: true });
}
console.log("Synced verified PDF.js and templates from pmd-converter.");
