const test = require("node:test");
const assert = require("node:assert/strict");
const { histogram, extract, harmony, formatColor, cssVariables, fromHsl, hsl } = require("./palette.js");

test("ignores transparent pixels and ranks groups by visible weight", () => {
  const pixels = [255,0,0,64, 0,255,0,255, 0,0,255,0];
  assert.deepEqual(extract(histogram(pixels), 6), [[0,255,0],[255,0,0]]);
  assert.deepEqual(extract(histogram([1,2,3,0]), 6), []);
});

test("a solid image gives one real swatch", () => {
  assert.deepEqual(extract(histogram([18, 34, 55, 255]), 8), [[18, 34, 55]]);
});

test("repeated extraction returns the same sampled colors", () => {
  const colors = [[18,44,50],[250,23,83],[20,90,10],[255,208,118]];
  const points = histogram(colors.flatMap(rgb => [...rgb, 255]));
  const result = extract(points, 3);
  assert.equal(result.length, 3);
  assert.deepEqual(result, extract(points, 3));
  for (const rgb of result) assert.ok(colors.some(c => c.join() === rgb.join()));
});

test("color formats handle saturated and neutral colors", () => {
  assert.equal(formatColor([1,2,255], "HEX"), "#0102FF");
  assert.equal(formatColor([255,0,0], "HSL"), "hsl(0, 100%, 50%)");
  assert.equal(formatColor([0,0,0], "RGB"), "rgb(0, 0, 0)");
  for (const rgb of [[222,177,202],[0,255,0],[55,55,55],[255,255,255]]) {
    assert.deepEqual(fromHsl(...hsl(rgb)), rgb);
  }
});

test("harmonies preserve the chosen base and include the opposite hue", () => {
  const base = [255,0,0];
  const colors = harmony(base, 6, "complementary");
  assert.deepEqual(colors[0], base);
  assert.deepEqual(colors[1], [0,255,255]);
  assert.equal(harmony(base, 8, "analogous").length, 8);
});

test("exports numbered CSS variables in display order", () => {
  assert.equal(cssVariables(["#112233", "#ABCDEF"]),
    ":root {\n  --color-1: #112233;\n  --color-2: #ABCDEF;\n}\n");
});
