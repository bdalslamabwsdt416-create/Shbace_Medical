import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
const root=resolve(dirname(fileURLToPath(import.meta.url)),"..");
const read=path=>readFileSync(resolve(root,path),"utf8");
const motion=read("js/17-motion-v2.js");
const scroll=read("js/22-shb-scroll-keep-v17.js");
const hub=read("js/37-study-hub-linkage.js");
const core=read("js/09-app-features-v6.js");
const ai=read("js/43-ai-bank-engine-adapter.js");
const reliability=read("js/59-uiux-reliability.js");
const drawer=read("js/06-drawer-menu.js");
const css=read("css/bundle-late.css");
const html=read("index.html");
const ausc=read("js/auscultation/shbace-integrated.css");
const ecg=read("js/ecg/shbace-ecg-theme.css");
test("outgoing route content is never cloned for a transition",()=>{
 assert.doesNotMatch(motion,/cloneNode\s*\(/);
 assert.doesNotMatch(motion,/pg-ghost|ghostTimer|scrolls\s*=/);
 assert.match(motion,/prefers-reduced-motion/);
 assert.doesNotMatch(css,/pg-ghost|pgOutL|pgOutR/)
});
test("the route-aware scroll restorer is the sole route scroll owner",()=>{
 assert.match(scroll,/positions\s*=\s*new Map/);
 assert.doesNotMatch(motion,/scrolls\s*\[/);
 assert.match(hub,/requestAnimationFrame\(function\(\)\{requestAnimationFrame/);
 assert.doesNotMatch(hub,/setTimeout\(function\(\)\{c\.scrollIntoView/)
});
test("Search topic counts/progress/open actions are scoped to bank and specialty",()=>{
 assert.match(core,/gTopicQuestions\(sid,id\)\{return QB\.filter\(q=>q&&q\.spec===sid&&q\.topic===id&&bankOk\(q,gBank\)\)\}/);
 assert.match(core,/gApplySearchBank\(\)\{ACTIVE_QBANK=bankValid\(gBank\)/);
 assert.match(core,/onclick="gOpenTopic\('\$\{sid\}',\$\{id\}\)"/);
 assert.match(core,/onclick="gOpenQuestion\('\$\{q\.id\}'\)"/)
});
test("timed Quiz pauses on route exit and resumes only the remaining time",()=>{
 assert.match(core,/window\.__shbaceQuizRouteChanged=function\(from,to\)/);
 assert.match(core,/A\.remainingMs=Math\.max\(0,A\.deadline-Date\.now\(\)\);A\.deadline=0;A\.paused=true;qzSave\(\)/);
 assert.match(core,/A\.deadline=Date\.now\(\)\+remaining;A\.paused=false;delete A\.remainingMs;qzSave\(\)/);
 assert.match(reliability,/window\.renderAppDemo=function\(\)/)
});
test("AI bank completion refreshes Quiz setup without redrawing active routes",()=>{
 assert.match(ai,/appPage==='quiz'&&typeof window\.__shbRefreshQuizAvailability==='function'/);
 assert.doesNotMatch(ai,/if\(appPage==='quiz'\|\|appPage==='quizrun'\|\|appPage==='quizresult'\|\|appPage==='quizhistory'\|\|appPage==='review'\)renderAppDemo\(\)/);
 assert.match(core,/window\.__shbRefreshQuizAvailability=function\(\)/)
});
test("dialogs and drawer implement semantics, focus, Escape and context-aware Back",()=>{
 assert.match(reliability,/setAttribute\('aria-modal','true'\)/);
 assert.match(reliability,/setAttribute\('aria-labelledby'/);
 assert.match(reliability,/function trapTab/);
 assert.match(reliability,/event\.key==='Escape'/);
 assert.match(reliability,/window\.__SHBACE_HISTORY_BACK__/);
 assert.match(reliability,/setAttribute\('aria-label','Navigation menu'\)/);
 assert.match(css,/:focus-visible/);
 assert.match(css,/#drawer \.di[^}]*min-height:48px/)
});
test("Android FCM setup is restricted to native Android",()=>{
 assert.match(core,/function u10IsNativeAndroid\(\)/);
 assert.match(core,/const pushCard=u10IsNativeAndroid\(\)\?/)
});
test("the reliability layer loads after the existing page/platform adapters",()=>{
 assert.match(html,/id="uiux-reliability-v1" data-src="js\/59-uiux-reliability\.js\?v=20261203-1"/);
 assert.ok(html.indexOf('id="uiux-reliability-v1"')>html.indexOf('id="palestine-page-v1"'))
});

test("subject topic cards are keyboard-operable and Search progress sorts both topics in the active scope",()=>{
 assert.match(core,/role="button" tabindex="0" aria-label="Open \$\{esc\(n\)\} topic"/);
 assert.match(core,/event\.preventDefault\(\);this\.click\(\)/);
 assert.match(core,/q=>q\.spec===sid&&q\.topic===a\[0\]&&bankOk\(q,gBank\)/);
 assert.match(core,/q=>q\.spec===sid&&q\.topic===b\[0\]&&bankOk\(q,gBank\)/);
});
test("AI bank system and topic cards respond to Enter and Space",()=>{
 assert.match(reliability,/\.ped-system-card\[role="button"\],\.ped-bank-topics \.tpc\[role="button"\]/);
 assert.match(reliability,/if\(card&&\(event\.key==='Enter'\|\|event\.key===' '\)\)\{event\.preventDefault\(\);card\.click\(\);return\}/);
});
test("ECG and auscultation touch controls meet the 44px baseline",()=>{
 assert.match(ausc,/\.scene-tools button\{[^}]*width:44px!important;height:44px!important/);
 assert.match(ausc,/\.recording-option\{min-height:44px!important/);
 assert.match(ausc,/\.point-chip\{min-height:44px!important/);
 assert.match(ecg,/\.scene-tools button\{[^}]*width:44px!important;height:44px!important/);
 assert.match(ecg,/\.view-controls\{height:auto!important;min-height:48px!important/);
 assert.match(ecg,/\.body-marker::before\{content:"";position:absolute;inset:-8px/);
});

test("drawer trigger exposes its collapsed state before the drawer is opened",()=>{
 assert.match(drawer,/<button class="menu-btn" aria-label="Open menu" aria-controls="drawer" aria-expanded="false" aria-haspopup="dialog" onclick="toggleDrawer\(\)">/);
});
