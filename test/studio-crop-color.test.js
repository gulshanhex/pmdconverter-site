import test from "node:test";
import assert from "node:assert/strict";
import { FULL_CROP, cropField, moveCrop, resizeCrop, sameCrop } from "../src/features/studio/crop.js";
import { normalizeHex } from "../src/features/studio/colors.js";
import { createProject, validateProject, forkProject, layer } from "../src/features/studio/model.js";
import { paintPage, paintPhoto } from "../src/features/studio/renderer.js";

const preset = { slug: "a4-portrait", w: 11906, h: 16838 };
test("crop controls keep fractions in bounds without changing inputs or original asset", () => {
  const prior = { ...FULL_CROP };
  const corner = cropField(cropField(prior, "x", .9), "y", .9);
  assert.deepEqual(prior, FULL_CROP);
  assert.ok(corner.x + corner.width <= 1.0000001);
  assert.ok(corner.y + corner.height <= 1.0000001);
  const smaller = resizeCrop(FULL_CROP, -.75, -.5);
  assert.deepEqual(smaller, { x: 0, y: 0, width: .25, height: .5 });
  assert.deepEqual(moveCrop(smaller, .99, -.5), { x: .75, y: 0, width: .25, height: .5 });
  const minimum = resizeCrop(smaller, -100, -100);
  assert.deepEqual(minimum, { x: 0, y: 0, width: .01, height: .01 });
  assert.deepEqual(moveCrop(minimum, 100, 100), { x: .99, y: .99, width: .01, height: .01 });
  assert.ok(sameCrop(FULL_CROP, prior));
  assert.ok(!sameCrop(smaller, prior));

  const d = createProject(preset, "flyer");
  const p = layer("image", d.item);
  p.assetId = "original";
  d.assets.original = { type: "image/png", kind: "image", name: "Original.png" };
  p.crop = corner;
  d.pages[0].layers.push(p);
  assert.doesNotThrow(() => validateProject(d, [preset]));
  const copy = forkProject(d);
  copy.pages[0].layers[0].crop = { ...FULL_CROP };
  assert.deepEqual(d.pages[0].layers[0].crop, corner);
  assert.deepEqual(copy.assets, d.assets);
});

test("photo preview uses centered cover fit with source crop and destination clipping", () => {
  const draw = [];
  const image = { width: 800, height: 400 };
  const calls = new Proxy({
    drawImage: (...args) => draw.push(args),
    rect: (...args) => draw.push(["rect", ...args]),
  }, { get: (obj, key) => obj[key] || (() => {}) });
  const photo = { width: 100, height: 100, crop: { x: .25, y: 0, width: .5, height: .5 } };
  paintPhoto(calls, photo, image);
  assert.deepEqual(draw, [["rect", 0, 0, 100, 100], [image, 200, 0, 400, 200, -50, 0, 200, 100]]);
});

test("HEX normalizer accepts standard hex notation only, expanding short codes", () => {
  assert.equal(normalizeHex("#AbC"), "#aabbcc");
  assert.equal(normalizeHex(" ff0099 "), "#ff0099");
  assert.equal(normalizeHex("#0"), null);
  assert.equal(normalizeHex("transparent"), null);
  assert.equal(normalizeHex("#00000000"), null);
  assert.equal(normalizeHex("red"), null);
});

test("optional current page background survives validated backups and paints; old drafts remain white", () => {
  const d = createProject(preset, "visiting-card", { doubleSided: true });
  d.pages[0].background = "#dab123";
  validateProject(d, [preset]);
  const copy = forkProject(JSON.parse(JSON.stringify(d)));
  assert.equal(copy.pages[0].background, "#dab123");
  assert.equal(copy.pages[1].background, undefined);
  const painted = [];
  const ctx = new Proxy({ fillRect: () => painted.push(ctx.fillStyle) },
    { get: (obj, key) => obj[key] || (() => {}), set: (obj, key, value) => (obj[key] = value, true) });
  for (const page of copy.pages) paintPage(ctx, copy, page, new Map());
  assert.deepEqual(painted, ["#dab123", "#ffffff"]);
  d.pages[0].background = "not a color";
  assert.throws(() => validateProject(d, [preset]));
});
