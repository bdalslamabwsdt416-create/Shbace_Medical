import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const lab = read("../js/ecg/ecg-education-lab.js");
const scene = read("../js/ecg/scene.js");
const template = read("../js/ecg/template.html");
const manifest = JSON.parse(read("../../for ApK/android-content/ecg/assets/models/thorax.json"));

function electrode(id) {
  const block = lab.match(new RegExp("\\{id:'" + id + "'[^}]*\\}"));
  assert.ok(block, "electrode " + id + " exists");
  return block[0];
}
function coord(id, axis) {
  const found = electrode(id).match(new RegExp("\\b" + axis + ":(-?(?:\\d+(?:\\.\\d*)?|\\.\\d+))"));
  assert.ok(found, id + " has " + axis + " coordinate");
  return Number(found[1]);
}

test("standard limb electrodes are not assigned false points on the cropped thorax", () => {
  for (const id of ["ra", "la", "rl", "ll"]) {
    const item = electrode(id);
    assert.match(item, /placement:'limb'/);
    assert.doesNotMatch(item, /\b[xy]:/);
  }
  assert.match(electrode("ra"), /proximal to the wrist/);
  assert.match(electrode("la"), /proximal to the wrist/);
  assert.match(electrode("rl"), /proximal to the ankle/);
  assert.match(electrode("ll"), /proximal to the ankle/);
  assert.match(manifest.transform, /crop original z 1000–1470 mm/);
});

test("precordial positions follow the standard chest landmarks and V3 is midway from V2 to V4", () => {
  for (const id of ["v1", "v2", "v3", "v4", "v5", "v6"]) {
    assert.match(electrode(id), /placement:'precordial'/);
  }
  assert.match(electrode("v1"), /4th intercostal space, right sternal border/);
  assert.match(electrode("v2"), /4th intercostal space, left sternal border/);
  assert.match(electrode("v4"), /5th intercostal space, left midclavicular line/);
  assert.match(electrode("v5"), /horizontally level with V4/);
  assert.match(electrode("v6"), /horizontally level with V4 and V5/);
  assert.ok(Math.abs(coord("v3", "x") - (coord("v2", "x") + coord("v4", "x")) / 2) < 1e-9, "V3 is the horizontal midpoint of V2 and V4");
  assert.ok(Math.abs(coord("v3", "y") - (coord("v2", "y") + coord("v4", "y")) / 2) < 1e-9, "V3 is the vertical midpoint of V2 and V4");
  assert.equal(coord("v4", "y"), coord("v5", "y"));
  assert.equal(coord("v4", "y"), coord("v6", "y"));
});

test("only chest electrodes are plotted on the thorax and missed surface hits are hidden", () => {
  assert.match(lab, /points:ELECTRODES\.filter\(p=>p\.placement==='precordial'\)/);
  assert.match(lab, /labelsOnModel:false,strictSurfacePoints:true/);
  assert.match(scene, /this\.options\.strictSurfacePoints/);
  assert.match(scene, /p\.vector=null;p\.normal=null;p\.surfaceMissing=true/);
  assert.match(scene, /if\(!p\.vector\)/);
});

test("limb locator presents four accessible, separately selectable wrist and ankle targets", () => {
  assert.match(template, /id="ecg-limb-locator"/);
  for (const id of ["ra", "la", "rl", "ll"]) {
    assert.match(template, new RegExp('data-electrode-location="' + id + '"'));
  }
  assert.match(template, /the patient's right side is on the viewer's left/);
  assert.match(lab, /limbLocator\?\.addEventListener\('click'/);
  assert.match(lab, /limbLocator\?\.addEventListener\('keydown'/);
});
