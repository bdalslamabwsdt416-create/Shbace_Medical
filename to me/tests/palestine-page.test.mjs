import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";
import vm from "node:vm";

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, "..");
const sourcePath = resolve(root, "palestine-source/shbace-palestine-page-v4.html");
const originalHtml = readFileSync(sourcePath, "utf8");
const adapter = readFileSync(resolve(root, "js/57-palestine-page.js"), "utf8");
const drawer = readFileSync(resolve(root, "js/07-returning-student-migration.js"), "utf8");
const styles = readFileSync(resolve(root, "css/bundle-late.css"), "utf8");
const builder = readFileSync(resolve(root, "scripts/build-pwa.mjs"), "utf8");
const sw = readFileSync(resolve(root, "sw.js"), "utf8");

test("the complete original Palestine HTML and its interactive sections are present", () => {
  assert.ok(originalHtml.length > 30000, "the uploaded full page must not be replaced by a short demo");
  for (const id of ["palOpen", "palPage", "flagCv", "map", "roots", "cities", "palBack", "sheetBg", "sheet"]) {
    assert.ok(originalHtml.includes('id="' + id + '"'), "missing original page element #" + id);
  }
  for (const heading of [
    "من هي فلسطين؟", "أرض الأنبياء", "أرض الشهداء", "أرض المقاومة",
    "أرض الصمود", "خريطة فلسطين", "إلى فلسطين", "جذوري",
    "مدنٌ لكلٍّ منها حكاية", "شجرة الزيتون", "من عاداتنا الحميدة"
  ]) {
    assert.ok(originalHtml.includes(heading), "missing original page section: " + heading);
  }
  assert.match(originalHtml, /window\.PalPage\s*=\s*\{open:show,close:/);
  assert.match(originalHtml, /document\.getElementById\('palOpen'\)\.onclick=show/);
});

test("the original Palestine page inline JavaScript parses without rewriting the source", () => {
  const scripts = [...originalHtml.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)]
    .filter(match => !/\bsrc\s*=/.test(match[1]) && match[2].trim());
  assert.equal(scripts.length, 1);
  assert.doesNotThrow(() => new vm.Script(scripts[0][2], { filename: "original-palestine-page.js" }));
});

test("the app loads the original HTML file in a viewport-filling iframe, not a flex-sized strip", () => {
  assert.match(adapter, /palestine-source\/shbace-palestine-page-v4\.html/);
  assert.match(adapter, /<iframe id="shbPalIframe"/);
  assert.match(adapter, /child\.PalPage\.open\(\)/);
  assert.match(adapter, /function returnToSubjects/);
  assert.doesNotMatch(adapter, /shb-pal-city-grid|THE BLESSED LAND/);
  assert.match(styles, /#phoneContent\.shb-palestine-active\{\s*position:relative!important;display:block!important/);
  assert.match(styles, /\.shb-pal-embed iframe\{\s*position:absolute!important;inset:0!important;display:block!important/);
});

test("Palestine is a labeled item in the drawer, not an oversized badge in the brand header", () => {
  assert.match(drawer, /class="dr-top2"/);
  assert.match(drawer, /class="di shb-pal-entry" type="button" dir="rtl"/);
  assert.match(drawer, /class="pal-entry-mark" aria-hidden="true"/);
  assert.match(drawer, /<span>فلسطين<\/span>/);
  assert.match(drawer, /onclick="window\.PalPage&&window\.PalPage\.open\(\)"/);
  assert.doesNotMatch(drawer, /<button class="pal-badge" id="palOpen"/);
  assert.match(styles, /\.drawer button\.di\.shb-pal-entry/);
  assert.match(styles, /\.drawer \.pal-entry-mark:before/);
  assert.match(styles, /@keyframes palspin/);
  assert.match(styles, /@keyframes palpulse/);
});

test("the original SHBACE dedication heart is inserted beside the Palestine heading", () => {
  assert.match(adapter, /HEART_URL = '\/assets\/img\/dfebea1a8921\.png'/);
  assert.match(adapter, /heartWrap\.className = 'ded-heartwrap'/);
  assert.match(adapter, /heart\.className = 'ded-heart'/);
  assert.ok(adapter.indexOf("hero.insertBefore(row, title)") < adapter.indexOf("copy.appendChild(title)"));
  assert.match(adapter, /@keyframes heartBeat/);
  assert.match(adapter, /@keyframes heartBreath/);
  assert.match(adapter, /@keyframes heartFloat/);
});

test("PWA build copies and validates the original page as an offline asset", () => {
  assert.match(builder, /"palestine-source\/shbace-palestine-page-v4\.html"/);
  assert.match(builder, /"palestine-source"/);
  assert.match(builder, /Original Palestine page JavaScript syntax check failed/);
});

test("service worker serves nested Palestine iframe navigation from its own cache entry", () => {
  assert.match(sw, /request\.mode === 'navigate' && request\.destination !== 'iframe'/);
});
