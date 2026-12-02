import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, "..");
const offline = readFileSync(resolve(root, "js/29-offline-setup.js"), "utf8");
const index = readFileSync(resolve(root, "index.html"), "utf8");
const nativeEnhancements = readFileSync(resolve(root, "js/30-android-enhancements.js"), "utf8");
const androidGradle = readFileSync(resolve(root, "../android/app/build.gradle"), "utf8");
const remoteManager = readFileSync(resolve(root, "../for ApK/native/com/shbace/medical/RemoteContentManager.java"), "utf8");
const remoteContentUi = readFileSync(resolve(root, "js/46-android-remote-ui.js"), "utf8");
const settingsLayout = readFileSync(resolve(root, "js/48-android-settings-layout.js"), "utf8");
const drawer = readFileSync(resolve(root, "js/06-drawer-menu.js"), "utf8");
const palestineHost = readFileSync(resolve(root, "js/57-palestine-page.js"), "utf8");
const palestinePage = readFileSync(resolve(root, "pages/palestine.html"), "utf8");
const windowCss = readFileSync(resolve(root, "css/shbace-window-system.css"), "utf8");
const lateCss = readFileSync(resolve(root, "css/bundle-late.css"), "utf8");
const buildScript = readFileSync(resolve(root, "scripts/build-pwa.mjs"), "utf8");
const nativeBridge = readFileSync(resolve(root, "../android/app/src/main/java/com/shbace/medical/ShbaceNative.java"), "utf8");
const installReceiver = readFileSync(resolve(root, "../android/app/src/main/java/com/shbace/medical/ApkInstallStatusReceiver.java"), "utf8");
const androidManifest = readFileSync(resolve(root, "../android/app/src/main/AndroidManifest.xml"), "utf8");
const releaseWorkflow = readFileSync(resolve(root, "../.github/workflows/android-build.yml"), "utf8");

test("Capacitor APK skips the browser Cache Storage installer and updater", () => {
  const guard = offline.indexOf("if(window.Capacitor&&typeof window.Capacitor.isNativePlatform==='function'&&window.Capacitor.isNativePlatform()){releaseBootGate();return;}");
  const cacheSetup = offline.indexOf("var CACHE_NAME=");
  assert.ok(guard >= 0, "native Capacitor guard is present");
  assert.ok(cacheSetup < 0 || guard < cacheSetup, "native guard runs before the PWA cache setup");
  assert.ok(offline.slice(guard, guard + 180).includes("releaseBootGate();return;"),
    "native APK boot must release the shared startup gate without running the browser installer");
});

test("the PWA Service Worker is not registered inside Capacitor", () => {
  assert.match(index, /if\s*\(window\.Capacitor\s*\|\|\s*!\('serviceWorker'\s+in\s+navigator\)\)\s*return/);
});

test("Android-only enhancements require the real native Capacitor bridge", () => {
  assert.match(nativeEnhancements, /c\.isNativePlatform/);
  assert.match(nativeEnhancements, /window\.ShbaceNative/);
});


test("Android remote content reads the production main/for ApK feed", () => {
  assert.match(remoteManager, /main\/for%20ApK\/android-content\/manifest\.json/);
  assert.match(remoteManager, /main\/for%20ApK\/android-content\//);
  assert.doesNotMatch(remoteManager, /shbace-android-content\/android-content/);
});

test("remote navigation and pages are declarative and Android-only", () => {
  assert.match(remoteContentUi, /getPlatform\(\) === 'android'/);
  assert.match(remoteContentUi, /__shbRegisterPage/);
  assert.match(remoteContentUi, /__SHBACE_REMOTE_DRAWER_CONFIG__/);
  assert.doesNotMatch(remoteContentUi, /eval\s*\(|new Function\s*\(/);
});

test("Android 1.3.14 remains an in-place update over the existing installed app", () => {
  assert.match(androidGradle, /applicationId "com\.shbace\.medical"/);
  assert.match(androidGradle, /versionCode 24/);
  assert.match(androidGradle, /versionName "1\.3\.14"/);
  assert.match(androidGradle, /sourceSets[\s\S]*for ApK\/native/);
});

test("Gradle packages the generated to-me web build, not the legacy root web app", () => {
  assert.match(androidGradle, /\.\.\/to me\/www/);
  assert.doesNotMatch(androidGradle, /from "\$\{rootDir\}\/\.\.\/www"/);
});


test("Palestine page is local, offline-packaged and opens inside the native app", () => {
  assert.match(index, /id="palestine-page-host-v1"[^>]+js\/57-palestine-page\.js/);
  assert.match(palestineHost, /pages\/palestine\.html/);
  assert.match(palestineHost, /position:fixed/);
  assert.match(palestineHost, /z-index:100700/);
  assert.match(drawer, /data-shb-open-palestine/);
  assert.match(drawer, /openPalestinePage\(\)/);
  assert.match(palestinePage, /class="pal-heart"/);
  assert.match(palestinePage, /class="pal-title-copy"/);
  assert.match(palestinePage, /<h1>فلسطين<\/h1>/);
  assert.match(palestinePage, /الأرضُ المباركة/);
  assert.match(palestinePage, /\.pal-title-row\{display:flex;direction:ltr/);
  assert.doesNotMatch(palestinePage, /fonts\.googleapis\.com/);
  assert.match(buildScript, /const optionalDirs = \[[^\]]*"pages"[^\]]*\]/);
});

test("Dedication confirmation animations preserve both horizontal and vertical centering", () => {
  assert.match(lateCss, /\.ded-gate\.leaving \.xsheet\{[^}]*translate\(-50%,-50%\)/);
  assert.match(lateCss, /@keyframes dgPop\{from\{[^}]*translate\(-50%,-46%\)[^}]*\}to\{[^}]*translate\(-50%,-50%\)/);
  assert.match(lateCss, /@keyframes dgSwap\{from\{[^}]*translate\(-50%,-48%\)[^}]*\}to\{[^}]*translate\(-50%,-50%\)/);
  assert.match(windowCss, /box-sizing: border-box/);
  assert.match(windowCss, /width: min\(620px,calc\(100vw - 28px\)\)/);
});

test("Native APK updater downloads inside the app and verifies the official package before install", () => {
  assert.match(nativeBridge, /APK_UPDATE_REVISION = "20261202\.1"/);
  assert.match(nativeBridge, /startApkUpdateDownload\(String rawUrl\)/);
  assert.match(nativeBridge, /getApkUpdateDownloadStatus\(\)/);
  assert.match(nativeBridge, /cancelApkUpdateDownload\(\)/);
  assert.match(nativeBridge, /installApkUpdate\(\)/);
  assert.match(nativeBridge, /isApprovedApkReleaseUrl/);
  assert.match(nativeBridge, /GET_SIGNING_CERTIFICATES/);
  assert.match(nativeBridge, /APK_UPDATE_CERT_SHA256/);
  assert.match(nativeBridge, /PackageInstaller\.SessionParams\.MODE_FULL_INSTALL/);
  assert.match(settingsLayout, /data-shb-apk-progress/);
  assert.match(settingsLayout, /data-shb-apk-cancel/);
  assert.match(settingsLayout, /startApkUpdateDownload\(url\)/);
  assert.match(settingsLayout, /installApkUpdate\(\)/);
  assert.doesNotMatch(settingsLayout, /openExternalUrl\(url\)/);
  assert.match(androidManifest, /android\.permission\.REQUEST_INSTALL_PACKAGES/);
  assert.match(androidManifest, /\.ApkInstallStatusReceiver/);
  assert.match(installReceiver, /STATUS_PENDING_USER_ACTION/);
  assert.match(installReceiver, /STATUS_SUCCESS/);
  assert.match(releaseWorkflow, /SHBACE_UPDATE_REVISION=20261202\.1/);
});
