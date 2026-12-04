import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const base = "https://shbace-medical-chrome.vercel.app";
const index = read("../index.html");
const sw = read("../sw.js");
const build = read("../scripts/build-pwa.mjs");
const vercel = JSON.parse(read("../vercel.json"));
const pkg = JSON.parse(read("../package.json"));
const pwa = JSON.parse(read("../pwa-version.json"));
const robots = read("../robots.txt");
const sitemap = read("../sitemap.xml");
const llms = read("../llms.txt");
const pages = [
  { path: "../about/index.html", url: base + "/about/" },
  { path: "../medical-question-banks/index.html", url: base + "/medical-question-banks/" },
  { path: "../clinical-skills/index.html", url: base + "/clinical-skills/" }
].map((item) => ({ ...item, html: read(item.path) }));

test("app shell has canonical, indexable metadata, social cards and valid software schema", () => {
  assert.match(index, /<title>SHBACE Medical \| Medical Question Banks/);
  assert.match(index, /<meta name="description" content="SHBACE Medical is an interactive medical learning platform/);
  assert.ok(index.includes('<link rel="canonical" href="' + base + '/">'));
  assert.match(index, /<meta name="robots" content="index,follow/);
  assert.match(index, /property="og:image"/);
  assert.match(index, /name="twitter:card"/);
  const block = index.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
  assert.ok(block, "root SoftwareApplication JSON-LD exists");
  const schema = JSON.parse(block[1]);
  assert.ok(schema["@graph"].some((entry) => entry["@type"] === "SoftwareApplication"));
  assert.ok(schema["@graph"].some((entry) => entry["@type"] === "WebSite"));
});

test("each public SEO page has one H1, a unique title, canonical, metadata and crawlable navigation", () => {
  const titles = new Set();
  for (const page of pages) {
    const title = page.html.match(/<title>([^<]+)<\/title>/)?.[1];
    assert.ok(title && title.length > 15 && title.length < 70);
    assert.ok(!titles.has(title), "page titles must be unique");
    titles.add(title);
    assert.equal((page.html.match(/<h1\b/g) || []).length, 1);
    assert.match(page.html, /<meta name="description"/);
    assert.match(page.html, /<meta name="robots" content="index,follow/);
    assert.ok(page.html.includes('<link rel="canonical" href="' + page.url + '">'));
    assert.match(page.html, /property="og:image"/);
    assert.match(page.html, /<script type="application\/ld\+json">/);
    assert.match(page.html, /<a class="nav-cta" href="\/">Open the app<\/a>/);
    assert.match(page.html, /href="\/medical-question-banks\/"/);
    assert.match(page.html, /href="\/clinical-skills\/"/);
    assert.match(page.html, /href="\/about\/"/);
  }
});

test("robots.txt and XML sitemap expose only the selected canonical public URLs", () => {
  assert.match(robots, /Allow: \/\s/);
  assert.match(robots, /Disallow: \/api\//);
  assert.ok(robots.includes("Sitemap: " + base + "/sitemap.xml"));
  const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
  assert.deepEqual(urls, [base + "/", base + "/about/", base + "/medical-question-banks/", base + "/clinical-skills/"]);
  assert.match(sitemap, /<urlset xmlns="http:\/\/www\.sitemaps\.org\/schemas\/sitemap\/0\.9">/);
});

test("llms.txt describes the real product scope and links only to public pages", () => {
  assert.match(llms, /# SHBACE Medical/);
  assert.ok(llms.includes(base + "/about/"));
  assert.ok(llms.includes(base + "/medical-question-banks/"));
  assert.ok(llms.includes(base + "/clinical-skills/"));
  assert.match(llms, /not a diagnostic device/);
});

test("the service worker bypasses only the public SEO navigations and retains the app cache identity", () => {
  assert.match(sw, /const CACHE_NAME = 'shbace-chrome-offline-v1\.3\.10\.37'/);
  assert.match(sw, /const SEO_NAVIGATION_PATHS = new Set/);
  for (const path of ["about", "medical-question-banks", "clinical-skills"]) {
    assert.ok(sw.includes("'" + path + "'"));
    assert.ok(sw.includes("'" + path + "/'"));
  }
  assert.match(sw, /request\.mode === 'navigate' && SEO_NAVIGATION_PATHS\.has\(url\.pathname\)/);
  assert.match(sw, /cache\.match\(INDEX_URL\)/);
});

test("PWA build copies SEO pages and root crawler files into the deployable output", () => {
  for (const path of ['"robots.txt"', '"sitemap.xml"', '"llms.txt"', '"seo.css"', '"about/index.html"', '"medical-question-banks/index.html"', '"clinical-skills/index.html"']) {
    assert.ok(build.includes(path), "build must require " + path);
  }
  assert.match(build, /"about", "medical-question-banks", "clinical-skills"/);
  assert.match(build, /"robots\.txt", "sitemap\.xml", "llms\.txt", "seo\.css"/);
  assert.equal(pkg.version, pwa.version);
  assert.equal(pwa.version, "1.3.10-to-me.56");
});

test("Vercel marks the analytics admin route noindex and revalidates crawler files", () => {
  const admin = vercel.headers.find((entry) => entry.source === "/admin/(.*)");
  assert.ok(admin);
  assert.ok(admin.headers.some((header) => header.key === "X-Robots-Tag" && header.value.includes("noindex")));
  const crawler = vercel.headers.find((entry) => entry.source.includes("robots"));
  assert.ok(crawler);
  assert.ok(crawler.headers.some((header) => header.key === "Cache-Control" && header.value.includes("must-revalidate")));
  assert.equal(vercel.redirects.length, 3);
});
