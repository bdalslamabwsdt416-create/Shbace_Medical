import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const index = read("../index.html");
const layout = read("../css/shbace-ui-layout-fixes.css");
const theme = read("../js/ecg/shbace-ecg-theme.css");

test("splash backdrop uses atmospheric CSS only and cannot duplicate the poster", () => {
  assert.match(index, /css\/shbace-ui-layout-fixes\.css/);
  const bundleLate = index.indexOf('css/bundle-late.css');
  const fixes = index.indexOf('css/shbace-ui-layout-fixes.css');
  assert.ok(fixes > bundleLate, "layout overrides load after the bundled presentation layer");
  const backdrop = layout.slice(layout.indexOf("#startupSplash .splash-backdrop{"));
  assert.match(backdrop, /background-image:[\s\S]*radial-gradient/);
  assert.doesNotMatch(backdrop, /var\(--splash-bg\)/);
  assert.match(backdrop, /background-color:#030b1f/);
});

test("Study Timer welcome group is raised while its overlay remains full-card", () => {
  assert.match(layout, /\.rs\.tm \.tm-intro \.ti-in\{[\s\S]*translateY\(clamp\(-100px,-7vh,-56px\)\)/);
});

test("ECG tracing card retains compact intrinsic sizing from the latest spacing fix", () => {
  assert.match(theme, /measurement-strip-card:not\(\.measurement-paper-immersive\):not\(\.measurement-paper-rotated-landscape\)\{[\s\S]*height:auto!important;min-height:0!important/);
  assert.match(theme, /measurement-card-head\{[\s\S]*height:auto!important;min-height:0!important/);
  assert.match(theme, /measurement-paper-heading\{[\s\S]*flex:1 1 180px!important/);
});

test("electrophysiology lessons are distinguishable as expandable cards with a CTA", () => {
  assert.match(theme, /details\.cell-ap-module\{[\s\S]*border:1px solid[\s\S]*border-radius:16px/);
  assert.match(theme, /details\.cell-ap-module>summary\{[\s\S]*display:grid!important/);
  assert.match(theme, /details\.cell-ap-module>summary>em\{[\s\S]*background:linear-gradient/);
  assert.match(theme, /details\.cell-ap-module\[open\]/);
});
