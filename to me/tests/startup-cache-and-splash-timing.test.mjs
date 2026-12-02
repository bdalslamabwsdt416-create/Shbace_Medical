import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const sw = read("../sw.js");
const updater = read("../js/29-offline-setup.js");
const chromeBridge = read("../js/32-chrome-android.js");
const portal = read("../js/25-shb-portal-js.js");
const app = read("../js/04-app-main.js");
const index = read("../index.html");
const lateCss = read("../css/bundle-late.css");
const coreCss = read("../css/bundle-core.css");
const build = read("../scripts/build-pwa.mjs");
const pkg = JSON.parse(read("../package.json"));
const pwa = JSON.parse(read("../pwa-version.json"));
const androidWorkflow = read("../../.github/workflows/android-build.yml");

function block(source, start, end) {
  const from = source.indexOf(start);
  assert.notEqual(from, -1, "expected source block: " + start);
  const to = source.indexOf(end, from + start.length);
  assert.notEqual(to, -1, "expected end marker: " + end);
  return source.slice(from, to);
}

test("Service Worker and updater keep the existing To Me package storage identity", () => {
  const workerCache = sw.match(/const CACHE_NAME = ['"]([^'"]+)['"]/);
  const updaterCache = updater.match(/var CACHE_NAME\s*=\s*['"]([^'"]+)['"]/);
  const updaterDb = updater.match(/var DB_NAME\s*=\s*['"]([^'"]+)['"]/);

  assert.ok(workerCache, "worker cache name exists");
  assert.ok(updaterCache, "updater cache name exists");
  assert.ok(updaterDb, "IndexedDB database name exists");
  assert.equal(workerCache[1], updaterCache[1]);
  assert.equal(workerCache[1], "shbace-chrome-offline-v1.3.10.37");
  assert.equal(updaterDb[1], "shbace-medical-offline-state-v1");
  assert.match(updater, /var INSTALLED_KEY='installed',STAGED_KEY='staged'/);
});

test("Service Worker is local-first and caches successful fallbacks", () => {
  const local = block(sw, "async function localFirst(request)", "/* Version / manifest checks");
  assert.ok(local.indexOf("cache.match(INDEX_URL)") < local.indexOf("netFetch(request, NET_TIMEOUT)"));
  assert.ok(local.includes("cache.put(isNav ? INDEX_URL : request, fresh.clone())"));
  assert.ok(sw.includes("event.respondWith(localFirst(request))"));
  assert.ok(sw.includes("const isNav = request.mode === 'navigate'"));
});

test("Only explicit no-store manifest/version requests bypass the local-first path", () => {
  assert.ok(sw.includes("request.cache === 'no-store'"));
  assert.ok(sw.includes("netFetch(request, VERSION_TIMEOUT, { cache: 'no-store' })"));
  assert.ok(updater.includes("cache:'no-store'"));
  assert.ok(updater.includes("CHECK_EVERY=48*3600000"));
  assert.ok(sw.includes("const VERSION_FILES ="));
});

test("First installation shows Setup after the Splash completion event", () => {
  const splashWait = block(updater, "function waitForSplash()", "/* ---------- storage / network primitives ---------- */");
  const setupUi = block(updater, "function mountSetupOverlay()", "function injectCss()");
  assert.ok(splashWait.includes("document.addEventListener('spEcgDone',onEcgDone"));
  assert.ok(splashWait.includes("setTimeout(done,650)"));
  assert.ok(splashWait.includes("prefers-reduced-motion: reduce"));
  assert.ok(!splashWait.includes("splash.isConnected)return"), "Setup must not wait for app boot to remove the Splash");
  assert.ok(setupUi.includes("shbaceOfflineSetup"));
  assert.ok(setupUi.includes("Prepare Shbace for offline study"));
  assert.ok(setupUi.includes("question banks"));
  assert.ok(setupUi.includes("data-action','open"));
  assert.ok(lateCss.includes(".shb-offline-setup{"));
  assert.ok(lateCss.includes(".shb-offline-card{"));
});

test("Installer gate blocks question-bank fetching and module preloads until Setup succeeds", () => {
  assert.ok(index.includes('<script src="js/29-offline-setup.js"></script>'));
  assert.ok(!index.includes('id="shbace-offline-setup"'), "installer must not also be a deferred module");
  const loader = block(index, '<script id="shb-boot-v1">', "</script>");
  const go = block(loader, "function go()", "function markPainted()");
  assert.ok(loader.includes("window.__SHBACE_OFFLINE_BOOT_PROMISE__"));
  assert.ok(go.indexOf("bootGate.then") < go.indexOf("loadQuestionBank();"));
  assert.ok(go.indexOf("loadQuestionBank();") < go.indexOf("dataText=null;run()"));
  assert.ok(loader.includes("function prefetchDeferredScripts(list)"));
  assert.ok(loader.includes("prefetchDeferredScripts(list);"));
  assert.ok(!loader.includes("var dataFetch=(function(){"), "question bank must not fetch eagerly");
  const earlyScriptPreloads = [...index.matchAll(/<link\\b[^>]*>/gi)].filter(([tag]) => /\\brel=["']preload["']/i.test(tag) && /\\bas=["']script["']/i.test(tag));
  assert.equal(earlyScriptPreloads.length, 0,
    "deferred app scripts must not start downloading before the first-install Setup gate");
  assert.ok(go.includes("bootGate.then(function(){return loadQuestionBank();})"));
  assert.ok(index.includes("prefetchDeferredScripts(list);"), "deferred modules are prefetched only by the gated boot loader");
  assert.ok(index.includes("caches.open('shbace-chrome-offline-v1.3.10.37')"));
  assert.ok(index.includes("new URL(url,document.baseURI).href"));
});

test("First-install Service Worker registration cannot race the package download", () => {
  const start = block(updater, "function start()", "if(document.readyState");
  const firstInstall = block(updater, "await saveInstalled(manifest);", "}else announceReady();");
  assert.ok(!start.includes("registerSW();"), "do not register a shell-caching worker before Setup");
  assert.ok(firstInstall.includes("registerSW();"), "register only after the complete package is committed");
  assert.ok(firstInstall.indexOf("saveInstalled(manifest)") < firstInstall.indexOf("registerSW();"));
  assert.ok(sw.includes("if (await cache.match(url)) return;"), "worker install must reuse files already downloaded by Setup");
  assert.ok(!sw.includes("'./',"), "Service Worker must not fetch the root document a second time after Setup");
});

test("Returning installs release the gate locally and use one 48-hour updater", () => {
  const boot = block(updater, "async function boot()", "function kick()");
  const checkFlow = block(updater, "async function runFullCheck(opts)", "/* Re-verify saved files");
  assert.ok(boot.includes("setState('ready')"));
  assert.ok(boot.includes("releaseBootGate()"));
  assert.ok(boot.includes("if(online()&&checkDue())runFullCheck({force:true}).catch(noop)"));
  assert.ok(!boot.includes("verifyCachedFiles("), "no full-package hash scan at startup");
  assert.ok(!boot.includes("localRepairNeeded"), "no daily file-list scan at startup");
  assert.ok(!updater.includes("async function heal()"), "no recurring whole-package repair hash");
  assert.ok(!updater.includes("HEAL_EVERY"));
  assert.ok(checkFlow.includes("if(opts.manual){showSheetLater(res.plan,info)}"));
  assert.ok(checkFlow.includes("else if(autoAllowed()&&!examSoon()){next={plan:res.plan,mode:'update'}}"));
  assert.equal((checkFlow.match(/showSheetLater\(res\.plan,info\)/g) || []).length, 1,
    "only a manual check may open the update sheet");
});

test("Chrome Settings keeps the manual action but has no duplicate version polling", () => {
  assert.ok(chromeBridge.includes("window.shbaceCheckForUpdate()"));
  assert.ok(chromeBridge.includes("window.shbaceRequestAppReload=function()"));
  assert.ok(!chromeBridge.includes("function checkVersion()"));
  assert.ok(!chromeBridge.includes("function scheduledCheck()"));
  assert.ok(!chromeBridge.includes("VCHECK_EVERY"));
  assert.ok(!chromeBridge.includes("setInterval(function(){"));
  assert.ok(chromeBridge.includes("every 48 hours"));
});

test("Integrity downloads bypass Service Worker cache and are verified by the installer", () => {
  const i = sw.indexOf("if (url.searchParams.has('__shbace_integrity'))");
  assert.notEqual(i, -1);
  assert.ok(sw.slice(i, i + 100).includes("return;"));
  assert.match(updater, /function sha256\(buf\)/);
  assert.ok(updater.includes("await isVerified(f,tname,target)"));
  assert.ok(updater.includes("await markVerified(f,tname)"));
});

test("The build manifest covers the complete copied package and validates the bootstrap script", () => {
  assert.ok(build.includes("const inventoryFiles = listOutputFiles(output)"));
  assert.match(build, /sha256:\s*createHash\(["']sha256["']\)/);
  assert.ok(build.includes("fileCount: offlineFiles.length"));
  assert.ok(build.includes("/(?:data-src|src)="), "parser-loaded Setup script must be syntax-checked by the build");
  assert.equal(pkg.version, pwa.version);
  assert.equal(pwa.version, "1.3.10-to-me.52");
});

test("Splash uses shared Home portal timing and keeps the faster first-run Onboarding transition", () => {
  const defaults = portal.match(/const rm=reduce\(\),T=rm\?\{out:(\d+),hold:(\d+),in:(\d+)\}:\(cfg\.T\|\|\{out:(\d+),hold:(\d+),in:(\d+)\}\),EZ=cfg\.ease\|\|EASE;/);
  assert.ok(defaults, "shared portal timing defaults exist");
  const timing = defaults.slice(4).map(Number);
  assert.deepEqual(timing, [520, 60, 760]);
  assert.equal(timing.reduce((sum, value) => sum + value, 0), 1340);

  const splashPortal = block(portal, "window.shbPortalSplash=function(overlay,finish,options){", "\n };");
  assert.match(splashPortal, /destinationIsHome=typeof mode!=='undefined'&&mode==='app'/);
  const homeStart = splashPortal.indexOf("if(destinationIsHome){");
  const onboardingStart = splashPortal.indexOf("/* First run / replay", homeStart);
  const homeBranch = homeStart >= 0 && onboardingStart > homeStart ? splashPortal.slice(homeStart, onboardingStart) : "";
  assert.ok(homeBranch.includes("appEntry:true"), "Splash -> Home retains the app-entry event");
  assert.ok(homeBranch.includes("return portal({out:overlay,holdDest:true,marksBusy:false,appEntry:true,swap});"));
  const standardHomeBranch = homeBranch.slice(homeBranch.indexOf("return portal({out:overlay,holdDest:true,marksBusy:false,appEntry:true,swap});"));
  assert.doesNotMatch(standardHomeBranch, /T:|ease:/, "regular Splash -> Home keeps the shared Onboarding -> Home timing and easing");
  const disabledHomeBranch = homeBranch.slice(0, homeBranch.indexOf("return portal({out:overlay,holdDest:true,marksBusy:false,appEntry:true,swap});"));
  assert.match(disabledHomeBranch, /options&&options\.globalLayer/);
  assert.match(disabledHomeBranch, /globalLayer:true,T:\{out:1100,hold:800,in:2100\}/);
  assert.match(disabledHomeBranch, /ease:'cubic-bezier\(\.16,\.78,\.18,1\)'/);
  assert.equal(1100 + 800 + 2100, 4000,
    "disabled-Splash Home portal has an exact 4.00-second animation timeline");
  assert.match(portal, /const ringDuration=T\.out\+T\.hold\+T\.in\*\.82/);
  assert.match(portal, /delay:340/);
  assert.match(portal, /delay:680/);
  assert.match(portal, /\{opacity:1,transform:'scale\(\.24\)'\}/);
  assert.match(portal, /\{opacity:\.98,transform:'scale\(\.8\)'/);
  assert.match(portal, /delay:340/);
  assert.match(portal, /delay:680/);
  assert.doesNotMatch(portal, /pt-sweep-secondary|sw2/);
  assert.match(portal, /cfg\.globalLayer\?'':'<i class="pt-sweep"><\/i>'/);
  const onboardingBranch = splashPortal.slice(onboardingStart);
  assert.match(onboardingBranch, /T:\{out:320,hold:50,in:480\}/,
    "Splash -> Onboarding retains its faster sub-0.9-second timing");
  assert.match(onboardingBranch, /ease:'cubic-bezier\(\.45,\.05,\.25,1\)'/);

  assert.match(app, /const SPLASH_DURATION_MS=7000/);
  assert.match(app, /SPLASH_FADE_MS=.*\?420:1340/);
  assert.ok(app.includes("SPLASH_SESSION_KEY"));
  assert.ok(app.includes("skipSplashAfterReload"));
  const complete = block(app, "function completeSplashOnce(overlay,instant){", "function syncSplashOnForeground()");
  assert.ok(complete.includes("window.__shbBooted!==true"));
  assert.ok(complete.includes("The 7 s hold has already ended"));
  assert.ok(app.includes("if(window.__shbBooted!==true){"));

  const startupCss = block(coreCss, "#startupSplash .splash-backdrop{", "/* wide screens");
  assert.ok(startupCss.includes("filter:none"));
  assert.ok(!startupCss.includes("filter:blur("), "startup backdrop must not be blurred");
  assert.ok(updater.includes("window.addEventListener('shb-app-entered'"));
  const boot = block(updater, "async function boot()", "function kick()");
  assert.ok(boot.includes("releaseBootGate();"));
  assert.ok(boot.includes("applyStagedNow().catch(noop)"));
  assert.ok(!boot.includes("await applyStagedNow()"), "staged update must wait until the app-entry event");
  assert.match(app, /const SPLASH_ENABLED_KEY='shbace_startup_splash_enabled_v1'/);
  assert.match(app, /function startupSplashEnabled\(\)\{try\{return localStorage\.getItem\(SPLASH_ENABLED_KEY\)!=='0'\}/);
  assert.match(app, /function splashHolding\(\)[\s\S]*!el\.classList\.contains\('shb-app-entry-veil'\)/);
  assert.match(app, /window\.shbPortalSplash&&window\.shbPortalSplash\(entryVeil,finish,\{globalLayer:true\}\)/);
  assert.match(index, /localStorage\.getItem\('shbace_startup_splash_enabled_v1'\)==='0'/);
  assert.match(index, /document\.documentElement\.classList\.add\('shb-splash-disabled'\)/);
  assert.match(index, /el\.classList\.add\('shb-app-entry-veil'\)/);
  assert.match(index, /if\(splashDisabled\)\{go\(\);return;\}/);
});


test("Updater recovers from IndexedDB connections that are closing", () => {
  assert.ok(updater.includes("function isClosingDbError(e)"));
  assert.ok(updater.includes("d.onversionchange=function()"));
  assert.ok(updater.includes("d.onclose=function()"));
  assert.ok(updater.includes("if(dbp===connectionPromise)dbp=null;"));
  assert.ok(updater.includes("dbOp(store,mode,fn,attempt+1).then(res,rej);"));
  assert.ok(updater.includes("attempt<1"));
  assert.ok(updater.includes("var DB_NAME='shbace-medical-offline-state-v1';"));
});


test("Offline recovery reuses intact Cache Storage files when IndexedDB verification records are missing", () => {
  const verification = block(updater, "async function isVerified(f,tname,target)", "async function downloadFile(");
  assert.ok(verification.includes("await target.match(urlFor(f.path))"));
  assert.ok(verification.includes("await response.arrayBuffer()"));
  assert.ok(verification.includes("bytes.byteLength!==Number(f.bytes)"));
  assert.ok(verification.includes("await sha256(bytes)"));
  assert.ok(verification.includes("await markVerified(f,tname)"));
  assert.ok(!verification.includes("dbGet('verified'"),
    "the cached response, not the possibly-evicted IndexedDB marker, is the source of truth");
});

test("Installer requests persistent origin storage before reading install state", () => {
  assert.ok(updater.includes("async function requestPersistentStorage()"));
  assert.ok(updater.includes("await navigator.storage.persisted()"));
  assert.ok(updater.includes("return await navigator.storage.persist()"));
  const boot = block(updater, "async function boot()", "function kick()");
  assert.ok(boot.indexOf("await requestPersistentStorage();") < boot.indexOf("var rec="));
});


test("disabled-Splash Home entry runs its portal above the full-screen veil from frame one", () => {
  const noSplashRoute = block(app, "if(!overlay){", "/* The splash plays once per app launch session;");
  assert.match(noSplashRoute, /shbPortalSplash\(entryVeil,finish,\{globalLayer:true\}\)/);

  assert.match(portal, /cfg\.globalLayer\?'shb-portal shb-portal-global':'shb-portal'/);
  assert.match(portal, /cfg\.globalLayer&&document\.body\?document\.body:phone/);
  assert.match(portal, /class="pt-ring r3"/);
  assert.doesNotMatch(portal, /pt-sweep-secondary/);
  assert.match(portal, /cfg\.globalLayer\?'':'<i class="pt-sweep"><\/i>'/);
  assert.match(portal, /const ringDuration=T\.out\+T\.hold\+T\.in\*\.82;[\s\S]*?r3\.animate\([\s\S]*?delay:680/);

  assert.match(lateCss, /\.shb-portal\.shb-portal-global\{[^}]*position:fixed!important[^}]*z-index:100001!important/s);
  assert.match(lateCss, /\.shb-portal\.shb-portal-global \.pt-ring\.r3/);
  assert.match(lateCss, /\.shb-portal\.shb-portal-global \.pt-ring\{[^}]*border-width:2px/s);
  assert.doesNotMatch(lateCss, /\.shb-portal\.shb-portal-global \.pt-sweep/);
  assert.match(lateCss, /\.shb-portal\.shb-portal-global \.pt-sweep-secondary/);
  assert.match(index, /#startupSplash\.shb-app-entry-veil[^}]*z-index:100000!important/);
});


test("manual Android v1.3.14 republishing requires an explicit workflow confirmation", () => {
  assert.match(androidWorkflow, /workflow_dispatch:\s+inputs:\s+republish_android_v1_3_14:[\s\S]*?type: boolean[\s\S]*?default: false/);
  assert.match(androidWorkflow, /REPUBLISH_ANDROID_V1_3_14:\s*\$\{\{ inputs\.republish_android_v1_3_14 \}\}/);
  assert.match(androidWorkflow, /GITHUB_EVENT_NAME:-\}.*workflow_dispatch[\s\S]*?REPUBLISH_ANDROID_V1_3_14:-false.*true/);
  assert.match(androidWorkflow, /github\.ref == 'refs\/heads\/main'/);
});
