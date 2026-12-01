import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const read = path => readFileSync(resolve(root, path), "utf8");
const changes = read("js/ecg/ecg-changes-lab.js");
const rhythmUi = read("js/ecg/rhythm-ui.js");
const ecg = read("js/ecg/ecg.js");
const ui = read("js/ecg/shbace-ecg-ui.js");
const specialty = read("js/ecg/shbace-ecg-specialty.css");
const scene = read("js/ecg/scene.js");

test("rhythm renderer imports ventricularTiming and reloads with a new module URL", () => {
  assert.match(rhythmUi, /import\s+\{[^}]*ventricularTiming[^}]*\}\s+from\s+'\.\/rhythm-model\.js\?v=ecg-audit-rhythms-3'/);
  assert.match(ecg, /rhythm-ui\.js\?v=ecg-fix-1/);
});

test("hypertrophy limits the lead menu and switches its default lead by pattern", () => {
  assert.match(changes, /const LVH_LEADS=\['I','aVL','V1','V2','V5','V6'\]/);
  assert.match(changes, /const RVH_LEADS=\['V1','V2','V3','V5','V6'\]/);
  assert.match(changes, /currentPattern\(\)\.morphology==='rvh'\?'V1':'I'/);
  assert.match(changes, /hypertrophyReturnLead=getLead\(\)/);
  assert.match(changes, /options\.setLead\?\.\(returnLead\)/);
});

test("phone ECG changes render three visible beats with an exactly repeated sweep segment", () => {
  assert.match(changes, /visibleBeats=3,duration=rr\*visibleBeats\*2/);
  assert.match(changes, /height=240,left=8,right=8,baseline=132/);
  assert.ok(changes.includes('baseline-mv*94'));
  assert.match(changes, /--ecg-change-scroll-offset/);
  assert.match(changes, /setAttribute\('viewBox','0 0 '\+width\+' '\+height\)/);
  assert.match(specialty, /translateX\(var\(--ecg-change-scroll-offset/);
  assert.match(changes, /new ResizeObserver/);
  assert.match(ui, /\.ecg-change-trace-card svg\{display:block!important;width:100%!important;height:240px!important;min-height:240px!important/);
  assert.match(changes, /font-size="13"/);
  assert.match(changes, /font-size="12"/);
});

test("ECG thorax leads are positioned around the anatomy with visible leader lines", () => {
  assert.match(scene, /this\.leaderLayer=document\.createElementNS/);
  assert.match(scene, /row\.line\.setAttribute\(\x27x2\x27,row\.x\)/);
  assert.match(ui, /\.thorax-leaders\{position:absolute/);
  assert.match(ui, /\.thorax-leader-line\{stroke:/);
  assert.match(changes, /const graphLead=displayLeadForPattern\(lead,p\)/);
  assert.match(changes, /Graph: Lead /);
});

test("pediatric reference rows stack fully on phones", () => {
  assert.match(ui, /\.pediatric-reference-item\{grid-template-columns:minmax\(0,1fr\)!important\}/);
  assert.match(ui, /\.pediatric-reference-item>strong\{grid-column:1!important;grid-row:auto!important;text-align:left!important;font-size:19px!important;overflow-wrap:normal\}/);
  assert.match(ui, /\.pediatric-reference-item>small\{grid-column:1!important\}/);
});
