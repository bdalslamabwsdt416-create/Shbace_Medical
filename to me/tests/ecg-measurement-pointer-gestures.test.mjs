import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const read = path => readFileSync(resolve(root, path), "utf8");
const measure = read("js/ecg/ecg-measurement.js");
const css = read("js/ecg/shbace-ecg-core.css");
const ui = read("js/ecg/shbace-ecg-ui.js");
const library = read("js/56-android-ecg-library.js");

test("ECG paper uses one Pointer Events gesture path instead of competing Touch Events", () => {
  assert.ok(!measure.includes("addEventListener('touchstart'"));
  assert.ok(!measure.includes("addEventListener('touchmove'"));
  for (const event of ["pointerdown", "pointermove", "pointerup", "pointercancel", "lostpointercapture"]) {
    assert.ok(measure.includes("addEventListener('" + event + "'"), "missing " + event + " handler");
  }
  assert.ok(measure.includes("activeTouchPointers"));
  assert.ok(measure.includes("blockedTouchPointers"));
  assert.ok(measure.includes("setPointerCapture"));
});

test("pinch keeps its midpoint anchored and zoomed one-finger drags pan both axes", () => {
  assert.ok(measure.includes("const clientX=(points[0].x+points[1].x)/2"));
  assert.ok(measure.includes("setPaperZoom(pinchStartZoom*(distance/pinchStartDistance),clientX,clientY)"));
  assert.ok(measure.includes("paperViewport.scrollLeft=touchPanStart.left-dx"));
  assert.ok(measure.includes("paperViewport.scrollTop=touchPanStart.top-dy"));
  assert.ok(measure.includes("paperViewport.scrollLeft=0"));
  assert.ok(measure.includes("paperViewport.scrollTop=0"));
  assert.ok(measure.includes("svg.style.setProperty('--ecg-paper-w'"));
  assert.ok(measure.includes("svg.style.setProperty('--ecg-paper-h'"));
});

test("base zoom still permits page scrolling while custom gestures block browser takeover", () => {
  assert.ok(css.includes(".measurement-strip-scroll{touch-action:pan-y"), "one-finger vertical page scrolling remains available at 100%");
  assert.ok(css.includes(".measurement-strip-scroll.measurement-strip-zoomed{touch-action:none!important"), "the zoomed paper owns both-axis gestures");
  assert.ok(css.includes("measurement-paper-pointer-gesture{touch-action:none!important"));
  assert.ok(!ui.includes("touch-action:pan-x pan-y pinch-zoom"));
  assert.ok(ui.includes("measurement-paper-pointer-gesture"));
});

test("only the requested installed/offline chip is removed; package actions remain", () => {
  assert.ok(!library.includes("The complete ECG package is installed and ready offline."));
  assert.ok(!library.includes("Complete ECG package installed · Offline ready"));
  assert.ok(library.includes("lastDownloadPhase = 'installed'"), "installed package state is still retained");
  assert.ok(library.includes("startEcgPackDownload"));
  assert.ok(library.includes("refreshPackageUI"));
  assert.ok(library.includes("shb-measurement-case-read-6"));
});
