import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const scene = readFileSync(resolve(root, "js/auscultation/lung/scene.js"), "utf8");
const css = readFileSync(resolve(root, "js/auscultation/shbace-integrated.css"), "utf8");

test("hidden listening markers override the circular display:grid rule", () => {
  const gridRule = css.indexOf(".shb-ausc-layout #point-labels .body-marker{");
  const hiddenRule = css.indexOf(".shb-ausc-layout #point-labels .body-marker[hidden]");
  assert.ok(gridRule >= 0, "circular marker layout remains present");
  assert.ok(hiddenRule > gridRule, "visibility override follows marker layout");
  assert.match(css.slice(hiddenRule), /\.body-marker\[hidden\]\s*\{\s*display:none!important;\s*\}/);
});

test("markers respect selected system, toggle state, quiz mode and camera-facing surface", () => {
  assert.match(scene, /p\.system===this\.system&&this\.pointsVisible&&!this\.quizMode&&facing/);
  assert.match(scene, /el\.hidden=!visible/);
});

test("markers outside the visible canvas are hidden rather than left at stale positions", () => {
  assert.match(scene, /markerInset=14/);
  assert.match(scene, /Number\.isFinite\(x\)&&Number\.isFinite\(y\)/);
  assert.match(scene, /x>=markerInset&&x<=w-markerInset&&y>=markerInset&&y<=h-markerInset/);
  assert.match(scene, /&&insideViewport/);
  assert.match(scene, /if\(visible\)\{el\.style\.left=x\+'px';el\.style\.top=y\+'px';\}/);
});
