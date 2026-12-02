import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, "..");
const native = readFileSync(resolve(root, "../android/app/src/main/java/com/shbace/medical/ShbaceNative.java"), "utf8");
const receiver = readFileSync(resolve(root, "../android/app/src/main/java/com/shbace/medical/ApkInstallStatusReceiver.java"), "utf8");
const manifest = readFileSync(resolve(root, "../android/app/src/main/AndroidManifest.xml"), "utf8");
const workflow = readFileSync(resolve(root, "../.github/workflows/android-build.yml"), "utf8");
const settings = readFileSync(resolve(root, "js/48-android-settings-layout.js"), "utf8");
const drawer = readFileSync(resolve(root, "js/06-drawer-menu.js"), "utf8");
const host = readFileSync(resolve(root, "js/57-palestine-page.js"), "utf8");
const index = readFileSync(resolve(root, "index.html"), "utf8");
const builder = readFileSync(resolve(root, "scripts/build-pwa.mjs"), "utf8");
const palestine = readFileSync(resolve(root, "pages/palestine.html"), "utf8");
const dedicationCss = readFileSync(resolve(root, "css/bundle-late.css"), "utf8");
const windowCss = readFileSync(resolve(root, "css/shbace-window-system.css"), "utf8");
const gradle = readFileSync(resolve(root, "../android/app/build.gradle"), "utf8");

test("APK updates download in-app with real native progress and do not open an external browser", () => {
  assert.match(settings, /startApkUpdateDownload\(url\)/);
  assert.match(settings, /getApkUpdateDownloadStatus\(\)/);
  assert.match(settings, /data-shb-apk-progress/);
  assert.match(settings, /formatApkBytes/);
  assert.doesNotMatch(settings, /openExternalUrl\(url\)/);
  assert.match(native, /HttpURLConnection/);
  assert.match(native, /updateApkDownloadState\("running"/);
  assert.match(native, /\.part/);
});

test("the downloaded APK is checked for package, non-downgrade version and the official signing certificate", () => {
  assert.match(native, /APK_UPDATE_PACKAGE = "com\.shbace\.medical"/);
  assert.match(native, /incomingCode < installedCode/);
  assert.match(native, /APK_UPDATE_CERT_SHA256/);
  assert.match(native, /8412e14418309829ca3d2432643672508ff5d6e9f00b727a3ce9654745a53337/);
  assert.match(native, /PackageInstaller\.SessionParams\.MODE_FULL_INSTALL/);
  assert.match(receiver, /STATUS_PENDING_USER_ACTION/);
  assert.match(receiver, /STATUS_SUCCESS/);
  assert.match(manifest, /REQUEST_INSTALL_PACKAGES/);
  assert.match(manifest, /ApkInstallStatusReceiver/);
});

test("the same visible APK version and versionCode can carry a one-time internal update revision", () => {
  assert.match(gradle, /applicationId "com\.shbace\.medical"/);
  assert.match(gradle, /versionCode 24/);
  assert.match(gradle, /versionName "1\.3\.14"/);
  assert.match(native, /APK_UPDATE_REVISION = "20261202\.1"/);
  assert.match(native, /Updater revision:/);
  assert.match(workflow, /SHBACE_UPDATE_REVISION=20261202\.1/);
  assert.match(settings, /Updater revision:/);
  assert.match(settings, /compareRevisions/);
});

test("the Palestine badge is in the drawer and opens the local in-app page", () => {
  assert.match(drawer, /data-shb-open-palestine/);
  assert.match(drawer, /shbPalSpin/);
  assert.match(drawer, /ensureDrawerPalestine\(d\)/);
  assert.match(host, /pages\/palestine\.html/);
  assert.match(host, /shbace-palestine-close/);
  assert.match(index, /js\/57-palestine-page\.js/);
  assert.match(builder, /"pages"/);
});

test("the Palestine page puts the animated heart to the left of the Arabic title and remains local", () => {
  assert.match(palestine, /class="pal-title-row"/);
  assert.match(palestine, /direction:ltr/);
  assert.match(palestine, /pal-heartwrap/);
  assert.match(palestine, /\.\.\/assets\/img\/dfebea1a8921\.png/);
  assert.match(palestine, /@keyframes palHeartBeat/);
  assert.doesNotMatch(palestine, /fonts\.googleapis\.com/);
  assert.ok(palestine.indexOf('class="pal-heartwrap"') < palestine.indexOf('class="pal-title-copy"'));
});

test("the dedication confirmation animation retains both horizontal and vertical centering", () => {
  assert.match(dedicationCss, /@keyframes dgPop\{from\{opacity:0;transform:translate\(-50%,-46%\) scale\(\.96\)\}to\{opacity:1;transform:translate\(-50%,-50%\) scale\(1\)\}\}/);
  assert.match(dedicationCss, /@keyframes dgSwap\{from\{opacity:0;transform:translate\(-50%,-48%\) scale\(\.98\)\}to\{opacity:1;transform:translate\(-50%,-50%\) scale\(1\)\}\}/);
  assert.match(dedicationCss, /ded-gate\.leaving \.xsheet\{opacity:0;transform:translate\(-50%,-50%\)/);
  assert.match(windowCss, /max-width: calc\(100vw - 28px\)/);
});
