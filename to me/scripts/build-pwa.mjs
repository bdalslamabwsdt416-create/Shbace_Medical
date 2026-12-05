import { createHash } from "node:crypto";
import { Script } from "node:vm";
import {
  cpSync,
  copyFileSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  writeFileSync,
  rmSync,
  statSync
} from "node:fs";
import { join, relative } from "node:path";
import sharp from "sharp";

const root = process.cwd();
const output = join(root, "www");
const requiredFiles = [
  "index.html",
  "robots.txt",
  "sitemap.xml",
  "llms.txt",
  "seo.css",
  "googlebc0a51c2e1cc7e2e.html",
  "about/index.html",
  "medical-question-banks/index.html",
  "clinical-skills/index.html",
  "palestine-source/shbace-palestine-page-v4.html",
  "admin/usage.html",
  "server/analytics/pwa-event.js",
  "server/analytics/android-event.js",
  "server/analytics/cleanup.js",
  "server/analytics/admin-login.js",
  "server/analytics/admin-logout.js",
  "server/analytics/admin-summary.js",
  "lib/usage-analytics.js",
  "scripts/usage-analytics-schema.sql",
  "manifest.webmanifest",
  "sw.js",
  "css/bundle-core.css",
  "css/bundle-late.css",
  "data/qbData.json",
  "data/nelson/nelson-textbook-bank-01.js",
  "data/nelson/nelson-textbook-bank-02.js",
  "data/nelson/nelson-textbook-bank-03.js",
  "data/nelson/nelson-textbook-bank-04.js",
  "data/nelson/nelson-textbook-bank-05.js",
  "data/nelson/nelson-textbook-bank-06.js",
  "data/nelson/nelson-textbook-bank-07.js",
  "data/all-once/all-once-bank-01.js",
  "data/all-once/all-once-bank-02.js",
  "data/all-once/all-once-bank-03.js",
  "data/all-once/all-once-bank-04.js",
  "data/all-once/all-once-bank-05.js",
  "data/all-once/all-once-bank-06.js",
  "data/all-once/all-once-bank-07.js",
  "data/all-once/all-once-bank-08.js",
  "data/all-once/all-once-bank-09.js",
  "data/all-once/all-once-bank-10.js",
  "data/clinical-case/clinical-case-bank-01.js",
  "data/clinicalCaseBank.json",
  "data/ai-generated/01-cns.json",
  "data/ai-generated/02-comprehensive-pediatrics.json",
  "data/ai-generated/03-cvs.json",
  "data/ai-generated/04-developmental-assessment-and-milestones.json",
  "data/ai-generated/05-endocrine.json",
  "data/ai-generated/06-git.json",
  "data/ai-generated/07-growth-and-nutrition.json",
  "data/ai-generated/08-hematology.json",
  "data/ai-generated/09-infectious.json",
  "data/ai-generated/10-neonatology.json",
  "data/ai-generated/11-nephrology.json",
  "data/ai-generated/12-pediatric-dermatology-allergy-hepatology-tumors-child-abuse.json",
  "data/ai-generated/13-pediatric-genetics.json",
  "data/ai-generated/14-pediatric-vaccination.json",
  "data/ai-generated/15-respiratory.json",
  "data/ai-generated/16-rheumatology-metabolic-poisoning-immunology.json",
  "data/external-banks/haitham-nabil.json",
  "data/external-banks/aster-qbank.json",
  "data/audit/external-qbank-import-audit.json",
  "data/egyptian-book/egyptian-book-bank-01.js",
  "data/egyptian-book/egyptian-book-bank-02.js",
  "data/egyptian-book/egyptian-book-bank-03.js",
  "data/egyptian-book/egyptian-book-bank-04.js",
  "data/egyptian-book/egyptian-book-bank-05.js",
  "data/egyptian-book/egyptian-book-bank-06.js",
  "data/egyptian-book/egyptian-book-bank-07.js",
  "data/egyptian-book/egyptian-book-bank-08.js",
  "data/egyptian-book/egyptian-book-bank-09.js",
  "data/egyptian-book/egyptian-book-bank-10.js",
  "data/egyptian-book/egyptian-book-bank-11.js",
  "data/egyptian-book/egyptian-book-bank-12.js",
  "data/egyptian-book/egyptian-book-bank-13.js",
  "data/egyptian-book/egyptian-book-bank-14.js",
  "data/egyptian-book/egyptian-book-bank-15.js",
  "data/egyptian-book/egyptian-book-bank-16.js",
  "data/qbData_reviewed_patch.json",
  "data/qbData_review_log.json",
  "data/audit/Question_Review_Log_1718.csv",
  "data/audit/Question_Review_Log_636.csv",
  "data/audit/Reviewed_Copy_Status.json",
  "data/audit/Question_Explanation_Audit_1718.json",
  "js/29-reviewed-bank-controls.js",
  "pwa-version.json",
  "js/29-offline-setup.js",
  "js/33-unified-voice.js",
  "js/34-study-countdown.js",
  "js/35-pediatrics-collections.js",
  "js/36-exam-planner-settings-smartreview.js",
  "js/37-study-hub-linkage.js",
  "js/38-all-once-pediatrics.js",
  "js/39-clinical-case-pediatrics.js",
  "js/40-egyptian-book-pediatrics.js",
  "js/41-collections-integration.js",
  "js/43-ai-bank-engine-adapter.js",
  "js/54-usage-analytics.js",
  "js/55-android-auscultation-library.js",
  "js/56-android-ecg-library.js",
  "js/57-palestine-page.js",
  "js/58-chrome-library-packs.js",
  "js/ecg/web-assets.js",
  "js/auscultation/heart/web-assets.js",
  "js/auscultation/lung/web-assets.js"
];
const requiredDirs = ["css", "js", "data", "admin", "about", "medical-question-banks", "clinical-skills"];
const imageDirs = ["img", "img1", "img2"];
const optionalDirs = ["fonts", "audio", "media", "videos", "documents", "palestine-source"];

function fail(message) {
  console.error(`PWA BUILD ERROR: ${message}`);
  process.exit(1);
}

for (const file of requiredFiles) {
  const fullPath = join(root, file);
  if (!existsSync(fullPath) || !statSync(fullPath).isFile() || statSync(fullPath).size === 0) {
    fail(`Required source file is missing or empty: ${file}`);
  }
}
for (const dir of requiredDirs) {
  if (!existsSync(join(root, dir)) || !statSync(join(root, dir)).isDirectory()) {
    fail(`Required source directory is missing: ${dir}`);
  }
}

const manifest = JSON.parse(readFileSync(join(root, "manifest.webmanifest"), "utf8"));
if (!manifest.start_url || !manifest.scope || !Array.isArray(manifest.icons) || !manifest.icons.length) {
  fail("manifest.webmanifest is missing start_url, scope, or icons");
}
const baseBank = JSON.parse(readFileSync(join(root, "data/qbData.json"), "utf8"));
const explanationAudit = JSON.parse(readFileSync(join(root, "data/audit/Question_Explanation_Audit_1718.json"), "utf8"));
const reviewedPatch = JSON.parse(readFileSync(join(root, "data/qbData_reviewed_patch.json"), "utf8"));
const reviewLog = JSON.parse(readFileSync(join(root, "data/qbData_review_log.json"), "utf8"));
const reviewStatus = JSON.parse(readFileSync(join(root, "data/audit/Reviewed_Copy_Status.json"), "utf8"));
const externalHaitham = JSON.parse(readFileSync(join(root, "data/external-banks/haitham-nabil.json"), "utf8"));
const externalAster = JSON.parse(readFileSync(join(root, "data/external-banks/aster-qbank.json"), "utf8"));
const externalImportAudit = JSON.parse(readFileSync(join(root, "data/audit/external-qbank-import-audit.json"), "utf8"));
for (const [key, bank] of [["haitham", externalHaitham], ["aster", externalAster]]) {
  const questions = (bank.systems || []).flatMap(system => (system.topics || []).flatMap(topic => topic.questions || []));
  const ids = new Set(questions.map(question => question.id));
  if (bank.schema !== "shbace-external-qbank-v1" || bank.key !== key ||
      questions.length !== bank.totalQuestions || ids.size !== questions.length ||
      questions.some(question => !String(question.stem || "").trim() ||
        !Array.isArray(question.options) || question.options.length < 4 ||
        !question.options.some(option => option.label === question.correctAnswer && String(option.text || "").trim()))) {
    fail("External question bank validation failed: " + key);
  }
}
if (externalImportAudit.schema !== "shbace-external-qbank-import-audit-v1" ||
    externalImportAudit.banks.haitham.imported !== externalHaitham.totalQuestions ||
    externalImportAudit.banks.aster.imported !== externalAster.totalQuestions ||
    externalImportAudit.totalImported !== externalHaitham.totalQuestions + externalAster.totalQuestions) {
  fail("External question bank import audit does not match the imported data.");
}

if (!Array.isArray(baseBank.questions) || baseBank.questions.length !== 1718) {
  fail("Original question bank must remain the 1,718-question base");
}
const explanationMissing = baseBank.questions.filter(q => !String(q && q.e || "").trim()).length;
const shortExplanationQuestions = baseBank.questions.filter(q => String(q && q.e || "").trim().length < 20).map(q => q.id);
const auditedExplanationIds = Array.isArray(explanationAudit.manualReviewQueue)
  ? explanationAudit.manualReviewQueue.map(q => q && q.id) : [];
if (explanationAudit.schema !== "shbace-question-explanation-audit-v1" ||
    explanationAudit.questionCount !== baseBank.questions.length ||
    !explanationAudit.result ||
    explanationAudit.result.missingExplanation !== explanationMissing ||
    explanationAudit.result.explanationsUnder20Characters !== shortExplanationQuestions.length ||
    auditedExplanationIds.length !== shortExplanationQuestions.length ||
    new Set(auditedExplanationIds).size !== shortExplanationQuestions.length ||
    shortExplanationQuestions.some(id => !auditedExplanationIds.includes(id))) {
  fail("Question explanation audit does not match the 1,718-question base");
}
if (reviewedPatch.schema !== "shbace-question-bank-patch-v1" ||
    reviewedPatch.baseFile !== "qbData.json" ||
    reviewedPatch.baseQuestionCount !== baseBank.questions.length ||
    reviewedPatch.changedCount !== 45 ||
    reviewedPatch.addedCount !== 0 ||
    !Array.isArray(reviewedPatch.questions) ||
    reviewedPatch.questions.length !== 45) {
  fail("Reviewed patch metadata/count is invalid; expected 45 corrections over the unchanged 1,718-question base");
}
if (reviewStatus.totalQuestions !== 1718 ||
    reviewStatus.questionRecordsModified !== 47 ||
    reviewStatus.questionContentEdits !== 45 ||
    reviewStatus.reviewNotesAddedWithoutChangingExamKey !== 2 ||
    reviewStatus.needsReviewTotal !== 110 ||
    reviewStatus.originalFileModified !== false) {
  fail("Review status mismatch: expected 47 audit records = 45 content edits + 2 review-only notes");
}
function parseCsvRows(source) {
  const rows = []; let row = [], value = "", quoted = false;
  for (let i = 0; i < source.length; i++) {
    const ch = source[i];
    if (quoted) {
      if (ch === '"' && source[i + 1] === '"') { value += '"'; i++; }
      else if (ch === '"') quoted = false;
      else value += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ',') { row.push(value); value = ""; }
    else if (ch === '\n') { row.push(value.replace(/\r$/, "")); rows.push(row); row = []; value = ""; }
    else value += ch;
  }
  if (value.length || row.length) { row.push(value.replace(/\r$/, "")); rows.push(row); }
  const headers = rows.shift() || [];
  return rows.map(cells => Object.fromEntries(headers.map((h, i) => [h, cells[i] || ""])));
}
const auditRows = parseCsvRows(readFileSync(join(root, "data/audit/Question_Review_Log_1718.csv"), "utf8"));
const changedIds = new Set(auditRows.filter(row => row.Status === "changed").map(row => row["Question ID"]));
const needsReviewIds = new Set(auditRows.filter(row => row.Status === "needs_review").map(row => row["Question ID"]));
const patchIds = reviewedPatch.questions.map(q => q && q.id);
if (auditRows.length !== 1718 || changedIds.size !== 45 ||
    patchIds.some(id => !id) || new Set(patchIds).size !== 45 ||
    patchIds.some(id => !changedIds.has(id)) ||
    [...changedIds].some(id => !patchIds.includes(id)) ||
    patchIds.some(id => needsReviewIds.has(id))) {
  fail("Patch IDs must exactly match the 45 changed audit rows; Needs Review items must stay outside the patch");
}
if (reviewLog && Array.isArray(reviewLog.entries)) {
  const logChanged = reviewLog.entries.filter(entry => entry && entry.status === "changed").length;
  const logNeedsReview = reviewLog.entries.filter(entry => entry && entry.status === "needs_review").length;
  if (logChanged !== 45 || logNeedsReview !== 110) fail("Question review JSON counts do not match the master audit");
}
const pwaVersion = JSON.parse(readFileSync(join(root, "pwa-version.json"), "utf8"));
if (pwaVersion.platform !== "Unified Chrome PWA" ||
    !/^\d+\.\d+\.\d+-to-me\.\d+$/.test(String(pwaVersion.version || ""))) {
  fail("pwa-version.json must declare a valid Unified Chrome PWA release version");
}
const packageMeta = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
/* Stable package cache: the PWA release version must NOT be part of this name. */
const expectedCacheName = "shbace-chrome-offline-v1.3.10.37";
const swSource = readFileSync(join(root, "sw.js"), "utf8");
const offlineSetupSource = readFileSync(join(root, "js/29-offline-setup.js"), "utf8");
if (packageMeta.version !== pwaVersion.version) fail("package.json and pwa-version.json must declare the same release");
const indexSourceForLibraryOrder = readFileSync(join(root, "index.html"), "utf8");
const libraryManagerPath = indexSourceForLibraryOrder.indexOf("js/58-chrome-library-packs.js");
const auscultationPath = indexSourceForLibraryOrder.indexOf("js/55-android-auscultation-library.js");
const ecgLibraryPath = indexSourceForLibraryOrder.indexOf("js/56-android-ecg-library.js");
if (libraryManagerPath < 0 || auscultationPath < 0 || ecgLibraryPath < 0 ||
    libraryManagerPath > auscultationPath || libraryManagerPath > ecgLibraryPath) {
  fail("Chrome's offline library package manager must load before the ECG and auscultation libraries.");
}
if (!swSource.includes(expectedCacheName) || !offlineSetupSource.includes(expectedCacheName)) {
  fail("Service Worker and offline installer must retain the stable package cache namespace " + expectedCacheName + " across releases; rotating it forces a full offline download.");
}

rmSync(output, { recursive: true, force: true });
mkdirSync(output, { recursive: true });

for (const file of ["index.html", "manifest.webmanifest", "sw.js", "pwa-version.json", "robots.txt", "sitemap.xml", "llms.txt", "seo.css", "googlebc0a51c2e1cc7e2e.html"]) {
  copyFileSync(join(root, file), join(output, file));
}
for (const dir of requiredDirs) {
  cpSync(join(root, dir), join(output, dir), { recursive: true });
}

for (const dir of optionalDirs) {
  const source = join(root, dir);
  if (existsSync(source) && statSync(source).isDirectory()) {
    cpSync(source, join(output, dir), { recursive: true });
  }
}

const assetsSource = join(root, "assets");
if (!existsSync(assetsSource) || !statSync(assetsSource).isDirectory()) {
  fail("The source assets directory is missing");
}
cpSync(assetsSource, join(output, "assets"), { recursive: true });
const imageOutput = join(output, "assets", "img");
if (!existsSync(imageOutput) || !statSync(imageOutput).isDirectory()) {
  fail("The source assets/img directory is missing");
}
const existing512Icon = join(root, "branding", "play-store-icon-512.png");
if (!existsSync(existing512Icon) || !statSync(existing512Icon).isFile()) {
  fail("The existing 512px SHBACE brand icon is missing");
}
copyFileSync(existing512Icon, join(imageOutput, "shbace-pwa-512.png"));
const copiedImages = new Set(
  readdirSync(imageOutput).filter(name => statSync(join(imageOutput, name)).isFile() &&
    /\.(?:png|jpe?g|webp|gif|svg)$/i.test(name))
);
for (const dir of imageDirs) {
  const sourceDir = join(root, dir);
  if (!existsSync(sourceDir) || !statSync(sourceDir).isDirectory()) continue;
  for (const name of readdirSync(sourceDir)) {
    const source = join(sourceDir, name);
    if (!statSync(source).isFile()) continue;
    if (copiedImages.has(name)) fail(`Duplicate image filename across image folders: ${name}`);
    copiedImages.add(name);
    copyFileSync(source, join(imageOutput, name));
  }
}
if (!copiedImages.has("fc0bef7cd7ca.png")) {
  fail("The app icon assets/img/fc0bef7cd7ca.png was not staged");
}

for (const icon of manifest.icons) {
  const iconPath = join(output, String(icon.src).replace(/^\.\//, ""));
  if (!existsSync(iconPath)) fail(`Manifest icon does not exist in the PWA output: ${icon.src}`);
}

const htmlPath = join(output, "index.html");
let html = readFileSync(htmlPath, "utf8");

/* Embed the two main-branch Pediatrics images as compact, self-contained WebP data.
   The source PNGs stay outside the app bundle; only their 256px derivatives enter HTML. */
async function toInlineWebp(sourcePath, mode) {
  if (!existsSync(sourcePath) || !statSync(sourcePath).isFile()) {
    console.warn("Pediatrics image not found; initials fallback will be used: " + relative(join(root, ".."), sourcePath));
    return "";
  }
  try {
    let pipeline = sharp(sourcePath).rotate();
    if (mode === "cover") {
      pipeline = pipeline.resize(256, 256, { fit: "cover", position: "attention", withoutEnlargement: true });
    } else {
      pipeline = pipeline.resize(256, 256, {
        fit: "contain", withoutEnlargement: true,
        background: { r: 5, g: 16, b: 35, alpha: 0 }
      });
    }
    const buffer = await pipeline.webp({ quality: 82, effort: 5, alphaQuality: 85 }).toBuffer();
    const fileName = sourcePath.slice(Math.max(sourcePath.lastIndexOf("/"), sourcePath.lastIndexOf("\\")) + 1);
    console.log("Pediatrics image embedded: " + fileName +
      " → 256px WebP (" + buffer.byteLength + " bytes)");
    return "data:image/webp;base64," + buffer.toString("base64");
  } catch (error) {
    console.warn("Pediatrics image conversion failed; initials fallback will be used: " +
      sourcePath + " — " + (error && error.message || error));
    return "";
  }
}
/* These paths are inside the PWA root so Vercel can resolve them reliably. The PNG
   files reuse the exact original Git blobs from main; only the 256px WebP data URIs
   are embedded in index.html at build time. */
const [ajPortraitData, facultyLogoData] = await Promise.all([
  toInlineWebp(join(root, "scripts/source-assets/pediatrics-dr-aljoaki-source.png"), "cover"),
  toInlineWebp(join(root, "scripts/source-assets/faculty-of-medicine-tripoli-source.png"), "contain")
]);
const ajSlot = 'window.__SHBACE_AJ_PORTRAIT_DATA__="__SHBACE_AJ_PORTRAIT_DATA__";';
const facultySlot = 'window.__SHBACE_FACULTY_LOGO_DATA__="__SHBACE_FACULTY_LOGO_DATA__";';
const analyticsApiSlot = 'window.SHBACE_ANALYTICS_API_BASE_URL="__SHBACE_ANALYTICS_API_BASE_URL__";';
if (!html.includes(ajSlot) || !html.includes(facultySlot) || !html.includes(analyticsApiSlot)) {
  fail("Pediatrics image or analytics API configuration slots are missing from index.html");
}
html = html.replace(ajSlot, "window.__SHBACE_AJ_PORTRAIT_DATA__=" + JSON.stringify(ajPortraitData) + ";");
html = html.replace(facultySlot, "window.__SHBACE_FACULTY_LOGO_DATA__=" + JSON.stringify(facultyLogoData) + ";");
const configuredAnalyticsOrigin = String(process.env.SHBACE_ANALYTICS_API_BASE_URL || "").trim();
let analyticsOrigin = "";
if (configuredAnalyticsOrigin) {
  const parsedAnalyticsOrigin = new URL(configuredAnalyticsOrigin);
  if (parsedAnalyticsOrigin.protocol !== "https:" || parsedAnalyticsOrigin.username || parsedAnalyticsOrigin.password ||
      parsedAnalyticsOrigin.pathname !== "/" || parsedAnalyticsOrigin.search || parsedAnalyticsOrigin.hash) {
    fail("SHBACE_ANALYTICS_API_BASE_URL must be an HTTPS origin without credentials, path, query or fragment");
  }
  analyticsOrigin = parsedAnalyticsOrigin.origin;
}
html = html.replace(analyticsApiSlot, "window.SHBACE_ANALYTICS_API_BASE_URL=" + JSON.stringify(analyticsOrigin) + ";");
writeFileSync(htmlPath, html);
if (!html.includes("js/35-pediatrics-collections.js") ||
    !html.includes("js/36-exam-planner-settings-smartreview.js") ||
    !html.includes("css/bundle-late.css") ||
    !html.includes("js/37-study-hub-linkage.js") ||
    !html.includes("js/38-all-once-pediatrics.js") || !html.includes("js/39-clinical-case-pediatrics.js") || !html.includes("js/40-egyptian-book-pediatrics.js")) {
  fail("Pediatrics, Exam Planner/Smart Review or layout refinement assets are not referenced by index.html");
}
const consolidatedLateCss = readFileSync(join(root, "css/bundle-late.css"), "utf8");
if (!consolidatedLateCss.includes(".cc-page") || !consolidatedLateCss.includes(".ai08-page") ||
    !consolidatedLateCss.includes(".cc-case-group")) {
  fail("The consolidated late stylesheet is missing the Clinical Cases / AI Generated shared bank presentation.");
}
if (!html.includes("navigator.serviceWorker.register('./sw.js'") || !html.includes("js/29-offline-setup.js") || !html.includes("js/29-reviewed-bank-controls.js") || !html.includes("qbData_reviewed_patch.json") || !html.includes("js/54-usage-analytics.js")) {
  fail("index.html does not register ./sw.js");
}

function listOutputFiles(dir) {
  const found = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) found.push(...listOutputFiles(full));
    else if (entry.isFile()) found.push(full);
  }
  return found;
}

const scanFiles = listOutputFiles(output).filter(file => /\.(?:html|css|js|json|webmanifest)$/i.test(file));

/* The complete original Palestine page is a required, self-contained in-app asset.
   Its source is copied unchanged and its inline JavaScript is syntax-checked here. */
const palestineHtmlPath = join(output, "palestine-source/shbace-palestine-page-v4.html");
if (!existsSync(palestineHtmlPath) || !statSync(palestineHtmlPath).isFile()) {
  fail("The complete original Palestine page is missing from the PWA output.");
}
const palestineHtml = readFileSync(palestineHtmlPath, "utf8");
for (const id of ["palOpen", "palPage", "flagCv", "map", "roots", "cities", "palBack", "sheetBg", "sheet"]) {
  if (!palestineHtml.includes('id="' + id + '"') && !palestineHtml.includes("id='" + id + "'")) {
    fail("The original Palestine page is missing required element #" + id);
  }
}
const palestineInlineScripts = [...palestineHtml.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)]
  .filter(match => !/\bsrc\s*=/i.test(match[1]) && match[2].trim());
if (!palestineInlineScripts.length) fail("The original Palestine page has no inline application script.");
for (let i = 0; i < palestineInlineScripts.length; i++) {
  try {
    new Script(palestineInlineScripts[i][2], { filename: "palestine-source:inline-script-" + (i + 1) + ".js" });
  } catch (error) {
    fail("Original Palestine page JavaScript syntax check failed: " + error.message);
  }
}
const missingAssets = new Set();
const referencedAssets = new Set();
for (const file of scanFiles) {
  const content = readFileSync(file, "utf8");
  for (const match of content.matchAll(/\/?assets\/img\/([^"'()\s?#]+)/g)) {
    const name = match[1];
    referencedAssets.add(name);
    if (!existsSync(join(imageOutput, name))) missingAssets.add(name);
  }
}
if (missingAssets.size) {
  fail(`Missing referenced image assets: ${[...missingAssets].join(", ")}`);
}

const scriptRefs = [...html.matchAll(/(?:data-src|src)=["']([^"']+\.js)["']/g)].map(m => m[1]);
for (const script of scriptRefs) {
  if (!existsSync(join(output, script))) fail(`Deferred application script is missing: ${script}`);
  try {
    new Script(readFileSync(join(output, script), "utf8"), { filename: script });
  } catch (error) {
    fail(`JavaScript syntax check failed in ${script}: ${error.message}`);
  }
}
if (!existsSync(join(output, "data/qbData.json"))) fail("Question bank JSON was not copied");

const inventoryFiles = listOutputFiles(output)
  .map(full => ({
    path: relative(output, full).replace(/\\/g, "/"),
    full
  }))
  .filter(file => file.path !== "offline-assets-manifest.json")
  .sort((a, b) => a.path.localeCompare(b.path));

const offlineFiles = inventoryFiles.map(file => {
  const bytes = readFileSync(file.full);
  const path = file.path;
  const group = path.startsWith("assets/img/") ? "images" :
    path.startsWith("data/") ? "data" :
    (path.startsWith("css/") || path.startsWith("js/") ||
     path === "index.html" || path === "manifest.webmanifest" || path === "sw.js") ? "app" : "other";
  return {
    path,
    bytes: bytes.byteLength,
    sha256: createHash("sha256").update(bytes).digest("hex"),
    group
  };
});
const offlineVersion = createHash("sha256")
  .update(offlineFiles.map(file => file.path + ":" + file.sha256).join("\n"))
  .digest("hex");
const offlineManifest = {
  schema: 1,
  version: offlineVersion,
  generatedAt: new Date().toISOString(),
  fileCount: offlineFiles.length,
  totalBytes: offlineFiles.reduce((sum, file) => sum + file.bytes, 0),
  files: offlineFiles
};
writeFileSync(join(output, "offline-assets-manifest.json"), JSON.stringify(offlineManifest, null, 2));
const writtenManifest = JSON.parse(readFileSync(join(output, "offline-assets-manifest.json"), "utf8"));
if (writtenManifest.files.length !== offlineFiles.length ||
    writtenManifest.totalBytes !== offlineManifest.totalBytes ||
    writtenManifest.version !== offlineVersion) {
  fail("Generated offline asset manifest did not pass its self-check");
}

const externalPatterns = [
  /<(?:script|link|img|audio|video|source)\b[^>]*(?:src|href)\s*=\s*["']https?:\/\//gi,
  /@import\s+(?:url\(\s*)?["']?https?:\/\//gi,
  /url\(\s*["']?https?:\/\//gi,
  /\bfetch\s*\(\s*["']https?:\/\//gi,
  /\b(?:new\s+)?(?:Worker|SharedWorker)\s*\(\s*["']https?:\/\//gi,
  /\bimportScripts\s*\(\s*["']https?:\/\//gi
];
const externalReferences = [];
for (const file of scanFiles) {
  const source = readFileSync(file, "utf8");
  for (const pattern of externalPatterns) {
    pattern.lastIndex = 0;
    for (const match of source.matchAll(pattern)) {
      externalReferences.push(relative(output, file) + ": " + match[0].slice(0, 180));
      if (externalReferences.length >= 100) break;
    }
    if (externalReferences.length >= 100) break;
  }
  if (externalReferences.length >= 100) break;
}

const imageBytes = [...copiedImages].reduce((total, name) => total + statSync(join(imageOutput, name)).size, 0);
console.log("PWA build successful");
console.log("PWA release: " + pwaVersion.displayVersion + " (" + pwaVersion.version + ")");
console.log(`Output: ${relative(root, output)}`);
console.log(`Images copied: ${copiedImages.size} (${(imageBytes / 1024 / 1024).toFixed(2)} MiB)`);
console.log(`Image references verified: ${referencedAssets.size}`);
console.log(`Deferred scripts verified and syntax-checked: ${scriptRefs.length}`);
console.log(`Question bank: ${(statSync(join(output, "data/qbData.json")).size / 1024 / 1024).toFixed(2)} MiB`);
console.log("Offline inventory: " + offlineManifest.fileCount + " files (" + (offlineManifest.totalBytes / 1024 / 1024).toFixed(2) + " MiB)");
console.log("Offline manifest version: " + offlineVersion.slice(0, 16));
console.log("External runtime references for manual review: " + externalReferences.length);
externalReferences.slice(0, 20).forEach(item => console.log("  REVIEW: " + item));