import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const remoteContent = readFileSync(
  new URL("../js/45-android-remote-content.js", import.meta.url),
  "utf8"
);
const remoteManager = readFileSync(
  new URL("../../for%20ApK/native/com/shbace/medical/RemoteContentManager.java", import.meta.url),
  "utf8"
);

function block(source, start, end) {
  const from = source.indexOf(start);
  assert.notEqual(from, -1, "missing source marker: " + start);
  const to = source.indexOf(end, from + start.length);
  assert.notEqual(to, -1, "missing source marker: " + end);
  return source.slice(from, to);
}

test("verified content updates wait until the next launch without reloading", () => {
  const completion = block(
    remoteContent,
    "window.__shbRemoteContentSyncComplete = function (raw) {",
    "function renderSettingsStatus()"
  );
  const updated = block(completion, "if (result.status === 'updated' &&", "if (result.status === 'up-to-date')");
  assert.match(updated, /next (?:time you open the app|launch)/i);
  assert.doesNotMatch(updated, /location\.reload/);
  assert.match(remoteContent, /var syncManual = false/);
  assert.match(remoteContent, /syncManual = !!manual/);
  assert.match(remoteContent, /syncManual = false/);
  assert.match(updated, /result\.version && result\.version !== loadedVersion/);
  assert.match(updated, /if \(manual\) \{[\s\S]*?toast/);
});

test("the user's verified rollback remains available and reloads restored content", () => {
  const rollback = block(remoteContent, "function startRollback() {", "window.__shbRemoteContentSyncComplete");
  const completion = block(
    remoteContent,
    "window.__shbRemoteContentSyncComplete = function (raw) {",
    "function renderSettingsStatus()"
  );
  assert.match(rollback, /N\.startRemoteContentRollback\(\)/);
  assert.match(completion, /result\.status === 'rolled-back'[\s\S]*?location\.reload\(\)/);
});

test("downloaded content stays staged for this session and activates on the next app launch", () => {
  const sync = block(remoteManager, "private String syncNow() throws Exception {", "private String rollbackNow()");
  const activation = block(remoteManager, "private void activatePendingManifest() {", "synchronized boolean startSync(String manifestUrl)");
  const rollback = block(remoteManager, "private String rollbackNow() throws Exception {", "private void validateManifest(");
  assert.match(sync, /pending-manifest\.json/);
  assert.doesNotMatch(sync, /writeAtomic\(new File\(root, "current-manifest\.json"/);
  assert.match(activation, /current-manifest\.json/);
  assert.match(activation, /packageFilesPresent\(pending, true\)/);
  assert.match(rollback, /pending-manifest\.json/);
  assert.match(rollback, /writeAtomic\(currentFile, targetBytes\)/);
});

const appMain = readFileSync(
  new URL("../js/04-app-main.js", import.meta.url),
  "utf8"
);
const androidV13 = readFileSync(
  new URL("../js/31-android-v13.js", import.meta.url),
  "utf8"
);

test("unfinished onboarding starts without a saved grade while completed users keep theirs", () => {
  const route = block(appMain, "function routeAfterSplash(){", "function restartFirstRun()");
  assert.match(route, /const complete=onboardingDone\(\)/);
  assert.match(route, /if\(complete\)\{try\{const g=Number\(localStorage\.getItem\(OB_GRADE_KEY\)\)/);
  assert.match(route, /else\{selectedGrade=null;try\{localStorage\.removeItem\(OB_GRADE_KEY\)/);
  assert.doesNotMatch(androidV13, /localStorage\.setItem\(['"]shbace_onboarding_v3_grade['"],['"]5['"]\)/);
  assert.doesNotMatch(androidV13, /selectedGrade=.*\|\|5/);
});

const coreCss = readFileSync(new URL("../css/bundle-core.css", import.meta.url), "utf8");
const offlineSetup = readFileSync(new URL("../js/29-offline-setup.js", import.meta.url), "utf8");
const portal = readFileSync(new URL("../js/25-shb-portal-js.js", import.meta.url), "utf8");
const bridgeContract = JSON.parse(readFileSync(new URL("../modules/native-bridge-contract.v1.json", import.meta.url), "utf8"));

const mainActivity = readFileSync(
  new URL("../../android/app/src/main/java/com/shbace/medical/MainActivity.java", import.meta.url),
  "utf8"
);
const lateCss = readFileSync(
  new URL("../css/bundle-late.css", import.meta.url),
  "utf8"
);

test("Android IME hides the bottom navigation while preserving closed-keyboard padding", () => {
  assert.match(mainActivity, /content\.setPadding\(0, 0, 0, imeBottom\)/);
  assert.match(mainActivity, /private volatile boolean imeOpen = false/);
  assert.match(mainActivity, /public boolean isImeVisible\(\) \{ return imeOpen; \}/);
  assert.match(mainActivity, /new CustomEvent\('shbace-ime',\{detail:\{open:/);
  assert.match(mainActivity, /classList\.toggle\('shb-ime-open', "\s*\+ keyboardOpen/);
  assert.match(appMain, /shb-android-ime-open/);
  assert.match(lateCss, /html\.shb-ime-open \.phone \.app-nav\{display:none!important\}/);
  assert.match(lateCss, /html\.shb-android-ime-open \.phone \.app-nav\{display:none!important\}/);
  assert.ok(bridgeContract.interfaces.find(x => x.name === "ShbaceInsets").methods.some(x => x.name === "isImeVisible"));
  assert.match(lateCss, /\.phone \.screen\.app-shell>\.app-nav\{margin-bottom:calc\(var\(--nav-gap\) \+ var\(--nav-sab\)\)!important\}/);
});

const splashIndex = readFileSync(
  new URL("../index.html", import.meta.url),
  "utf8"
);
const colors = readFileSync(
  new URL("../../android/app/src/main/res/values/colors.xml", import.meta.url),
  "utf8"
);
const capacitorConfig = JSON.parse(readFileSync(
  new URL("../../capacitor.config.json", import.meta.url),
  "utf8"
));

test("native splash stays until the shared web splash is ready, with a timeout", () => {
  assert.match(mainActivity, /NATIVE_SPLASH_MAX_WAIT_MS = 3000L/);
  assert.match(mainActivity, /setKeepOnScreenCondition\(\(\) ->/);
  assert.match(mainActivity, /SystemClock\.elapsedRealtime\(\) - splashStartedAt < NATIVE_SPLASH_MAX_WAIT_MS/);
  assert.match(splashIndex, /el\.classList\.add\('sp-ready'\)[\s\S]*?ShbaceInsets\.ready\(\)/);
  assert.match(splashIndex, /setTimeout\(go,1600\)/);
  assert.match(splashIndex, /<div class="splash-visual">[\s\S]*class="splash-poster"[\s\S]*class="sp-frame"/);
  assert.match(splashIndex, /box\.clientWidth/);
});

test("startup splash uses the native background color and reveals poster, heart and ECG together", () => {
  assert.equal(capacitorConfig.backgroundColor, "#030B1F");
  assert.equal(capacitorConfig.android.backgroundColor, "#030B1F");
  assert.match(colors, /<color name="colorPrimaryDark">#030B1F<\/color>/);
  assert.match(colors, /<color name="shbace_bg">#030B1F<\/color>/);
  assert.match(mainActivity, /APP_BG = Color\.parseColor\("#030B1F"\)/);
  assert.match(splashIndex, /html:has\(#startupSplash\)\{background:#030b1f\}/i);
  assert.match(lateCss, /html:has\(#startupSplash\)\{background:#030b1f\}/i);
  assert.match(lateCss, /#startupSplash \.splash-visual\{opacity:0;transition:opacity \.4s ease\}/);
  assert.match(lateCss, /#startupSplash \.splash-visual>\.splash-poster,#startupSplash \.splash-visual>\.splash-wide,#startupSplash \.splash-visual>\.sp-frame\{animation:none!important;will-change:auto\}/);
  assert.match(coreCss, /#startupSplash \.splash-backdrop\{[^}]*filter:none!important\}/);
  assert.match(lateCss, /#startupSplash \.splash-backdrop\{animation:none!important;filter:none!important\}/);
  assert.doesNotMatch(coreCss, /#startupSplash \.splash-backdrop\{[^}]*filter:blur/);
});

test("Home renders once at app entry without a background warmup racing the splash", () => {
  assert.doesNotMatch(appMain, /function scheduleHomeWarmup\(\)/);
  assert.doesNotMatch(appMain, /function warmHomeForTransition\(\)/);
  assert.doesNotMatch(appMain, /preparedHomeMarkup/);
  const enter = appMain.match(/function enterAppDemo\(\)[\s\S]*?\n\s*function setModeUI/);
  assert.ok(enter, "app-entry function remains present");
  assert.match(enter[0], /mode='app'/);
  assert.match(enter[0], /appPage='subjects'/);
  assert.match(enter[0], /renderAppDemo\(\)/);
  assert.match(appMain, /SPLASH_DURATION_MS=7000/);
  assert.match(appMain, /SPLASH_SESSION_KEY/);
  assert.match(appMain, /new Event\('shb-app-entered'\)/);
  assert.match(portal, /new Event\('shb-app-entered'\)/);
  assert.match(appMain, /new Event\('shb-app-entered'\)/);
  assert.match(offlineSetup, /addEventListener\('shb-app-entered',function\(\)\{applyStagedNow\(\)\.catch\(noop\)\}/);
  assert.match(offlineSetup, /addEventListener\('shb-app-entered',function\(\)\{applyStagedNow\(\)\.catch\(noop\)\}/);
  assert.ok(bridgeContract.interfaces.find(x => x.name === "ShbaceInsets").methods.some(x => x.name === "isImeVisible"));
});

const drawerMenu = readFileSync(
  new URL("../js/06-drawer-menu.js", import.meta.url),
  "utf8"
);

test("light drawer title and brand accent keep readable contrast without changing dark mode", () => {
  assert.match(drawerMenu, /class="brand-small drawer-brand"/);
  assert.match(lateCss, /\.phone\.light \.drawer \.drawer-brand b\{color:#152a44!important\}/);
  assert.match(lateCss, /\.phone\.light \.drawer \.drawer-brand b span\{color:#176286!important\}/);
  assert.doesNotMatch(lateCss, /\.phone:not\(\.light\) \.drawer \.drawer-brand/);
});

const studyHub = readFileSync(
  new URL("../js/37-study-hub-linkage.js", import.meta.url),
  "utf8"
);

test("light study hub strip and collection question counts use readable light surfaces", () => {
  assert.match(studyHub, /\.phone\.light \.hub37-strip\{background:#edf3f9;border-color:#cbd7e4;color:#3e5269\}/);
  assert.match(studyHub, /\.phone\.light \.hub37-strip button\{color:#1f5fa8\}/);
  assert.match(lateCss, /\.phone\.light \.ped-collection-count\{border-color:#bfd2e3!important;background:#e4eff8!important;color:#1f5f91!important\}/);
  assert.match(lateCss, /\.phone\.light \.ped-collection-previous \.ped-collection-count\{border-color:#b8d9d2!important;background:#e5f3ef!important;color:#21685e!important\}/);
});

const appFeatures = readFileSync(
  new URL("../js/09-app-features-v6.js", import.meta.url),
  "utf8"
);
const motion = readFileSync(
  new URL("../js/17-motion-v2.js", import.meta.url),
  "utf8"
);

test("statistics tabs stay on one line and bring the active tab into view", () => {
  assert.match(appFeatures, /class="seg wide st-tabs"/);
  assert.match(appFeatures, /window\.stSet=function\(t\)[\s\S]*?requestAnimationFrame\(function\(\)[\s\S]*?scrollIntoView\(\{behavior:'smooth',block:'nearest',inline:'nearest'\}\)/);
  assert.match(lateCss, /\.phone \.st-tabs\{[^}]*flex-wrap:nowrap!important[^}]*overflow-x:auto!important/);
  assert.match(lateCss, /\.phone \.st-tabs>button\{flex:0 0 auto!important[^}]*white-space:nowrap!important/);
});

test("exam planner uses a neutral status when no date is configured", () => {
  assert.match(androidV13, /status=!e\.date\?'':m\.past\?/);
  assert.match(androidV13, /\(status\?'<span class="eg-status /);
  assert.doesNotMatch(androidV13, /No date set/);
  assert.doesNotMatch(androidV13, /No date set/);
  assert.match(androidV13, /status==='Ahead'\|\|status==='On track'\|\|status==='Complete'\?'good'/);
  assert.match(androidV13, /'Not enough study days'\?'warn':'neutral'/);
});

test("quiz uses one auto-saving Start action in a sticky footer flush with bottom navigation", () => {
  assert.match(appFeatures, /class="qcd-start-wrap"/);
  assert.doesNotMatch(appFeatures, /qcd-confirm|qcd-apply|qcd-status|Confirm my choices|Settings are saved/);
  assert.match(appFeatures, /id="qcd-start" class="btn primary block" onclick="qzStart\(\)"/);
  assert.match(appFeatures, /function qcdCommitDraft\(\)[\s\S]*QC=qzClone\(QCD\);qcSave\(\)/);
  assert.match(appFeatures, /window\.qzStart=function\(\)[\s\S]*if\(!qcdCommitDraft\(\)\)/);
  assert.match(lateCss, /\.phone \.app-scroll \.qcd-start-wrap\{position:sticky;bottom:0;z-index:4;margin:0!important;padding:0!important/);
  assert.match(lateCss, /\.phone \.app-scroll \.qcd-start-wrap #qcd-start\{display:flex;width:100%;min-height:56px;margin:0!important\}/);
  assert.match(lateCss, /\.phone\.light \.app-scroll \.qcd-start-wrap\{background:#f4f7fb/);
  assert.match(lateCss, /\.phone \.app-scroll:has\(\.qcd-start-wrap\)\{padding-bottom:0!important\}/);
  assert.match(lateCss, /\.app-scroll\{flex:1 1 auto;min-height:0;overflow-y:auto/);
});
test("question topics use the standard gentle fade/slide transition without a stretched card morph", () => {
  assert.match(appFeatures, /data-topic-spec="\\$\\{qs\\.spec\\}" data-topic-id="\\$\\{id\\}"/);
  assert.doesNotMatch(motion, /topicPending|topicOrigin|pg-topic-card/);
  assert.equal(motion.includes('scale('), false);
  assert.match(motion, /matchMedia\\('\\(prefers-reduced-motion: reduce\\)'\\)/);
  assert.match(motion, /pg-in-r/);
  assert.match(motion, /pg-in-l/);
  assert.match(motion, /pg-out-l/);
  assert.match(motion, /pg-out-r/);
});

test("answer feedback is revealed within its scroll container without a page jump", () => {
  const answer = block(appFeatures, "function scrollQuestionResult(el)", "window.qStep=function");
  assert.match(answer, /sc\.scrollTop=oldTop/);
  assert.match(answer, /requestAnimationFrame\(\(\)=>scrollQuestionResult\(el\)\)/);
  assert.match(answer, /sc\.scrollBy\(\{top:delta,behavior\}\)/);
  assert.match(answer, /prefers-reduced-motion: reduce/);
  assert.doesNotMatch(answer, /scrollIntoView/);
});

test("Question Bank all-filter labels omit totals while other counts and progress remain", () => {
  const filters = block(appFeatures, "function filterItems()", "function filtersHTML()");
  assert.match(filters, /\['all','All Questions'\]/);
  assert.match(filters, /\['all','All Tags'\]/);
  assert.doesNotMatch(filters, /All Questions \('\+L\.length\+'\)/);
  assert.doesNotMatch(filters, /All Tags \('\+L\.length\+'\)/);
  assert.match(filters, /l\+' \('\+c\[k\]\+'\)'/);
  assert.match(filters, /t\+' \('\+\(c\[t\]\|\|0\)\+'\)'/);
  assert.match(appFeatures, /\$\{n\} \/ \$\{base\.length\} answered in this view/);
});
