import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import {
  createProject,
  layer,
  validateProject,
  forkProject,
  activePage,
} from "../src/features/studio/model.js";
import { validateDesign } from "../src/features/studio/catalog.js";
const preset = { slug: "a4-portrait", w: 11906, h: 16838 };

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
