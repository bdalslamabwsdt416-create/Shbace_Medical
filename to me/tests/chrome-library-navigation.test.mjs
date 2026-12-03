import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, "..");
const read = (path) => readFileSync(resolve(root, path), "utf8");
const drawer = read("js/06-drawer-menu.js");
const auscultation = read("js/55-android-auscultation-library.js");
const ecg = read("js/56-android-ecg-library.js");
const index = read("index.html");
const register = read("js/09-app-features-v6.js");

test("Chrome PWA drawer recognises the verified browser package bridge", () => {
  assert.match(drawer, /window\.__SHBACE_CHROME_PWA__\s*&&\s*!window\.Capacitor/);
  assert.match(drawer, /window\.__SHBACE_WEB_PACKS__/);
  assert.match(drawer, /getAuscultationPackState/);
  assert.match(drawer, /startAuscultationPackDownload/);
});

test("drawer provides the shared .dr-body container required by the ECG and auscultation entries", () => {
  assert.match(drawer, /class="dr-body"/);
  assert.match(auscultation, /drawer\.querySelector\('\.dr-body'\)/);
  assert.match(ecg, /drawer\.querySelector\('\.dr-body'\)/);
  assert.match(ecg, /ausc\.insertAdjacentHTML\('afterend', drawerMarkup\(\)\)/);
});

test("both teaching libraries are loaded in the correct order after the Chrome package bridge", () => {
  const manager = index.indexOf('data-src="js/58-chrome-library-packs.js"');
  const ausc = index.indexOf('data-src="js/55-android-auscultation-library.js');
  const ecgAt = index.indexOf('data-src="js/56-android-ecg-library.js');
  const registerAt = index.indexOf('data-src="js/09-app-features-v6.js"');
  assert.ok(manager >= 0 && manager < ausc && manager < ecgAt);
  assert.ok(registerAt >= 0 && registerAt < ecgAt, "the page registry must exist before ECG registers its route");
  assert.match(register, /window\.__shbRegisterPage=function/);
  assert.match(ecg, /window\.__shbRegisterPage\(ROUTE, routeMarkup, 'subjects'\)/);
});

test("the ECG script cache key is rotated when its drawer integration changes", () => {
  assert.match(index, /56-android-ecg-library\.js\?v=ecg-chrome-drawer-20261203-1/);
});
