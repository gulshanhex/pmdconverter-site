import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import {
  createProject,
  layer,
  validateProject,
  forkProject,
  activePage,
  pageSize,
  resizeProject,
} from "../src/features/studio/model.js";
import { validateDesign } from "../src/features/studio/catalog.js";
const preset = { slug: "a4-portrait", w: 11906, h: 16838 };

test("custom pages round to PMD twips, validate in backups and override card defaults", () => {
  const size = pageSize(3.5, 2, "in");
  assert.deepEqual(size, { width: 252, height: 144 });
  const custom = { slug: "custom", w: 5040, h: 2880 };
  const d = createProject(custom, "visiting-card", { itemSize: size, doubleSided: true });
  assert.deepEqual(d.item, size);
  assert.equal(d.pages.length, 2);
  validateProject(JSON.parse(JSON.stringify(d)), [preset]);
  assert.throws(() => pageSize(1000, 200, "mm"), /Page size/);
  assert.throws(() => pageSize(NaN, 200, "mm"));
  assert.throws(() => pageSize(-1, 200, "mm"));
  d.sheet.width = Infinity;
  assert.throws(() => validateProject(d, [preset]));
});

test("page resize preserves positions by default and scales all sides only when requested", () => {
  const d = createProject({ slug: "custom", w: 4000, h: 2000 }, "visiting-card", { doubleSided: true });
  for (const p of d.pages) { const l = layer("text", d.item); l.locked = true; l.hidden = true; p.layers.push(l); }
  const before = structuredClone(d.pages);
  resizeProject(d, { width: 400, height: 200 }, [preset]);
  assert.deepEqual(d.pages, before);
  resizeProject(d, { width: 800, height: 400 }, [preset], { scaleArtwork: true });
  assert.equal(d.pages[1].layers[0].x, before[1].layers[0].x * 2);
  assert.equal(d.pages[1].layers[0].fontSize, before[1].layers[0].fontSize * 2);
  assert.equal(d.pages[1].layers[0].locked, true);
  assert.equal(d.pages[1].layers[0].hidden, true);
  resizeProject(d, { width: preset.w / 20, height: preset.h / 20 }, [preset]);
  assert.equal(d.templateId, preset.slug);
  validateProject(d, [preset]);
});

test("two-sided cards retain the selected sheet and independent finished-size pages", () => {
  const d = createProject(preset, "visiting-card", { doubleSided: true });
  assert.equal(d.templateId, preset.slug);
  assert.equal(d.sheet.width, 595.3);
  assert.equal(d.pages.length, 2);
  const front = layer("text", d.item);
  front.text = "Front";
  d.pages[0].layers.push(front);
  d.activePageId = d.pages[1].id;
  assert.equal(activePage(d).layers.length, 0);
  assert.ok(Math.abs((d.item.width / 72) * 25.4 - 85) < 0.001);
  validateProject(d, [preset]);
  const copy = forkProject(d);
  assert.notEqual(copy.id, d.id);
  copy.pages[0].layers[0].text = "Copy";
  assert.equal(d.pages[0].layers[0].text, "Front");
});
test("backup validation rejects unknown schemas, nonfinite geometry and missing image assets", () => {
  const d = createProject(preset, "poster");
  d.schemaVersion = 99;
  assert.throws(() => validateProject(d, [preset]));
  d.schemaVersion = 1;
  d.item.width = Infinity;
  assert.throws(() => validateProject(d, [preset]));
  d.item.width = 595.3;
  d.pages[0].layers.push(layer("image", d.item));
  assert.throws(() => validateProject(d, [preset]));
});
test("ready-made fixture uses the same model and stays unpublished", async () => {
  const fixture = JSON.parse(
    await readFile(new URL("./fixtures/studio-design.json", import.meta.url)),
  );
  assert.equal(validateDesign(fixture, [preset]).status, "draft");
  fixture.sideCount = 2;
  assert.throws(() => validateDesign(fixture, [preset]));
});

test("layer lock and visibility survive backups while invalid state is rejected", () => {
  const d = createProject(preset, "poster");
  const l = layer("text", d.item);
  l.locked = true;
  l.hidden = true;
  d.pages[0].layers.push(l);
  validateProject(d, [preset]);
  const restored = forkProject(JSON.parse(JSON.stringify(d)));
  assert.equal(restored.pages[0].layers[0].locked, true);
  assert.equal(restored.pages[0].layers[0].hidden, true);
  l.hidden = "yes";
  assert.throws(() => validateProject(d, [preset]));
});

test("published catalog has five nonempty editable layouts in each category", async () => {
  const { CATEGORIES } = await import("../src/features/studio/model.js");
  const catalog = JSON.parse(await readFile(new URL("../public/assets/designs/catalog.json", import.meta.url)));
  assert.equal(catalog.designs.length, 50);
  const ids = new Set();
  for (const [category] of CATEGORIES) {
    const entries = catalog.designs.filter((d) => d.category === category);
    assert.equal(entries.length, 5, category);
    for (const design of entries) {
      validateDesign(design, [preset]);
      assert.equal(design.status, "published");
      assert.ok(!ids.has(design.id)); ids.add(design.id);
      assert.ok(design.document.pages.every((page) => page.layers.length >= 4));
      assert.ok(design.document.pages.every((page) => page.layers.some((l) => l.type === "text")));
      const image = await readFile(new URL(`../public${design.thumbnail}`, import.meta.url));
      assert.ok(image.subarray(0, 8).equals(Buffer.from([137,80,78,71,13,10,26,10])));
      if (category === "visiting-card" || category === "brochure") assert.equal(design.sideCount, 2);
      const alternate = JSON.parse(await readFile(new URL(
        `../public/assets/designs/editions/${design.alternate.id}.json`, import.meta.url)));
      validateDesign(alternate, [preset]);
      for (const entry of [design, alternate]) {
        const pdf = await readFile(new URL(`../public/downloads/publications/${entry.id}.pdf`, import.meta.url));
        assert.equal(pdf.subarray(0, 5).toString(), "%PDF-");
      }
      assert.equal(alternate.category, category);
      assert.equal(alternate.sideCount, design.sideCount);
      assert.equal(alternate.label, design.alternate.label);
      assert.equal(alternate.purpose, design.alternate.purpose);
      assert.notDeepEqual(alternate.document.pages, design.document.pages);
      assert.ok(!ids.has(alternate.id)); ids.add(alternate.id);
      assert.ok((await readFile(new URL(`../public${alternate.thumbnail}`, import.meta.url))).length > 8);
    }
  }
});

test("hidden and locked layers cannot be hit on canvas and hidden layers do not paint", async () => {
  const { hitTest, paintPage } = await import("../src/features/studio/renderer.js");
  const d = createProject(preset, "poster");
  const lower = layer("shape", d.item), upper = layer("shape", d.item);
  d.pages[0].layers.push(lower, upper);
  upper.locked = true;
  assert.equal(hitTest(d.pages[0], 15, 15).id, lower.id);
  lower.hidden = true;
  assert.equal(hitTest(d.pages[0], 15, 15), undefined);
  upper.hidden = true;
  const calls=[];
  const ctx=new Proxy({fillRect:()=>calls.push("background")},{get:(obj,key)=>obj[key]||(()=>calls.push(key)),set:(obj,key,value)=>(obj[key]=value,true)});
  paintPage(ctx,d,d.pages[0],new Map());
  assert.deepEqual(calls,["save","scale","background","restore"]);
});
