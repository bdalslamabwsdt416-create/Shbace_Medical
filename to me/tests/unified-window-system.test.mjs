import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const index = read("../index.html");
const windows = read("../css/shbace-window-system.css");
const ecgLibrary = read("../js/56-android-ecg-library.js");
const auscultationLibrary = read("../js/55-android-auscultation-library.js");

test("the shared window layer loads after the app's base and layout styles", () => {
  const layout = index.indexOf('css/shbace-ui-layout-fixes.css');
  const shared = index.indexOf('css/shbace-window-system.css?v=unified-window-system-1');
  assert.ok(layout >= 0, "the established layout stylesheet is linked");
  assert.ok(shared > layout, "the window layer is applied after the app layout");
  assert.ok(index.indexOf("css/shbace-window-system.css") === shared,
    "the shared window layer is linked exactly once");
});

test("centered dialogs, bottom sheets and native dialogs share the app window frame", () => {
  assert.match(windows, /\.xsheet\s*\{[\s\S]*?width:\s*min\(620px,calc\(100vw - 28px\)\)/);
  assert.match(windows, /\.xsheet\s*\{[\s\S]*?max-width:\s*calc\(100vw - 28px\)/);
  assert.match(windows, /\.xsheet\s*\{[\s\S]*?box-sizing:\s*border-box/);
  assert.match(windows, /\.h7-pane\s*\{[\s\S]*?border-radius:\s*var\(--shb-window-radius\) var\(--shb-window-radius\) 0 0/);
  assert.match(windows, /dialog::backdrop\s*\{[\s\S]*?background:\s*var\(--shb-window-backdrop\)/);
  assert.match(windows, /--shb-window-surface:\s*#0f1d30/);
  assert.match(windows, /\.phone\.light\s*\{[\s\S]*?--shb-window-surface:/);
});

test("ECG and auscultation download gates share the same geometry and controls", () => {
  assert.match(windows, /#shbEcgPersistentRoot \.shb-ecg-gate,\s*\.phone \.screen\.app-shell \.shb-ausc-pack-page \.shb-ausc-pack-gate\s*\{[\s\S]*?min-height:\s*430px;[\s\S]*?padding:\s*28px 22px 24px;[\s\S]*?border-radius:\s*var\(--shb-window-radius\)/);
  assert.match(windows, /#shbEcgPersistentRoot \.shb-ecg-primary,\s*\.phone \.screen\.app-shell \.shb-ausc-pack-page \.shb-ausc-primary\s*\{[\s\S]*?min-height:\s*56px;[\s\S]*?border-radius:\s*16px/);
  assert.match(windows, /@media \(max-width: 430px\)[\s\S]*?padding:\s*24px 18px 20px/);
  assert.match(windows, /@media \(prefers-reduced-motion: reduce\)/);
  assert.ok(ecgLibrary.includes('id="shbEcgDownloadGate"'));
  assert.ok(auscultationLibrary.includes('class="shb-ausc-pack-gate'));
  assert.ok(auscultationLibrary.includes('data-shb-pack-download='));
  assert.ok(ecgLibrary.includes("function startDownload()"));
  assert.ok(ecgLibrary.includes("native.startEcgPackDownload()"));
});

test("the light theme uses the same download-gate surface treatment for both libraries", () => {
  assert.match(windows, /:is\(body\.light,\.phone\.light\) #shbEcgPersistentRoot \.shb-ecg-gate/);
  assert.match(windows, /\.phone\.light \.screen\.app-shell \.shb-ausc-pack-page \.shb-ausc-pack-gate/);
  assert.match(windows, /shb-ecg-progress-ring:before,[\s\S]*?shb-ausc-progress-ring:before/);
});
