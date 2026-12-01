import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const read = path => readFileSync(resolve(root, path), "utf8");
const apkRoot = resolve(root, "../for ApK/ecg-source");
const readApk = path => readFileSync(resolve(apkRoot, path), "utf8");

const sources = [
  {
    name: "SHBACE app",
    html: read("js/ecg/template.html"),
    js: read("js/ecg/ecg-measurement.js"),
    css: read("js/ecg/shbace-ecg-theme.css")
  },
  {
    name: "Android source copy",
    html: readApk("ecg.html"),
    js: readApk("ecg-measurement.js"),
    css: readApk("css/ecg-measurement.css")
  }
];

for (const source of sources) {
  test(source.name + " keeps case context separate, visible and readable", () => {
    assert.match(source.html, /id="measurement-case-vignette"/);
    assert.match(source.html, /id="measurement-case-vignette-text"/);
    assert.ok(source.html.indexOf('id="measurement-case-vignette"') < source.html.indexOf('id="measurement-task-instruction"'));
    assert.doesNotMatch(source.html, /class="measurement-strip-note"/);
    assert.match(source.js, /setClinicalCaseVignette\(c\.patient\)/);
    assert.match(source.js, /config\.instruction='Measure only the primary values requested/);
    assert.doesNotMatch(source.js, /config\.instruction=c\.patient/);
    assert.doesNotMatch(source.js, /config\.hint='At '\+speed\+' mm\/s/);
    assert.match(source.js, /const speedNote=\$\('#measurement-speed-note'\);if\(speedNote\)/);
    assert.match(source.js, /const gainNote=\$\('#measurement-gain-note'\);if\(gainNote\)/);
    assert.match(source.css, /measurement-case-vignette>p/);
    assert.match(source.css, /font-size:17px/);
    assert.match(source.css, /measurement-case-vignette\[hidden\]/);
  });
}


for (const source of sources) {
  test(source.name + " has no references to removed calibration-note elements", () => {
    assert.doesNotMatch(source.js, /measurement-(?:speed|gain)-note/);
  });
}
