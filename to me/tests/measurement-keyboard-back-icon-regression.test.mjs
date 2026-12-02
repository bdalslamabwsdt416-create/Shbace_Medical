import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const read = path => readFileSync(resolve(root, path), "utf8");

test("Normal, Abnormal and Mixed ECG challenge choices remain visible in every content scope", () => {
  for (const path of ["js/ecg/template.html", "../for ApK/ecg-source/ecg.html"]) {
    const html = read(path);
    assert.match(html, /class="measurement-challenge-selector"[^>]*data-content-tier="shared"/);
    for (const mode of ["skills", "normal", "abnormal", "mixed"]) {
      assert.match(html, new RegExp('data-challenge-mode="' + mode + '"'));
    }
  }
});

test("The phone background wave hides with the bottom navigation while the keyboard is open", () => {
  const css = read("css/bundle-late.css");
  assert.match(css, /html\.shb-ime-open \.phone \.app-nav\{display:none!important\}/);
  assert.match(css, /html\.shb-android-ime-open \.phone \.app-nav\{display:none!important\}/);
  assert.match(css, /html\.shb-ime-open \.phone::after,\s*html\.shb-android-ime-open \.phone::after\{display:none!important\}/);
});

test("The ECG Back control stays in document flow instead of covering the clinical vignette", () => {
  const css = read("js/ecg/shbace-ecg-theme.css");
  assert.match(css, /\.shb-ecg-route>\.backb\{position:relative!important;top:auto!important;z-index:2!important/);
  assert.doesNotMatch(css, /\.shb-ecg-route>\.backb\{position:sticky/);
});

test("Back from an AI bank system list reopens the bank picker instead of Home", () => {
  const ai = read("js/43-ai-bank-engine-adapter.js");
  const start = ai.indexOf("var coreBack=window.navBack;");
  const end = ai.indexOf("function ensureStudyToolBanks()", start);
  assert.ok(start >= 0 && end > start);
  const back = ai.slice(start, end);
  assert.match(back, /window\.openPediatricCollections\(\)/);
  assert.doesNotMatch(back, /appPage='subjects';renderAppDemo\(\);return/);
  const collections = read("js/41-collections-integration.js");
  assert.match(collections, /appPage==='specialties'&&String\(window\.__SHB_PED_COLLECTION__/);
  assert.match(collections, /window\.openPediatricCollections\(\)/);
  const main = read("js/09-app-features-v6.js");
  assert.match(main, /bank==='nelson'\)return qs\.topic\?'topics':'specialties'/);
});

test("Only the Auscultation Library parent icon changes; Heart and Lung icons remain intact", () => {
  for (const path of ["js/06-drawer-menu.js", "js/55-android-auscultation-library.js"]) {
    const source = read(path);
    const parent = source.match(/<svg class="shb-ausc-parent-icon"[\s\S]*?<\/svg>/);
    assert.ok(parent, path + " must define the Auscultation Library icon");
    assert.match(parent[0], /circle cx="4" cy="4" r="1\.4"/);
    assert.match(parent[0], /path d="M6 5\.5v2\.5a6 6 0 0 0 12 0V5\.5"/);
    assert.doesNotMatch(parent[0], /M3 12h3/);
    assert.match(source, /M20\.8 8\.8c0 5\.1/);
    assert.match(source, /M12 3v8/);
  }
});
