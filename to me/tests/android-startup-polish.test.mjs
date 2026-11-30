import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const remote = read("../js/45-android-remote-content.js");
const remoteManager = read("../../for ApK/native/com/shbace/medical/RemoteContentManager.java");
const gradePatch = read("../js/31-android-v13.js");
const app = read("../js/04-app-main.js");
const portal = read("../js/25-shb-portal-js.js");
const mainActivity = read("../../android/app/src/main/java/com/shbace/medical/MainActivity.java");
const lateCss = read("../css/bundle-late.css");
const coreCss = read("../css/bundle-core.css");
const index = read("../index.html");
const bridgeContract = JSON.parse(read("../modules/native-bridge-contract.v1.json"));
const colors = read("../../android/app/src/main/res/values/colors.xml");
const capacitorConfig = JSON.parse(read("../../capacitor.config.json"));
function block(source, start, end) {
  const from = source.indexOf(start);
  assert.notEqual(from, -1, "expected source block: " + start);
  const to = source.indexOf(end, from + start.length);
  assert.notEqual(to, -1, "expected end marker: " + end);
  return source.slice(from, to);
}
test("Android remote updates wait until next launch; rollback still reopens the restored package", () => {
  const callback = block(remote, "window.__shbRemoteContentSyncComplete = function (raw) {", "function renderSettingsStatus()");
  const rollbackAt = callback.indexOf("if (result.status === 'rolled-back'");
  const updateAt = callback.indexOf("if (result.status === 'updated'");
  assert.ok(rollbackAt >= 0 && updateAt > rollbackAt);
  const rollbackPath = callback.slice(rollbackAt, updateAt);
  const updatePath = callback.slice(updateAt, callback.indexOf("if (result.status === 'up-to-date')", updateAt));
  assert.match(rollbackPath, /location\.reload\(\)/);
  assert.doesNotMatch(updatePath, /location\.reload\(\)/);
  assert.match(updatePath, /next time you open the app/i);
  assert.match(remote, /var syncManual = false/);
  assert.match(remote, /var manual = syncManual/);
  const activation = block(remoteManager, "File finalVersionDir", "return successJson(version, changedCount");
  assert.ok(activation.indexOf("renameTo(finalVersionDir)") < activation.indexOf("writeAtomic(manifestFile"));
});
test("Grade is never preselected for unfinished onboarding; completed users keep their saved grade", () => {
  assert.doesNotMatch(gradePatch, /setItem\('shbace_onboarding_v3_grade','5'\)/);
  assert.doesNotMatch(gradePatch, /selectedGrade\s*=\s*Number\(localStorage\.getItem\('shbace_onboarding_v3_grade'\)\)/);
  const route = block(app, "function routeAfterSplash(){", "function restartFirstRun()");
  assert.match(route, /const complete=onboardingDone\(\)/);
  assert.match(route, /if\(complete\)\{try\{const g=Number\(localStorage\.getItem\(OB_GRADE_KEY\)\)/);
  assert.match(route, /else\{try\{localStorage\.removeItem\(OB_GRADE_KEY\)\}catch\(e\)\{\}\s*selectedGrade=null/);
  assert.equal((route.match(/removeItem\(/g) || []).length, 1);
});
test("Splash portal uses the onboarding-to-Home timing, easing and visible zoom-out", () => {
  const defaults = portal.match(/const rm=reduce\(\),T=rm\?\{out:160,hold:0,in:260\}:\(cfg\.T\|\|\{out:(\d+),hold:(\d+),in:(\d+)\}\),EZ=cfg\.ease\|\|EASE;/);
  assert.ok(defaults);
  assert.deepEqual(defaults.slice(1).map(Number), [520, 60, 760]);
  const splash = block(portal, "window.shbPortalSplash=function(overlay,finish){", "\n };");
  assert.doesNotMatch(splash, /\bT\s*:/);
  assert.doesNotMatch(splash, /\bease\s*:/);
  assert.ok(portal.includes("scale(.935)") && portal.includes("scale(1)"));
});
test("Android IME visibility hides the bottom navigation without changing its closed layout", () => {
  assert.match(mainActivity, /private volatile boolean imeOpen = false/);
  assert.match(mainActivity, /imeOpen = imeVisible/);
  assert.match(mainActivity, /public boolean isImeVisible\(\) \{ return imeOpen; \}/);
  assert.match(mainActivity, /new CustomEvent\('shbace-ime',\{detail:\{open:/);
  assert.match(app, /window\.ShbaceInsets/);
  assert.match(app, /shb-android-ime-open/);
  assert.match(lateCss, /html\.shb-android-ime-open \.phone \.app-nav\{display:none!important\}/);
  assert.ok(lateCss.includes(".phone .screen.app-shell>.app-nav{margin-bottom:calc(var(--nav-gap) + var(--nav-sab))!important}"));
  assert.ok(bridgeContract.interfaces.find(x=>x.name==="ShbaceInsets").methods.some(x=>x.name==="isImeVisible"));
});
test("Native splash waits for unified web foreground and then releases with a safety timeout", () => {
  assert.match(mainActivity, /NATIVE_SPLASH_MAX_WAIT_MS\s*=\s*3000L/);
  assert.match(mainActivity, /setKeepOnScreenCondition/);
  assert.match(mainActivity, /!webReady[\s\S]*NATIVE_SPLASH_MAX_WAIT_MS/);
  assert.match(mainActivity, /public void ready\(\) \{ webReady = true; \}/);
  const markup = block(index, '<div id="startupSplash"', "<!-- ═══════════ 2) SPLASH SCREEN");
  assert.match(markup, /<div class="splash-visual">[\s\S]*class="splash-poster"[\s\S]*class="splash-wide"[\s\S]*class="sp-frame"/);
  const reveal = block(index, '<script id="splash-reveal-v47">', "</script>");
  assert.match(reveal, /img\.splash-poster,img\.sp-beat/);
  assert.match(reveal, /nativeInsets\.ready\(\)/);
  assert.match(index, /background:#030b1f/);
  assert.match(coreCss, /background:#030b1f/);
  assert.match(lateCss, /html:has\(#startupSplash\)\{background:#030b1f\}/);
  assert.match(lateCss, /55%\),#030b1f;/);
  assert.ok(colors.includes("#030B1F"));
  assert.equal(capacitorConfig.backgroundColor, "#030B1F");
  assert.match(coreCss, /filter:blur\(22px\) brightness\(\.55\) saturate\(1\.15\)/);
  assert.match(coreCss, /filter:blur\(30px\) brightness\(\.22\) saturate\(1\.2\)/);
});
test("Poster, heart and ECG fade as one foreground layer", () => {
  assert.match(index, /#startupSplash \.splash-visual\{position:absolute;inset:0;opacity:0;transition:opacity \.4s ease\}/);
  assert.match(index, /#startupSplash\.sp-ready \.splash-visual\{opacity:1\}/);
  assert.match(lateCss, /#startupSplash \.splash-visual\{opacity:0;transition:opacity \.4s ease\}/);
  assert.match(lateCss, /#startupSplash\.sp-ready \.splash-visual\{opacity:1\}/);
  assert.doesNotMatch(lateCss, /#startupSplash:not\(\.sp-ready\)>\*/);
});
test("Home is rendered beneath the Splash before the portal begins", () => {
  const launch = block(app, "function launchExperience(){", "/* The ONLY routing decision after the splash:");
  const prebuild = launch.indexOf("if(!splashRouteDone&&(remaining<=SPLASH_PRE_MS||splashPreReady()))");
  const transition = launch.indexOf("if(remaining<=0)");
  assert.ok(prebuild >= 0 && transition > prebuild);
  const route = block(app, "function routeAfterSplash(){", "function restartFirstRun()");
  assert.ok(route.includes("setModeUI()"));
  const modeUi = block(app, "function setModeUI(){", "function appHeader(");
  assert.ok(modeUi.includes("if(mode==='app')renderAppDemo()"));
});

// Covers the Android startup fixes without altering medical content or student data.
